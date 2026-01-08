// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title YabbaaTokenEnhanced
 * @dev Production-Ready ERC-20 Token with Deflationary & Staking Features
 *
 * Enhanced Features:
 * - Deflationary Mechanism: 0.5% auto-burn on transfers
 * - Dynamic Tax System
 * - Holder Rewards via external staking contract
 * - Community Treasury
 * - Burn tracking & analytics
 */
contract YabbaaTokenEnhanced is ERC20, ERC20Burnable, Ownable, Pausable, ReentrancyGuard {

    uint256 private constant INITIAL_SUPPLY = 1_000_000_000 * 10**18;
    uint256 private constant TAX_DENOMINATOR = 10_000;
    uint256 private constant MAX_TAX_RATE = 500; // Maximum 5% tax to prevent rug pull
    uint256 private constant MIN_PERCENTAGE = 100;
    uint256 private constant DEFLATIONARY_RATE = 50;

    address private _taxRecipient;
    address private _treasuryAddress;
    address private _stakingContractAddress;

    uint256 private _taxRate = 100;
    uint256 private _maxTxAmount = 10_000_000 * 10**18;
    uint256 private _maxWalletAmount = 20_000_000 * 10**18;
    uint256 private _totalBurned;
    uint256 private _lastEmergencyWithdraw;
    uint256 private _pausedAt;

    mapping(address => bool) private _isExemptFromLimits;
    mapping(address => bool) private _isExemptFromTax;
    mapping(address => uint256) private _totalBurnedByAddress;

    event TaxRateChanged(uint256 indexed newRate, uint256 timestamp);
    event TaxRecipientChanged(address indexed newRecipient, uint256 timestamp);
    event MaxTxAmountChanged(uint256 indexed newAmount, uint256 timestamp);
    event MaxWalletAmountChanged(uint256 indexed newAmount, uint256 timestamp);
    event ExemptFromLimitsSet(address indexed account, bool isExempt, uint256 timestamp);
    event ExemptFromTaxSet(address indexed account, bool isExempt, uint256 timestamp);
    event TokensBurned(address indexed from, uint256 amount, uint256 totalBurned, uint256 timestamp);
    event TreasuryAddressChanged(address indexed newTreasury, uint256 timestamp);
    event StakingContractSet(address indexed stakingContract, uint256 timestamp);

    modifier validAddress(address account) {
        require(account != address(0), "Invalid address");
        _;
    }

    constructor(address initialOwner) ERC20("Yabbaa Token", "YAB") Ownable(initialOwner) {
        require(initialOwner != address(0), "Invalid owner address");

        _mint(initialOwner, INITIAL_SUPPLY);

        _taxRecipient = initialOwner;
        _treasuryAddress = initialOwner;
        _isExemptFromLimits[initialOwner] = true;
        _isExemptFromTax[initialOwner] = true;
        _isExemptFromTax[address(this)] = true;

        emit TaxRecipientChanged(initialOwner, block.timestamp);
        emit TreasuryAddressChanged(initialOwner, block.timestamp);
    }

    function setTaxRate(uint256 newRate) external onlyOwner {
        require(newRate <= MAX_TAX_RATE, "Tax rate cannot exceed 5%");
        _taxRate = newRate;
        emit TaxRateChanged(newRate, block.timestamp);
    }

    function setTaxRecipient(address newRecipient) external onlyOwner validAddress(newRecipient) {
        _taxRecipient = newRecipient;
        emit TaxRecipientChanged(newRecipient, block.timestamp);
    }

    function setTreasuryAddress(address newTreasury) external onlyOwner validAddress(newTreasury) {
        _treasuryAddress = newTreasury;
        emit TreasuryAddressChanged(newTreasury, block.timestamp);
    }

    function setStakingContract(address stakingContract) external onlyOwner validAddress(stakingContract) {
        _stakingContractAddress = stakingContract;
        _isExemptFromTax[stakingContract] = true;
        emit StakingContractSet(stakingContract, block.timestamp);
    }

    function getTaxRate() external view returns (uint256) {
        return _taxRate;
    }

    function getTaxRecipient() external view returns (address) {
        return _taxRecipient;
    }

    function getTreasuryAddress() external view returns (address) {
        return _treasuryAddress;
    }

    function getStakingContract() external view returns (address) {
        return _stakingContractAddress;
    }

    function setMaxTxAmount(uint256 newAmount) external onlyOwner {
        require(newAmount > 0, "Max Tx Amount must be greater than 0");
        require(newAmount >= (INITIAL_SUPPLY * MIN_PERCENTAGE) / TAX_DENOMINATOR, "Max Tx Amount must be at least 1% of total supply");
        _maxTxAmount = newAmount;
        emit MaxTxAmountChanged(newAmount, block.timestamp);
    }

    function setMaxWalletAmount(uint256 newAmount) external onlyOwner {
        require(newAmount > 0, "Max Wallet Amount must be greater than 0");
        require(newAmount >= (INITIAL_SUPPLY * MIN_PERCENTAGE) / TAX_DENOMINATOR, "Max Wallet Amount must be at least 1% of total supply");
        _maxWalletAmount = newAmount;
        emit MaxWalletAmountChanged(newAmount, block.timestamp);
    }

    function getMaxTxAmount() external view returns (uint256) {
        return _maxTxAmount;
    }

    function getMaxWalletAmount() external view returns (uint256) {
        return _maxWalletAmount;
    }

    function isExemptFromLimits(address account) external view returns (bool) {
        return _isExemptFromLimits[account];
    }

    function isExemptFromTax(address account) external view returns (bool) {
        return _isExemptFromTax[account];
    }

    function setExemptFromLimits(address account, bool exempt) external onlyOwner validAddress(account) {
        _isExemptFromLimits[account] = exempt;
        emit ExemptFromLimitsSet(account, exempt, block.timestamp);
    }

    function setExemptFromTax(address account, bool exempt) external onlyOwner validAddress(account) {
        _isExemptFromTax[account] = exempt;
        emit ExemptFromTaxSet(account, exempt, block.timestamp);
    }

    function getTotalBurned() external view returns (uint256) {
        return _totalBurned;
    }

    function getTotalBurnedByAddress(address account) external view returns (uint256) {
        return _totalBurnedByAddress[account];
    }

    function pause() external onlyOwner {
        require(block.timestamp >= _pausedAt + 7 days || _pausedAt == 0, "Pause cooldown: 7 days");
        _pausedAt = block.timestamp;
        _pause();
    }

    function unpause() external onlyOwner {
        require(paused(), "Contract is not paused");
        require(block.timestamp <= _pausedAt + 72 hours, "Max pause duration: 72 hours");
        _unpause();
    }

    function _update(
        address from,
        address to,
        uint256 amount
    ) internal override whenNotPaused {
        require(from != address(0), "ERC20: transfer from the zero address");
        require(to != address(0), "ERC20: transfer to the zero address");
        require(amount > 0, "Transfer amount must be greater than 0");

        if (!_isExemptFromLimits[from] && !_isExemptFromLimits[to]) {
            require(
                amount <= _maxTxAmount,
                "Transfer amount exceeds maximum transaction limit"
            );

            if (to != address(0)) {
                require(
                    balanceOf(to) + amount <= _maxWalletAmount,
                    "Recipient wallet balance exceeds maximum wallet limit"
                );
            }
        }

        uint256 taxAmount = 0;
        uint256 burnAmount = 0;
        uint256 transferAmount = amount;

        if (_taxRate > 0 &&
            _taxRecipient != address(0) &&
            !_isExemptFromTax[from] &&
            !_isExemptFromTax[to]) {

            taxAmount = (amount * _taxRate) / TAX_DENOMINATOR;
            transferAmount = amount - taxAmount;
        }

        if (!_isExemptFromTax[from] && !_isExemptFromTax[to]) {
            burnAmount = (amount * DEFLATIONARY_RATE) / TAX_DENOMINATOR;
        }

        if (burnAmount > 0) {
            _totalBurned += burnAmount;
            _totalBurnedByAddress[from] += burnAmount;
            emit TokensBurned(from, burnAmount, _totalBurned, block.timestamp);
            super._update(from, address(0), burnAmount);
            transferAmount -= burnAmount;
        }

        if (taxAmount > 0) {
            super._update(from, _taxRecipient, taxAmount);
        }

        if (transferAmount > 0) {
            super._update(from, to, transferAmount);
        }
    }

    function getDeflatioaryRate() external pure returns (uint256) {
        return DEFLATIONARY_RATE;
    }

    function emergencyWithdraw(uint256 amount) external onlyOwner nonReentrant {
        require(amount > 0, "Amount must be greater than 0");
        require(balanceOf(address(this)) >= amount, "Insufficient contract balance");
        require(block.timestamp >= _lastEmergencyWithdraw + 30 days, "Emergency withdraw cooldown: 30 days");

        _lastEmergencyWithdraw = block.timestamp;
        _update(address(this), owner(), amount);
    }

    function getTokenInfo() external view returns (
        string memory tokenName,
        string memory tokenSymbol,
        uint8 tokenDecimals,
        uint256 tokenTotalSupply,
        uint256 totalBurned,
        uint256 taxRate,
        uint256 deflationaryRate,
        uint256 maxTxAmount,
        uint256 maxWalletAmount
    ) {
        return (
            name(),
            symbol(),
            decimals(),
            totalSupply(),
            _totalBurned,
            _taxRate,
            DEFLATIONARY_RATE,
            _maxTxAmount,
            _maxWalletAmount
        );
    }

    function getWalletInfo(address account) external view returns (
        uint256 balance,
        bool exemptFromLimits,
        bool exemptFromTax,
        uint256 percentageOfMaxWallet,
        uint256 totalBurnedByWallet
    ) {
        uint256 accountBalance = balanceOf(account);
        return (
            accountBalance,
            _isExemptFromLimits[account],
            _isExemptFromTax[account],
            _maxWalletAmount > 0 ? (accountBalance * 100) / _maxWalletAmount : 0,
            _totalBurnedByAddress[account]
        );
    }

    function calculateTaxAmount(uint256 amount) external view returns (uint256) {
        return (amount * _taxRate) / TAX_DENOMINATOR;
    }

    function calculateBurnAmount(uint256 amount) external view returns (uint256) {
        return (amount * DEFLATIONARY_RATE) / TAX_DENOMINATOR;
    }

    function calculateTransferAmount(uint256 amount) external view returns (uint256) {
        uint256 taxAmount = (amount * _taxRate) / TAX_DENOMINATOR;
        uint256 burnAmount = (amount * DEFLATIONARY_RATE) / TAX_DENOMINATOR;
        return amount - taxAmount - burnAmount;
    }
}
