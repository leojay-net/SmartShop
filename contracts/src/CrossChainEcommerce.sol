// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

// Core contracts
import {IRouterClient} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/interfaces/IRouterClient.sol";
import {OwnerIsCreator} from "chainlink-brownie-contracts/contracts/src/v0.8/shared/access/OwnerIsCreator.sol";
import {Client} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/libraries/Client.sol";
import {CCIPReceiver} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/applications/CCIPReceiver.sol";
import {IERC20} from "openzeppelin-contracts/contracts/token/ERC20/IERC20.sol";
import {ERC721} from "openzeppelin-contracts/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "openzeppelin-contracts/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
// Removed Counters (deprecated in OZ 5.x); using a simple uint256 counter instead
import {ReentrancyGuard} from "openzeppelin-contracts/contracts/utils/ReentrancyGuard.sol";
import {PurchaseReceiptNFT} from "./PurchaseReceiptNFT.sol";

/**
 * @title CrossChainEcommerce
 * @notice Main contract for cross-chain e-commerce payments using CCIP
 * @dev Handles cross-chain payments and coordinates with receipt NFT minting
 */
contract CrossChainEcommerce is CCIPReceiver, OwnerIsCreator, ReentrancyGuard {
    // State variables
    // Starts at 0 so first order id becomes 1 (0 kept as sentinel / invalid id)
    uint256 private _orderIdCounter;
    IERC20 public immutable linkToken;
    PurchaseReceiptNFT public immutable receiptNFT;
    
    // Mapping to track orders
    mapping(uint256 => Order) public orders;
    mapping(bytes32 => uint256) public ccipMessageToOrderId;
    mapping(uint64 => bool) public allowlistedChains;
    mapping(address => bool) public allowlistedTokens;
    
    struct Order {
        uint256 orderId;
        address buyer;
        uint256 totalAmount;
        address paymentToken;
        string[] productIds; // External API product IDs
        uint64 sourceChain;
        bytes32 ccipMessageId;
        OrderStatus status;
        uint256 timestamp;
        string shippingDetails;
    }
    
    enum OrderStatus {
        Pending,
        Paid,
        Processing,
        Shipped,
        Delivered,
        Cancelled
    }
    
    // Events
    event OrderCreated(
        uint256 indexed orderId,
        address indexed buyer,
        uint256 totalAmount,
        address paymentToken,
        string[] productIds,
        bytes32 ccipMessageId
    );
    
    event PaymentReceived(
        uint256 indexed orderId,
        bytes32 indexed ccipMessageId,
        address buyer,
        uint256 amount,
        address token
    );
    
    event OrderStatusUpdated(
        uint256 indexed orderId,
        OrderStatus oldStatus,
        OrderStatus newStatus
    );

    // Custom errors
    error InsufficientPayment(uint256 required, uint256 provided);
    error OrderNotFound(uint256 orderId);
    error UnauthorizedCaller();
    error ChainNotAllowlisted(uint64 chainSelector);
    error TokenNotAllowlisted(address token);
    error InvalidOrderStatus(OrderStatus current, OrderStatus required);

    constructor(
        address _router,
        address _link,
        address _receiptNFT
    ) CCIPReceiver(_router) {
        linkToken = IERC20(_link);
        receiptNFT = PurchaseReceiptNFT(_receiptNFT);
    }

    /**
     * @notice Create a new order (called by AI agent or frontend)
     * @param buyer Address of the buyer
     * @param totalAmount Total amount to be paid
     * @param paymentToken Token to be used for payment
     * @param productIds Array of product IDs from external API
     * @param shippingDetails Shipping information
     */
    function createOrder(
        address buyer,
        uint256 totalAmount,
        address paymentToken,
        string[] memory productIds,
        string memory shippingDetails
    ) external onlyOwner returns (uint256 orderId) {
        if (!allowlistedTokens[paymentToken]) {
            revert TokenNotAllowlisted(paymentToken);
        }
        
    unchecked { _orderIdCounter++; }
    orderId = _orderIdCounter;
        
        orders[orderId] = Order({
            orderId: orderId,
            buyer: buyer,
            totalAmount: totalAmount,
            paymentToken: paymentToken,
            productIds: productIds,
            sourceChain: 0, // Will be set when payment is received
            ccipMessageId: bytes32(0), // Will be set when payment is received
            status: OrderStatus.Pending,
            timestamp: block.timestamp,
            shippingDetails: shippingDetails
        });
        
        emit OrderCreated(orderId, buyer, totalAmount, paymentToken, productIds, bytes32(0));
    }

    /**
     * @notice Process cross-chain payment (called by CCIP)
     * @param any2EvmMessage CCIP message containing payment details
     */
    function _ccipReceive(
        Client.Any2EVMMessage memory any2EvmMessage
    ) internal override {
        // Decode the order ID from the message data
        uint256 orderId = abi.decode(any2EvmMessage.data, (uint256));
        
        Order storage order = orders[orderId];
        if (order.orderId == 0) revert OrderNotFound(orderId);
        
        // Verify payment amount and token
        if (any2EvmMessage.destTokenAmounts.length == 0) {
            revert InsufficientPayment(order.totalAmount, 0);
        }
        
        Client.EVMTokenAmount memory tokenAmount = any2EvmMessage.destTokenAmounts[0];
        if (tokenAmount.token != order.paymentToken || tokenAmount.amount < order.totalAmount) {
            revert InsufficientPayment(order.totalAmount, tokenAmount.amount);
        }
        
        // Update order status
        order.status = OrderStatus.Paid;
        order.sourceChain = any2EvmMessage.sourceChainSelector;
        order.ccipMessageId = any2EvmMessage.messageId;
        ccipMessageToOrderId[any2EvmMessage.messageId] = orderId;
        
        // Mint receipt NFT to buyer
        receiptNFT.mintReceipt(
            order.buyer,
            orderId,
            order.productIds,
            order.totalAmount,
            order.paymentToken,
            any2EvmMessage.messageId
        );
        
        emit PaymentReceived(
            orderId,
            any2EvmMessage.messageId,
            order.buyer,
            tokenAmount.amount,
            tokenAmount.token
        );
    }

    /**
     * @notice Update order status (only owner/admin)
     */
    function updateOrderStatus(
        uint256 orderId,
        OrderStatus newStatus
    ) external onlyOwner {
        Order storage order = orders[orderId];
        if (order.orderId == 0) revert OrderNotFound(orderId);
        
        OrderStatus oldStatus = order.status;
        order.status = newStatus;
        
        emit OrderStatusUpdated(orderId, oldStatus, newStatus);
    }

    /**
     * @notice Allowlist a chain for receiving payments
     */
    function allowlistChain(uint64 chainSelector, bool allowed) external onlyOwner {
        allowlistedChains[chainSelector] = allowed;
    }

    /**
     * @notice Allowlist a token for payments
     */
    function allowlistToken(address token, bool allowed) external onlyOwner {
        allowlistedTokens[token] = allowed;
    }

    /**
     * @notice Get order details
     */
    function getOrder(uint256 orderId) external view returns (Order memory) {
        return orders[orderId];
    }

    /**
     * @notice Get current order count
     */
    function getCurrentOrderId() external view returns (uint256) {
        return _orderIdCounter;
    }

    /**
     * @notice Emergency withdraw function
     */
    function withdrawToken(address token, uint256 amount) external onlyOwner {
        IERC20(token).transfer(owner(), amount);
    }
}

