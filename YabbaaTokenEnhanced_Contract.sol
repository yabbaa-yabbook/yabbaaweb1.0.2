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
 * TOKEN SPECIFICATIONS:
 * ====================
 * Name: Yabbaa Enhanced
 * Symbol: YAB+
 * Decimals: 18
 * Initial Supply: 1,000,000,000 YAB+
 * Network: Polygon (MATIC)
 *
 * CORE FEATURES:
 * =============
 * 1. Deflationary Mechanism
 *    - 0.5% automatic burn on every transfer
 *    - Reduces circulating supply over time
 *    - Burns tracked per wallet and globally
 *
 * 2. Dynamic Tax System
 *    - Default: 1% tax on transfers
 *    - Configurable by owner (0-100%)
 *    - Tax goes to designated recipient
 *    - Tax exemptions available for specific addresses
 *
 * 3. Transaction Limits
 *    - Max Transaction: 10,000,000 YAB+ (default)
 *    - Max Wallet: 20,000,000 YAB+ (default)
 *    - Prevents whale manipulation
 *    - Exemptions available for exchanges/contracts
 *
 * 4. Security Features
 *    - Pausable (emergency stop)
 *    - ReentrancyGuard protection
 *    - Owner-only critical functions
 *    - Address validation on all inputs
 *
 * 5. Integration Ready
 *    - Staking contract integration
 *    - Treasury management
 *    - Comprehensive view functions
 *    - Event emissions for tracking
 *
 * DEPLOYMENT INSTRUCTIONS:
 * =======================
 * 1. Deploy to Polygon network
 * 2. Constructor parameter: your wallet address
 * 3. Initial supply minted to deployer
 * 4. Deployer automatically exempted from limits and taxes
 * 5. Deploy staking contract and call setStakingContract()
 *
 * MANAGEMENT FUNCTIONS:
 * ====================
 * - setTaxRate(uint256): Update tax percentage
 * - setTaxRecipient(address): Change tax destination
 * - setTreasuryAddress(address): Update treasury wallet
 * - setMaxTxAmount(uint256): Modify transaction limit
 * - setMaxWalletAmount(uint256): Modify wallet limit
 * - setExemptFromTax(address, bool): Tax exemptions
 * - setExemptFromLimits(address, bool): Limit exemptions
 * - pause()/unpause(): Emergency controls
 *
 * CONTRACT VERIFICATION:
 * =====================
 * After deployment on PolygonScan:
 * npx hardhat verify --network polygon <CONTRACT_ADDRESS> "<OWNER_ADDRESS>"
 */
contract YabbaaTokenEnhanced is ERC20, ERC20Burnable, Ownable, Pausable, ReentrancyGuard {

    // Constants
    uint256 private constant INITIAL_SUPPLY = 1_000_000_000 * 10**18;
    uint256 private constant TAX_DENOMINATOR = 10_000;
    uint256 private constant MAX_TAX_RATE = 10_000;
    uint256 private constant MIN_PERCENTAGE = 100;
    uint256 private constant DEFLATIONARY_RATE = 50; // 0.5%

    // State variables
    address private _taxRecipient;
    address private _treasuryAddress;
    address private _stakingContractAddress;

    uint256 private _taxRate = 100; // 1%
    uint256 private _maxTxAmount = 10_000_000 * 10**18;
    uint256 private _maxWalletAmount = 20_000_000 * 10**18;
    uint256 private _totalBurned;

    // Mappings
    mapping(address => bool) private _isExemptFromLimits;
    mapping(address => bool) private _isExemptFromTax;
    mapping(address => uint256) private _totalBurnedByAddress;

    // Events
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

    constructor(address initialOwner) ERC20("Yabbaa Enhanced", "YAB+") Ownable(initialOwner) {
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

    // Tax Management
    function setTaxRate(uint256 newRate) external onlyOwner {
        require(newRate <= MAX_TAX_RATE, "Tax rate cannot exceed 100%");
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

    // View Functions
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

    // Limits Management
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

    // Exemptions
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

    // Burn Tracking
    function getTotalBurned() external view returns (uint256) {
        return _totalBurned;
    }

    function getTotalBurnedByAddress(address account) external view returns (uint256) {
        return _totalBurnedByAddress[account];
    }

    // Emergency Controls
    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    // Core Transfer Logic
    function _update(
        address from,
        address to,
        uint256 amount
    ) internal override whenNotPaused {
        require(from != address(0), "ERC20: transfer from the zero address");
        require(to != address(0), "ERC20: transfer to the zero address");
        require(amount > 0, "Transfer amount must be greater than 0");

        // Check limits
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

        // Calculate tax
        if (_taxRate > 0 &&
            _taxRecipient != address(0) &&
            !_isExemptFromTax[from] &&
            !_isExemptFromTax[to]) {

            taxAmount = (amount * _taxRate) / TAX_DENOMINATOR;
            transferAmount = amount - taxAmount;
        }

        // Calculate burn
        if (!_isExemptFromTax[from] && !_isExemptFromTax[to]) {
            burnAmount = (amount * DEFLATIONARY_RATE) / TAX_DENOMINATOR;
        }

        // Execute burn
        if (burnAmount > 0) {
            _totalBurned += burnAmount;
            _totalBurnedByAddress[from] += burnAmount;
            emit TokensBurned(from, burnAmount, _totalBurned, block.timestamp);
            super._update(from, address(0), burnAmount);
            transferAmount -= burnAmount;
        }

        // Execute tax transfer
        if (taxAmount > 0) {
            super._update(from, _taxRecipient, taxAmount);
        }

        // Execute main transfer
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
        _update(address(this), owner(), amount);
    }

    // Comprehensive Info Functions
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
