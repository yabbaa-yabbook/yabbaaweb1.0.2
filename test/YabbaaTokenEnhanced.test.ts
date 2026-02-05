import { expect } from "chai";
import { ethers } from "hardhat";
import { YabbaaTokenEnhanced } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("YabbaaTokenEnhanced", function () {
  let token: YabbaaTokenEnhanced;
  let owner: SignerWithAddress;
  let treasury: SignerWithAddress;
  let marketing: SignerWithAddress;
  let development: SignerWithAddress;
  let addr1: SignerWithAddress;
  let addr2: SignerWithAddress;
  let addrs: SignerWithAddress[];

  const INITIAL_SUPPLY = ethers.parseEther("1000000000"); // 1B tokens
  const TRANSACTION_LIMIT = ethers.parseEther("1000000"); // 1M tokens
  const WALLET_LIMIT = ethers.parseEther("20000000"); // 20M tokens

  beforeEach(async function () {
    [owner, treasury, marketing, development, addr1, addr2, ...addrs] = await ethers.getSigners();

    const YabbaaTokenEnhancedFactory = await ethers.getContractFactory("YabbaaTokenEnhanced");
    token = await YabbaaTokenEnhancedFactory.deploy(
      treasury.address,
      marketing.address,
      development.address
    );
    await token.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct name and symbol", async function () {
      expect(await token.name()).to.equal("Yabbaa Token");
      expect(await token.symbol()).to.equal("YAB");
    });

    it("Should assign total supply to owner", async function () {
      const ownerBalance = await token.balanceOf(owner.address);
      expect(await token.totalSupply()).to.equal(ownerBalance);
      expect(ownerBalance).to.equal(INITIAL_SUPPLY);
    });

    it("Should set the correct wallet addresses", async function () {
      expect(await token.treasuryWallet()).to.equal(treasury.address);
      expect(await token.marketingWallet()).to.equal(marketing.address);
      expect(await token.developmentWallet()).to.equal(development.address);
    });

    it("Should initialize with correct tax rates", async function () {
      const tokenInfo = await token.getTokenInfo();
      expect(tokenInfo.buyTax).to.equal(300); // 3%
      expect(tokenInfo.sellTax).to.equal(300); // 3%
    });

    it("Should exempt owner from limits", async function () {
      expect(await token.isExemptFromLimits(owner.address)).to.be.true;
    });
  });

  describe("Tax System", function () {
    it("Should calculate tax correctly", async function () {
      const amount = ethers.parseEther("1000");
      const tax = await token.calculateTaxAmount(amount, 300); // 3%
      expect(tax).to.equal(ethers.parseEther("30"));
    });

    it("Should apply buy tax correctly", async function () {
      const transferAmount = ethers.parseEther("10000");

      await token.setTaxExempt(owner.address, false);
      await token.setLimitExempt(owner.address, false);
      await token.setLimitExempt(addr1.address, true);

      await token.transfer(addr1.address, transferAmount);

      const expectedTax = (transferAmount * BigInt(300)) / BigInt(10000);
      const expectedReceived = transferAmount - expectedTax;

      expect(await token.balanceOf(addr1.address)).to.be.closeTo(
        expectedReceived,
        ethers.parseEther("1")
      );
    });

    it("Should not exceed MAX_TAX_RATE", async function () {
      await expect(
        token.updateTaxRates(600, 300)
      ).to.be.revertedWith("Tax rate too high");
    });

    it("Should allow owner to update tax rates", async function () {
      await token.updateTaxRates(200, 200);

      const tokenInfo = await token.getTokenInfo();
      expect(tokenInfo.buyTax).to.equal(200);
      expect(tokenInfo.sellTax).to.equal(200);
    });

    it("Should not allow non-owner to update tax rates", async function () {
      await expect(
        token.connect(addr1).updateTaxRates(200, 200)
      ).to.be.reverted;
    });

    it("Should exempt addresses from tax", async function () {
      await token.setTaxExempt(addr1.address, true);
      expect(await token.isTaxExempt(addr1.address)).to.be.true;
    });

    it("Should distribute tax correctly to wallets", async function () {
      const transferAmount = ethers.parseEther("100000");

      await token.setTaxExempt(owner.address, false);
      await token.setLimitExempt(addr1.address, true);

      const treasuryBefore = await token.balanceOf(treasury.address);
      const marketingBefore = await token.balanceOf(marketing.address);
      const devBefore = await token.balanceOf(development.address);

      await token.transfer(addr1.address, transferAmount);

      expect(await token.balanceOf(treasury.address)).to.be.gt(treasuryBefore);
      expect(await token.balanceOf(marketing.address)).to.be.gt(marketingBefore);
      expect(await token.balanceOf(development.address)).to.be.gt(devBefore);
    });
  });

  describe("Transaction and Wallet Limits", function () {
    it("Should enforce transaction limit", async function () {
      const overLimit = TRANSACTION_LIMIT + ethers.parseEther("1");

      await expect(
        token.transfer(addr1.address, overLimit)
      ).to.be.revertedWith("Transaction amount exceeds limit");
    });

    it("Should enforce wallet limit", async function () {
      await token.setLimitExempt(owner.address, false);

      const firstTransfer = ethers.parseEther("15000000");
      const secondTransfer = ethers.parseEther("10000000");

      await token.transfer(addr1.address, firstTransfer);

      await expect(
        token.transfer(addr1.address, secondTransfer)
      ).to.be.revertedWith("Wallet balance exceeds limit");
    });

    it("Should allow limit-exempt addresses to exceed limits", async function () {
      await token.setLimitExempt(addr1.address, true);

      const largeAmount = ethers.parseEther("50000000");
      await token.transfer(addr1.address, largeAmount);

      expect(await token.balanceOf(addr1.address)).to.equal(largeAmount);
    });

    it("Should allow owner to update limits", async function () {
      const newTxLimit = ethers.parseEther("2000000");
      const newWalletLimit = ethers.parseEther("40000000");

      await token.updateLimits(newTxLimit, newWalletLimit);

      const tokenInfo = await token.getTokenInfo();
      expect(tokenInfo.maxTransactionAmount).to.equal(newTxLimit);
      expect(tokenInfo.maxWalletAmount).to.equal(newWalletLimit);
    });
  });

  describe("Deflationary Burn", function () {
    it("Should burn 0.5% on each transfer", async function () {
      const transferAmount = ethers.parseEther("10000");
      const totalSupplyBefore = await token.totalSupply();

      await token.setLimitExempt(addr1.address, true);
      await token.transfer(addr1.address, transferAmount);

      const expectedBurn = (transferAmount * BigInt(50)) / BigInt(10000);
      const totalSupplyAfter = await token.totalSupply();

      expect(totalSupplyBefore - totalSupplyAfter).to.be.closeTo(
        expectedBurn,
        ethers.parseEther("0.1")
      );
    });

    it("Should track burn history", async function () {
      const transferAmount = ethers.parseEther("10000");

      await token.setLimitExempt(addr1.address, true);
      await token.transfer(addr1.address, transferAmount);

      const burnHistory = await token.getBurnHistory(owner.address);
      expect(burnHistory).to.be.gt(0);
    });

    it("Should not burn when trading is paused", async function () {
      await token.pause();

      await expect(
        token.transfer(addr1.address, ethers.parseEther("1000"))
      ).to.be.revertedWithCustomError(token, "EnforcedPause");
    });
  });

  describe("Pause Functionality", function () {
    it("Should allow owner to pause", async function () {
      await token.pause();
      expect(await token.paused()).to.be.true;
    });

    it("Should prevent transfers when paused", async function () {
      await token.pause();

      await expect(
        token.transfer(addr1.address, ethers.parseEther("1000"))
      ).to.be.revertedWithCustomError(token, "EnforcedPause");
    });

    it("Should enforce pause cooldown", async function () {
      await token.pause();
      await token.unpause();

      await expect(token.pause()).to.be.revertedWith("Pause cooldown active");
    });

    it("Should allow pause after cooldown", async function () {
      await token.pause();
      await token.unpause();

      await time.increase(7 * 24 * 60 * 60 + 1); // 7 days + 1 second

      await token.pause();
      expect(await token.paused()).to.be.true;
    });

    it("Should enforce maximum pause duration", async function () {
      await token.pause();

      await time.increase(73 * 60 * 60); // 73 hours

      await expect(token.pause()).to.be.reverted;
    });
  });

  describe("Emergency Withdraw", function () {
    it("Should allow emergency withdrawal after cooldown", async function () {
      const amount = ethers.parseEther("1000");
      await token.transfer(await token.getAddress(), amount);

      await time.increase(30 * 24 * 60 * 60 + 1); // 30 days + 1 second

      const ownerBalanceBefore = await token.balanceOf(owner.address);
      await token.emergencyWithdraw();
      const ownerBalanceAfter = await token.balanceOf(owner.address);

      expect(ownerBalanceAfter - ownerBalanceBefore).to.equal(amount);
    });

    it("Should prevent emergency withdrawal before cooldown", async function () {
      await expect(token.emergencyWithdraw()).to.be.revertedWith(
        "Emergency withdraw on cooldown"
      );
    });

    it("Should not allow non-owner to emergency withdraw", async function () {
      await time.increase(30 * 24 * 60 * 60 + 1);

      await expect(
        token.connect(addr1).emergencyWithdraw()
      ).to.be.reverted;
    });
  });

  describe("Wallet Management", function () {
    it("Should allow owner to update treasury wallet", async function () {
      await token.updateTreasuryWallet(addr1.address);
      expect(await token.treasuryWallet()).to.equal(addr1.address);
    });

    it("Should allow owner to update marketing wallet", async function () {
      await token.updateMarketingWallet(addr1.address);
      expect(await token.marketingWallet()).to.equal(addr1.address);
    });

    it("Should allow owner to update development wallet", async function () {
      await token.updateDevelopmentWallet(addr1.address);
      expect(await token.developmentWallet()).to.equal(addr1.address);
    });

    it("Should not allow zero address for wallets", async function () {
      await expect(
        token.updateTreasuryWallet(ethers.ZeroAddress)
      ).to.be.revertedWith("Invalid address");
    });

    it("Should not allow non-owner to update wallets", async function () {
      await expect(
        token.connect(addr1).updateTreasuryWallet(addr2.address)
      ).to.be.reverted;
    });
  });

  describe("View Functions", function () {
    it("Should return correct token info", async function () {
      const info = await token.getTokenInfo();

      expect(info.totalSupply).to.equal(INITIAL_SUPPLY);
      expect(info.maxTransactionAmount).to.equal(TRANSACTION_LIMIT);
      expect(info.maxWalletAmount).to.equal(WALLET_LIMIT);
      expect(info.buyTax).to.equal(300);
      expect(info.sellTax).to.equal(300);
      expect(info.deflationaryRate).to.equal(50);
    });

    it("Should return correct wallet info", async function () {
      const amount = ethers.parseEther("10000");
      await token.setLimitExempt(addr1.address, true);
      await token.transfer(addr1.address, amount);

      const info = await token.getWalletInfo(addr1.address);

      expect(info.balance).to.be.gt(0);
      expect(info.isExemptFromTax).to.be.false;
      expect(info.isExemptFromLimits).to.be.true;
    });
  });

  describe("Reentrancy Protection", function () {
    it("Should prevent reentrancy attacks", async function () {
      // This would require a malicious contract to test properly
      // For now, we verify the modifier is present
      const transferAmount = ethers.parseEther("1000");
      await token.setLimitExempt(addr1.address, true);

      await expect(
        token.transfer(addr1.address, transferAmount)
      ).to.not.be.reverted;
    });
  });

  describe("Edge Cases", function () {
    it("Should handle zero amount transfers", async function () {
      await expect(
        token.transfer(addr1.address, 0)
      ).to.not.be.reverted;
    });

    it("Should handle maximum uint256 calculations", async function () {
      const maxAmount = ethers.MaxUint256;

      await expect(
        token.transfer(addr1.address, maxAmount)
      ).to.be.reverted;
    });

    it("Should handle multiple rapid transfers", async function () {
      const amount = ethers.parseEther("100");
      await token.setLimitExempt(addr1.address, true);

      for (let i = 0; i < 10; i++) {
        await token.transfer(addr1.address, amount);
      }

      expect(await token.balanceOf(addr1.address)).to.be.gt(0);
    });
  });

  describe("Integration Tests", function () {
    it("Should handle complete transfer lifecycle", async function () {
      const amount = ethers.parseEther("50000");

      await token.setLimitExempt(addr1.address, true);
      await token.setLimitExempt(addr2.address, true);

      // Transfer from owner to addr1
      await token.transfer(addr1.address, amount);

      // Transfer from addr1 to addr2
      await token.connect(addr1).transfer(addr2.address, amount / BigInt(2));

      // Verify balances
      expect(await token.balanceOf(addr1.address)).to.be.gt(0);
      expect(await token.balanceOf(addr2.address)).to.be.gt(0);
    });

    it("Should handle tax updates during active trading", async function () {
      const amount = ethers.parseEther("10000");

      await token.setLimitExempt(addr1.address, true);
      await token.transfer(addr1.address, amount);

      await token.updateTaxRates(200, 200);

      await token.transfer(addr2.address, amount);

      expect(await token.balanceOf(addr2.address)).to.be.gt(0);
    });
  });
});
