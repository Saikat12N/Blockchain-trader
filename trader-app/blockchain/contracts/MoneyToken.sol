pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MoneyToken is ERC1155, Ownable {
    uint256 public constant MONEY_TOKEN_ID = 0;
    uint256 public constant WELCOME_BONUS = 1000 * 10**18; // 1000 tokens
    
    mapping(address => bool) public hasReceivedWelcomeBonus;
    
    event WelcomeBonusIssued(address indexed user, uint256 amount);
    event TokensPurchased(address indexed buyer, uint256 amount, uint256 ethPaid);
    
    constructor() ERC1155("https://api.marketplace.com/token/{id}.json") {}
    
    // Issue welcome bonus on registration
    function issueWelcomeBonus(address user) external onlyOwner {
        require(!hasReceivedWelcomeBonus[user], "Welcome bonus already claimed");
        
        hasReceivedWelcomeBonus[user] = true;
        _mint(user, MONEY_TOKEN_ID, WELCOME_BONUS, "");
        
        emit WelcomeBonusIssued(user, WELCOME_BONUS);
    }
    
    // Allow users to buy more tokens with ETH/MATIC
    function buyTokens(uint256 amount) external payable {
        require(msg.value > 0, "Must send ETH to buy tokens");
        require(amount > 0, "Amount must be greater than 0");
        
        // 1 ETH/MATIC = 1000 tokens
        // `amount` is in token base units (18 decimals). To compute required ETH (wei):
        // requiredEth = amount / 1000 (e.g. 500 * 1e18 / 1000 = 0.5 * 1e18)
        uint256 requiredEth = amount / 1000;
        require(msg.value >= requiredEth, "Insufficient ETH sent");
        
        _mint(msg.sender, MONEY_TOKEN_ID, amount, "");
        
        // Refund excess ETH
        if (msg.value > requiredEth) {
            payable(msg.sender).transfer(msg.value - requiredEth);
        }
        
        emit TokensPurchased(msg.sender, amount, requiredEth);
    }
    
    // Get balance of money tokens
    function getBalance(address account) external view returns (uint256) {
        return balanceOf(account, MONEY_TOKEN_ID);
    }
    
    // Withdraw contract balance (owner only)
    function withdraw() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}