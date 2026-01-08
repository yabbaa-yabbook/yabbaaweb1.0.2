// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title YabbaaStaking
 * @dev Staking contract for YAB token with lock period based APY rewards
 *
 * Features:
 * - Lock period based APY (30d: 5%, 90d: 12%, 180d: 25%, 365d: 50%)
 * - Flexible lock periods (30, 90, 180, 365 days)
 * - Lock period based minimum stakes
 * - Automatic reward calculation
 * - Early unstake penalty (10-25% based on lock period)
 */
contract YabbaaStaking is Ownable, ReentrancyGuard {

    IERC20 public yabbaaToken;
    uint256 public totalStaked;
    uint256 public totalRewardsDistributed;

    uint256 public constant SECONDS_PER_YEAR = 365 days;

    uint256 public constant LOCK_30_DAYS = 30 days;
    uint256 public constant LOCK_90_DAYS = 90 days;
    uint256 public constant LOCK_180_DAYS = 180 days;
    uint256 public constant LOCK_365_DAYS = 365 days;

    uint256 public constant MIN_STAKE_30_DAYS = 1000 * 10**18;
    uint256 public constant MIN_STAKE_90_DAYS = 5000 * 10**18;
    uint256 public constant MIN_STAKE_180_DAYS = 10000 * 10**18;
    uint256 public constant MIN_STAKE_365_DAYS = 25000 * 10**18;

    uint256 public constant APY_30_DAYS = 500;
    uint256 public constant APY_90_DAYS = 1200;
    uint256 public constant APY_180_DAYS = 2500;
    uint256 public constant APY_365_DAYS = 5000;

    uint256 public constant PENALTY_30_DAYS = 1000;
    uint256 public constant PENALTY_90_DAYS = 1500;
    uint256 public constant PENALTY_180_DAYS = 2000;
    uint256 public constant PENALTY_365_DAYS = 2500;

    mapping(address => StakeInfo) public stakeInfo;
    mapping(address => uint256) public pendingRewards;

    struct StakeInfo {
        uint256 amount;
        uint256 startTime;
        uint256 lockPeriod;
        uint256 lastClaimTime;
        bool isActive;
    }

    event Staked(address indexed user, uint256 amount, uint256 lockPeriod, uint256 timestamp);
    event Unstaked(address indexed user, uint256 amount, uint256 penalty, uint256 timestamp);
    event RewardsClaimed(address indexed user, uint256 reward, uint256 timestamp);
    event APYUpdated(uint256 baseAPY, uint256 timestamp);

    modifier validAddress(address account) {
        require(account != address(0), "Invalid address");
        _;
    }

    constructor(address _yabbaaToken, address initialOwner) Ownable(initialOwner) validAddress(_yabbaaToken) {
        yabbaaToken = IERC20(_yabbaaToken);
    }

    function stake(uint256 amount, uint256 lockPeriod) external nonReentrant {
        require(_isValidLockPeriod(lockPeriod), "Invalid lock period");
        require(_meetsMinimumStake(amount, lockPeriod), "Stake amount below minimum for selected lock period");
        require(!stakeInfo[msg.sender].isActive, "Already staking");

        require(yabbaaToken.transferFrom(msg.sender, address(this), amount), "Transfer failed");

        stakeInfo[msg.sender] = StakeInfo({
            amount: amount,
            startTime: block.timestamp,
            lockPeriod: lockPeriod,
            lastClaimTime: block.timestamp,
            isActive: true
        });

        totalStaked += amount;

        emit Staked(msg.sender, amount, lockPeriod, block.timestamp);
    }

    function claimRewards() external nonReentrant {
        require(stakeInfo[msg.sender].isActive, "No active stake");

        uint256 reward = calculateReward(msg.sender);
        require(reward > 0, "No rewards available");

        stakeInfo[msg.sender].lastClaimTime = block.timestamp;
        totalRewardsDistributed += reward;

        require(yabbaaToken.transfer(msg.sender, reward), "Reward transfer failed");

        emit RewardsClaimed(msg.sender, reward, block.timestamp);
    }

    function unstake() external nonReentrant {
        StakeInfo storage info = stakeInfo[msg.sender];
        require(info.isActive, "No active stake");

        uint256 elapsedTime = block.timestamp - info.startTime;
        bool isLocked = elapsedTime < info.lockPeriod;

        uint256 penalty = 0;
        uint256 returnAmount = info.amount;

        if (isLocked) {
            uint256 penaltyRate = _getPenaltyRate(info.lockPeriod);
            penalty = (info.amount * penaltyRate) / 10000;
            returnAmount = info.amount - penalty;
        }

        uint256 reward = calculateReward(msg.sender);
        totalStaked -= info.amount;

        info.isActive = false;

        require(yabbaaToken.transfer(msg.sender, returnAmount), "Transfer failed");

        if (reward > 0) {
            totalRewardsDistributed += reward;
            require(yabbaaToken.transfer(msg.sender, reward), "Reward transfer failed");
        }

        if (penalty > 0) {
            require(yabbaaToken.transfer(owner(), penalty), "Penalty transfer failed");
        }

        emit Unstaked(msg.sender, returnAmount, penalty, block.timestamp);
    }

    function calculateReward(address user) public view returns (uint256) {
        StakeInfo memory info = stakeInfo[user];
        if (!info.isActive) return 0;

        uint256 elapsedTime = block.timestamp - info.lastClaimTime;
        uint256 apy = _getAPYForLockPeriod(info.lockPeriod);
        uint256 reward = (info.amount * apy * elapsedTime) / (SECONDS_PER_YEAR * 10000);

        return reward;
    }

    function getAPY(uint256 lockPeriod) public pure returns (uint256) {
        return _getAPYForLockPeriod(lockPeriod);
    }

    function getStakeInfo(address user) external view returns (
        uint256 amount,
        uint256 startTime,
        uint256 lockPeriod,
        uint256 pendingReward,
        bool isActive,
        bool isLocked
    ) {
        StakeInfo memory info = stakeInfo[user];
        uint256 elapsedTime = block.timestamp - info.startTime;

        return (
            info.amount,
            info.startTime,
            info.lockPeriod,
            calculateReward(user),
            info.isActive,
            elapsedTime < info.lockPeriod
        );
    }

    function getStakingStats() external view returns (
        uint256 totalStakedAmount,
        uint256 totalDistributedRewards,
        uint256 stakersCount
    ) {
        return (
            totalStaked,
            totalRewardsDistributed,
            totalStaked > 0 ? 1 : 0
        );
    }

    function _isValidLockPeriod(uint256 lockPeriod) private pure returns (bool) {
        return lockPeriod == LOCK_30_DAYS ||
               lockPeriod == LOCK_90_DAYS ||
               lockPeriod == LOCK_180_DAYS ||
               lockPeriod == LOCK_365_DAYS;
    }

    function _meetsMinimumStake(uint256 amount, uint256 lockPeriod) private pure returns (bool) {
        if (lockPeriod == LOCK_30_DAYS) return amount >= MIN_STAKE_30_DAYS;
        if (lockPeriod == LOCK_90_DAYS) return amount >= MIN_STAKE_90_DAYS;
        if (lockPeriod == LOCK_180_DAYS) return amount >= MIN_STAKE_180_DAYS;
        if (lockPeriod == LOCK_365_DAYS) return amount >= MIN_STAKE_365_DAYS;
        return false;
    }

    function _getAPYForLockPeriod(uint256 lockPeriod) private pure returns (uint256) {
        if (lockPeriod == LOCK_30_DAYS) return APY_30_DAYS;
        if (lockPeriod == LOCK_90_DAYS) return APY_90_DAYS;
        if (lockPeriod == LOCK_180_DAYS) return APY_180_DAYS;
        if (lockPeriod == LOCK_365_DAYS) return APY_365_DAYS;
        return 0;
    }

    function _getPenaltyRate(uint256 lockPeriod) private pure returns (uint256) {
        if (lockPeriod == LOCK_30_DAYS) return PENALTY_30_DAYS;
        if (lockPeriod == LOCK_90_DAYS) return PENALTY_90_DAYS;
        if (lockPeriod == LOCK_180_DAYS) return PENALTY_180_DAYS;
        if (lockPeriod == LOCK_365_DAYS) return PENALTY_365_DAYS;
        return 0;
    }

    function emergencyWithdraw(uint256 amount) external onlyOwner {
        require(amount > 0, "Amount must be greater than 0");
        require(yabbaaToken.balanceOf(address(this)) >= totalStaked + amount, "Insufficient balance");
        require(yabbaaToken.transfer(owner(), amount), "Transfer failed");
    }
}
