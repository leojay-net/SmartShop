// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {IRouterClient} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/interfaces/IRouterClient.sol";
import {OwnerIsCreator} from "chainlink-brownie-contracts/contracts/src/v0.8/shared/access/OwnerIsCreator.sol";
import {Client} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/libraries/Client.sol";
import {CCIPReceiver} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/applications/CCIPReceiver.sol";
import {IERC20} from "openzeppelin-contracts/contracts/token/ERC20/IERC20.sol";
import {ERC721} from "openzeppelin-contracts/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "openzeppelin-contracts/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
// Counters library removed in OZ >=5.0; using simple uint256 counter instead
import {ReentrancyGuard} from "openzeppelin-contracts/contracts/utils/ReentrancyGuard.sol";


/**
 * @title PurchaseReceiptNFT
 * @notice NFT contract for purchase receipts
 */
contract PurchaseReceiptNFT is ERC721, ERC721URIStorage, OwnerIsCreator {
    // Starts at 0; first minted token will be 1 to keep 0 as sentinel
    uint256 private _tokenIdCounter;
    address public immutable ecommerceContract;
    
    mapping(uint256 => Receipt) public receipts;
    mapping(uint256 => uint256) public orderToTokenId; // orderId => tokenId
    
    struct Receipt {
        uint256 orderId;
        string[] productIds;
        uint256 totalAmount;
        address paymentToken;
        bytes32 ccipMessageId;
        uint256 timestamp;
        address buyer;
    }
    
    event ReceiptMinted(
        uint256 indexed tokenId,
        uint256 indexed orderId,
        address indexed buyer,
        bytes32 ccipMessageId
    );

    error OnlyEcommerceContract();
    error ReceiptAlreadyExists(uint256 orderId);

    modifier onlyEcommerce() {
        if (msg.sender != ecommerceContract) revert OnlyEcommerceContract();
        _;
    }

    constructor(
        address _ecommerceContract
    ) ERC721("E-commerce Receipt", "ECRECEIPT") {
        ecommerceContract = _ecommerceContract;
    }

    /**
     * @notice Mint a receipt NFT (only called by ecommerce contract)
     */
    function mintReceipt(
        address buyer,
        uint256 orderId,
        string[] memory productIds,
        uint256 totalAmount,
        address paymentToken,
        bytes32 ccipMessageId
    ) external onlyEcommerce returns (uint256 tokenId) {
        if (orderToTokenId[orderId] != 0) {
            revert ReceiptAlreadyExists(orderId);
        }
        
    unchecked { _tokenIdCounter++; } // safe overflow not reachable in realistic scenarios
    tokenId = _tokenIdCounter;
        
        receipts[tokenId] = Receipt({
            orderId: orderId,
            productIds: productIds,
            totalAmount: totalAmount,
            paymentToken: paymentToken,
            ccipMessageId: ccipMessageId,
            timestamp: block.timestamp,
            buyer: buyer
        });
        
        orderToTokenId[orderId] = tokenId;
        
        _safeMint(buyer, tokenId);
        
        emit ReceiptMinted(tokenId, orderId, buyer, ccipMessageId);
    }

    /**
     * @notice Set token URI (for metadata)
     */
    function setTokenURI(uint256 tokenId, string memory uri) external onlyOwner {
        _setTokenURI(tokenId, uri);
    }

    /**
     * @notice Get receipt details
     */
    function getReceipt(uint256 tokenId) external view returns (Receipt memory) {
        return receipts[tokenId];
    }

    /**
     * @notice Get token ID by order ID
     */
    function getTokenIdByOrderId(uint256 orderId) external view returns (uint256) {
        return orderToTokenId[orderId];
    }

    // Override functions for ERC721URIStorage
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    // _burn override not required in OZ 5.x when using ERC721URIStorage (no extra storage cleanup needed)

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}