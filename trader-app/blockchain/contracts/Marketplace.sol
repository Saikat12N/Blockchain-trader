pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/IERC1155.sol";
import "@openzeppelin/contracts/token/ERC1155/utils/ERC1155Holder.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./MoneyToken.sol";
import "./AssetToken.sol";

contract Marketplace is ERC1155Holder, Ownable, ReentrancyGuard {
    MoneyToken public moneyToken;
    AssetToken public assetToken;
    
    struct Listing {
        uint256 assetTokenId;
        address seller;
        uint256 price;
        bool active;
        uint256 listedAt;
    }
    
    mapping(uint256 => Listing) public listings;
    uint256[] public activeListingIds;
    
    event AssetListed(uint256 indexed assetTokenId, address indexed seller, uint256 price);
    event AssetPurchased(uint256 indexed assetTokenId, address indexed buyer, address indexed seller, uint256 price);
    event ListingCancelled(uint256 indexed assetTokenId, address indexed seller);
    
    constructor(address _moneyToken, address _assetToken) {
        moneyToken = MoneyToken(_moneyToken);
        assetToken = AssetToken(_assetToken);
    }
    
    // List an asset for sale
    function listAsset(uint256 assetTokenId, uint256 price) external nonReentrant {
        require(price > 0, "Price must be greater than 0");
        require(assetToken.balanceOf(msg.sender, assetTokenId) > 0, "You don't own this asset");
        require(!listings[assetTokenId].active, "Asset already listed");
        
        // Transfer asset to marketplace
        assetToken.safeTransferFrom(msg.sender, address(this), assetTokenId, 1, "");
        
        listings[assetTokenId] = Listing({
            assetTokenId: assetTokenId,
            seller: msg.sender,
            price: price,
            active: true,
            listedAt: block.timestamp
        });
        
        activeListingIds.push(assetTokenId);
        
        emit AssetListed(assetTokenId, msg.sender, price);
    }
    
    // Purchase an asset
    function purchaseAsset(uint256 assetTokenId) external nonReentrant {
        Listing storage listing = listings[assetTokenId];
        require(listing.active, "Asset not listed");
        require(listing.seller != msg.sender, "Cannot buy your own asset");
        require(moneyToken.balanceOf(msg.sender, MoneyToken(moneyToken).MONEY_TOKEN_ID()) >= listing.price, 
                "Insufficient money tokens");
        
        address seller = listing.seller;
        uint256 price = listing.price;
        
        // Transfer money tokens from buyer to seller
        moneyToken.safeTransferFrom(
            msg.sender, 
            seller, 
            MoneyToken(moneyToken).MONEY_TOKEN_ID(), 
            price, 
            ""
        );
        
        // Transfer asset from marketplace to buyer
        assetToken.safeTransferFrom(address(this), msg.sender, assetTokenId, 1, "");
        
        // Track ownership transfer
        assetToken.trackTransfer(assetTokenId, msg.sender);
        
        // Mark listing as inactive
        listing.active = false;
        
        // Remove from active listings
        _removeFromActiveListings(assetTokenId);
        
        emit AssetPurchased(assetTokenId, msg.sender, seller, price);
    }
    
    // Cancel listing and return asset to seller
    function cancelListing(uint256 assetTokenId) external nonReentrant {
        Listing storage listing = listings[assetTokenId];
        require(listing.active, "Asset not listed");
        require(listing.seller == msg.sender, "Only seller can cancel");
        
        // Return asset to seller
        assetToken.safeTransferFrom(address(this), msg.sender, assetTokenId, 1, "");
        
        listing.active = false;
        _removeFromActiveListings(assetTokenId);
        
        emit ListingCancelled(assetTokenId, msg.sender);
    }
    
    // Get all active listings
    function getActiveListings() external view returns (uint256[] memory) {
        return activeListingIds;
    }
    
    // Get listing details
    function getListing(uint256 assetTokenId) external view returns (Listing memory) {
        return listings[assetTokenId];
    }
    
    // Internal function to remove from active listings
    function _removeFromActiveListings(uint256 assetTokenId) internal {
        for (uint256 i = 0; i < activeListingIds.length; i++) {
            if (activeListingIds[i] == assetTokenId) {
                activeListingIds[i] = activeListingIds[activeListingIds.length - 1];
                activeListingIds.pop();
                break;
            }
        }
    }
}