pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract AssetToken is ERC1155, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;
    
    struct Asset {
        uint256 tokenId;
        string name;
        string description;
        string uri;
        address creator;
        uint256 createdAt;
    }
    
    mapping(uint256 => Asset) public assets;
    mapping(uint256 => address[]) public ownershipHistory;
    
    event AssetCreated(uint256 indexed tokenId, address indexed creator, string name);
    event AssetTransferred(uint256 indexed tokenId, address indexed from, address indexed to);
    
    constructor() ERC1155("https://api.marketplace.com/asset/{id}.json") {}
    
    // Create a new asset token
    function createAsset(
        string memory name,
        string memory description,
        string memory uri
    ) external returns (uint256) {
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        
        assets[newTokenId] = Asset({
            tokenId: newTokenId,
            name: name,
            description: description,
            uri: uri,
            creator: msg.sender,
            createdAt: block.timestamp
        });
        
        ownershipHistory[newTokenId].push(msg.sender);
        
        _mint(msg.sender, newTokenId, 1, "");
        
        emit AssetCreated(newTokenId, msg.sender, name);
        
        return newTokenId;
    }
    
    // Get asset details
    function getAsset(uint256 tokenId) external view returns (Asset memory) {
        require(assets[tokenId].tokenId != 0, "Asset does not exist");
        return assets[tokenId];
    }
    
    // Get ownership history
    function getOwnershipHistory(uint256 tokenId) external view returns (address[] memory) {
        return ownershipHistory[tokenId];
    }
    
    // Track ownership transfer
    function trackTransfer(uint256 tokenId, address to) external {
        require(msg.sender == owner(), "Only marketplace can track transfers");
        ownershipHistory[tokenId].push(to);
        emit AssetTransferred(tokenId, ownershipHistory[tokenId][ownershipHistory[tokenId].length - 2], to);
    }
    
    // Get current owner
    function getCurrentOwner(uint256 tokenId) external view returns (address) {
        require(ownershipHistory[tokenId].length > 0, "No ownership history");
        return ownershipHistory[tokenId][ownershipHistory[tokenId].length - 1];
    }
    
    // Get total number of assets
    function getTotalAssets() external view returns (uint256) {
        return _tokenIds.current();
    }
}
