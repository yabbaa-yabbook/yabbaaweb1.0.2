import { expect } from "chai";
import { ethers } from "hardhat";
import { YabbaaStaking, YabbaaTokenEnhanced } from "../typechain-types";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { time } from "@nomicfoundation/hardhat-network-helpers";

describe("YabbaaStaking", function () {
  let token: YabbaaTokenEnhanced;
  let staking: YabbaaStaking;
  let owner: SignerWithAddress;
  let treasury: SignerWithAddress;
  let marketing: SignerWithAddress;
  let development: SignerWithAddress;
  let staker1: SignerWithAddress;
  let staker2: SignerWithAddress;
  let addrs: SignerWithAddress[];

  const INITIAL_SUPPLY = ethers.parseEther("1000000000");
  const STAKE_AMOUNT_1K = ethers.parseEther("1000");
  const STAKE_AMOUNT_5K = ethers.parseEther("5000");
  const STAKE_AMOUNT_10K = ethers.parseEther("10000");
  const STAKE_AMOUNT_25K = ethers.parseEther("25000");

  beforeEach(async function () {
    [owner, treasury, marketing, development, staker1, staker2, ...addrs] = await ethers.getSigners();

    // Deploy token
    const YabbaaTokenEnhancedFactory = await ethers.getContractFactory("YabbaaTokenEnhanced");
    token = await YabbaaTokenEnhancedFactory.deploy(
      treasury.address,
      marketing.address,
      development.address
    );
    await token.waitForDeployment();

    // Deploy staking contract
    const YabbaaStakingFactory = await ethers.getContractFactory("YabbaaStaking");
    staking = await YabbaaStakingFactory.deploy(await token.getAddress());
    await staking.waitForDeployment();

    // Fund staking contract with rewards (300M tokens)
    const rewardAmount = ethers.parseEther("300000000");
    await token.transfer(await staking.getAddress(), rewardAmount);

    // Setup stakers with tokens
    await token.setLimitExempt(staker1.address, true);
    await token.setLimitExempt(staker2.address, true);
    await token.transfer(staker1.address, ethers.parseEther("100000"));
    await token.transfer(staker2.address, ethers.parseEther("100000"));
  });

  describe("Deployment", function () {
    it("Should set the correct token address", async function () {
      expect(await staking.yabbaaToken()).to.equal(await token.getAddress());
    });

    it("Should initialize with correct tier configurations", async function () {
      const tier0 = await staking.stakingTiers(0);
      expect(tier0.duration).to.equal(30 * 24 * 60 * 60);
      expect(tier0.apy).to.equal(500);
      expect(tier0.minAmount).to.equal(STAKE_AMOUNT_1K);

      const tier3 = await staking.stakingTiers(3);
      expect(tier3.duration).to.equal(365 * 24 * 60 * 60);
      expect(tier3.apy).to.equal(5000);
      expect(tier3.minAmount).to.equal(STAKE_AMOUNT_25K);
    });

    it("Should start unpaused", async function () {
      expect(await staking.paused()).to.be.false;
    });
  });

  describe("Staking", function () {
    it("Should allow staking with valid tier and amount", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);

      await expect(
        staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1)
      ).to.emit(staking, "Staked")
        .withArgs(staker1.address, STAKE_AMOUNT_5K, 1);
    });

    it("Should revert if staking amount is below minimum", async function () {
      const lowAmount = ethers.parseEther("500");
      await token.connect(staker1).approve(await staking.getAddress(), lowAmount);

      await expect(
        staking.connect(staker1).stake(lowAmount, 0)
      ).to.be.revertedWith("Amount below tier minimum");
    });

    it("Should revert if tier is invalid", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_1K);

      await expect(
        staking.connect(staker1).stake(STAKE_AMOUNT_1K, 4)
      ).to.be.revertedWith("Invalid tier");
    });

    it("Should revert if staking is paused", async function () {
      await staking.pause();
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_1K);

      await expect(
        staking.connect(staker1).stake(STAKE_AMOUNT_1K, 0)
      ).to.be.revertedWithCustomError(staking, "EnforcedPause");
    });

    it("Should track stake correctly", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);

      const stakeInfo = await staking.getStakeInfo(staker1.address, 0);
      expect(stakeInfo.amount).to.equal(STAKE_AMOUNT_5K);
      expect(stakeInfo.tier).to.equal(1);
      expect(stakeInfo.claimed).to.be.false;
    });

    it("Should allow multiple stakes from same user", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K * BigInt(2));

      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 2);

      const stakes = await staking.getUserStakes(staker1.address);
      expect(stakes.length).to.equal(2);
    });

    it("Should update total staked amount", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);

      const totalBefore = await staking.totalStaked();
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);
      const totalAfter = await staking.totalStaked();

      expect(totalAfter - totalBefore).to.equal(STAKE_AMOUNT_5K);
    });
  });

  describe("Reward Calculation", function () {
    it("Should calculate rewards correctly for 30-day tier", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_1K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_1K, 0);

      await time.increase(30 * 24 * 60 * 60);

      const rewards = await staking.calculateRewards(staker1.address, 0);
      const expectedRewards = (STAKE_AMOUNT_1K * BigInt(500)) / BigInt(10000);

      expect(rewards).to.be.closeTo(expectedRewards, ethers.parseEther("1"));
    });

    it("Should calculate rewards correctly for 90-day tier", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);

      await time.increase(90 * 24 * 60 * 60);

      const rewards = await staking.calculateRewards(staker1.address, 0);
      const expectedRewards = (STAKE_AMOUNT_5K * BigInt(1200)) / BigInt(10000);

      expect(rewards).to.be.closeTo(expectedRewards, ethers.parseEther("5"));
    });

    it("Should calculate rewards correctly for 180-day tier", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_10K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_10K, 2);

      await time.increase(180 * 24 * 60 * 60);

      const rewards = await staking.calculateRewards(staker1.address, 0);
      const expectedRewards = (STAKE_AMOUNT_10K * BigInt(2500)) / BigInt(10000);

      expect(rewards).to.be.closeTo(expectedRewards, ethers.parseEther("10"));
    });

    it("Should calculate rewards correctly for 365-day tier", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_25K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_25K, 3);

      await time.increase(365 * 24 * 60 * 60);

      const rewards = await staking.calculateRewards(staker1.address, 0);
      const expectedRewards = (STAKE_AMOUNT_25K * BigInt(5000)) / BigInt(10000);

      expect(rewards).to.be.closeTo(expectedRewards, ethers.parseEther("50"));
    });

    it("Should calculate zero rewards before any time passes", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_1K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_1K, 0);

      const rewards = await staking.calculateRewards(staker1.address, 0);
      expect(rewards).to.equal(0);
    });

    it("Should calculate partial rewards before maturity", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);

      await time.increase(45 * 24 * 60 * 60); // Half of 90 days

      const rewards = await staking.calculateRewards(staker1.address, 0);
      const expectedRewards = (STAKE_AMOUNT_5K * BigInt(1200)) / BigInt(10000) / BigInt(2);

      expect(rewards).to.be.closeTo(expectedRewards, ethers.parseEther("5"));
    });
  });

  describe("Unstaking", function () {
    beforeEach(async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);
    });

    it("Should allow unstaking after maturity", async function () {
      await time.increase(90 * 24 * 60 * 60 + 1);

      const balanceBefore = await token.balanceOf(staker1.address);
      await staking.connect(staker1).unstake(0);
      const balanceAfter = await token.balanceOf(staker1.address);

      expect(balanceAfter).to.be.gt(balanceBefore);
    });

    it("Should apply penalty for early unstaking", async function () {
      await time.increase(30 * 24 * 60 * 60); // 1/3 of lock period

      const balanceBefore = await token.balanceOf(staker1.address);
      await staking.connect(staker1).unstake(0);
      const balanceAfter = await token.balanceOf(staker1.address);

      const penalty = (STAKE_AMOUNT_5K * BigInt(2000)) / BigInt(10000); // 20% penalty
      const expectedReturn = STAKE_AMOUNT_5K - penalty;

      expect(balanceAfter - balanceBefore).to.be.closeTo(expectedReturn, ethers.parseEther("10"));
    });

    it("Should emit Unstaked event", async function () {
      await time.increase(90 * 24 * 60 * 60 + 1);

      await expect(staking.connect(staker1).unstake(0))
        .to.emit(staking, "Unstaked")
        .withArgs(staker1.address, 0);
    });

    it("Should prevent unstaking already claimed stake", async function () {
      await time.increase(90 * 24 * 60 * 60 + 1);
      await staking.connect(staker1).unstake(0);

      await expect(
        staking.connect(staker1).unstake(0)
      ).to.be.revertedWith("Already claimed");
    });

    it("Should prevent unstaking non-existent stake", async function () {
      await expect(
        staking.connect(staker1).unstake(999)
      ).to.be.reverted;
    });

    it("Should update total staked on unstaking", async function () {
      await time.increase(90 * 24 * 60 * 60 + 1);

      const totalBefore = await staking.totalStaked();
      await staking.connect(staker1).unstake(0);
      const totalAfter = await staking.totalStaked();

      expect(totalBefore - totalAfter).to.be.closeTo(STAKE_AMOUNT_5K, ethers.parseEther("100"));
    });
  });

  describe("Penalty Calculation", function () {
    it("Should calculate 25% penalty immediately after staking", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);

      await time.increase(1);

      const penalty = await staking.calculatePenalty(staker1.address, 0);
      const expectedPenalty = (STAKE_AMOUNT_5K * BigInt(2500)) / BigInt(10000);

      expect(penalty).to.be.closeTo(expectedPenalty, ethers.parseEther("1"));
    });

    it("Should calculate decreasing penalty over time", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);

      await time.increase(45 * 24 * 60 * 60); // Half of lock period

      const penalty = await staking.calculatePenalty(staker1.address, 0);
      const expectedPenalty = (STAKE_AMOUNT_5K * BigInt(1250)) / BigInt(10000); // ~12.5%

      expect(penalty).to.be.closeTo(expectedPenalty, ethers.parseEther("10"));
    });

    it("Should calculate zero penalty after maturity", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);

      await time.increase(90 * 24 * 60 * 60 + 1);

      const penalty = await staking.calculatePenalty(staker1.address, 0);
      expect(penalty).to.equal(0);
    });
  });

  describe("Statistics", function () {
    beforeEach(async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);

      await token.connect(staker2).approve(await staking.getAddress(), STAKE_AMOUNT_10K);
      await staking.connect(staker2).stake(STAKE_AMOUNT_10K, 2);
    });

    it("Should return correct total staked", async function () {
      const totalStaked = await staking.totalStaked();
      expect(totalStaked).to.equal(STAKE_AMOUNT_5K + STAKE_AMOUNT_10K);
    });

    it("Should return correct total stakers", async function () {
      const totalStakers = await staking.totalStakers();
      expect(totalStakers).to.equal(2);
    });

    it("Should return correct user stakes", async function () {
      const stakes = await staking.getUserStakes(staker1.address);
      expect(stakes.length).to.equal(1);
      expect(stakes[0].amount).to.equal(STAKE_AMOUNT_5K);
    });

    it("Should return correct stake info", async function () {
      const info = await staking.getStakeInfo(staker2.address, 0);
      expect(info.amount).to.equal(STAKE_AMOUNT_10K);
      expect(info.tier).to.equal(2);
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to pause", async function () {
      await staking.pause();
      expect(await staking.paused()).to.be.true;
    });

    it("Should allow owner to unpause", async function () {
      await staking.pause();
      await staking.unpause();
      expect(await staking.paused()).to.be.false;
    });

    it("Should not allow non-owner to pause", async function () {
      await expect(
        staking.connect(staker1).pause()
      ).to.be.reverted;
    });

    it("Should allow owner to emergency withdraw", async function () {
      const amount = ethers.parseEther("1000");
      await token.transfer(await staking.getAddress(), amount);

      const balanceBefore = await token.balanceOf(owner.address);
      await staking.emergencyWithdraw(await token.getAddress(), amount);
      const balanceAfter = await token.balanceOf(owner.address);

      expect(balanceAfter - balanceBefore).to.equal(amount);
    });

    it("Should not allow non-owner to emergency withdraw", async function () {
      await expect(
        staking.connect(staker1).emergencyWithdraw(await token.getAddress(), 1000)
      ).to.be.reverted;
    });
  });

  describe("Edge Cases", function () {
    it("Should handle staking exact minimum amount", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_1K);

      await expect(
        staking.connect(staker1).stake(STAKE_AMOUNT_1K, 0)
      ).to.not.be.reverted;
    });

    it("Should handle very large stake amounts", async function () {
      const largeAmount = ethers.parseEther("1000000");
      await token.transfer(staker1.address, largeAmount);
      await token.connect(staker1).approve(await staking.getAddress(), largeAmount);

      await expect(
        staking.connect(staker1).stake(largeAmount, 3)
      ).to.not.be.reverted;
    });

    it("Should handle unstaking at exact maturity time", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_1K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_1K, 0);

      await time.increase(30 * 24 * 60 * 60);

      await expect(
        staking.connect(staker1).unstake(0)
      ).to.not.be.reverted;
    });
  });

  describe("Integration Tests", function () {
    it("Should handle full staking lifecycle", async function () {
      // Stake
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);
      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);

      // Wait for maturity
      await time.increase(90 * 24 * 60 * 60 + 1);

      // Calculate rewards
      const rewards = await staking.calculateRewards(staker1.address, 0);
      expect(rewards).to.be.gt(0);

      // Unstake
      const balanceBefore = await token.balanceOf(staker1.address);
      await staking.connect(staker1).unstake(0);
      const balanceAfter = await token.balanceOf(staker1.address);

      expect(balanceAfter).to.be.gt(balanceBefore);
    });

    it("Should handle multiple users staking simultaneously", async function () {
      await token.connect(staker1).approve(await staking.getAddress(), STAKE_AMOUNT_5K);
      await token.connect(staker2).approve(await staking.getAddress(), STAKE_AMOUNT_10K);

      await staking.connect(staker1).stake(STAKE_AMOUNT_5K, 1);
      await staking.connect(staker2).stake(STAKE_AMOUNT_10K, 2);

      expect(await staking.totalStakers()).to.equal(2);
      expect(await staking.totalStaked()).to.equal(STAKE_AMOUNT_5K + STAKE_AMOUNT_10K);
    });
  });
});
