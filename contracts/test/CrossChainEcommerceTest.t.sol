// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {Test, console} from "forge-std/Test.sol";
import {CrossChainEcommerce} from "../src/CrossChainEcommerce.sol";
import {PurchaseReceiptNFT} from "../src/PurchaseReceiptNFT.sol";
import {CrossChainPaymentSender} from "../src/CrossChainPaymentSender.sol";
import {Client} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/libraries/Client.sol";
import {MockRouter} from "./utils/MockRouter.sol";
import {MockToken} from "./utils/MockToken.sol";

contract CrossChainEcommerceTest is Test {
    CrossChainEcommerce public ecommerce;
    PurchaseReceiptNFT public receiptNFT;
    CrossChainPaymentSender public paymentSender;
    MockRouter public router;
    MockToken public linkToken;
    MockToken public paymentToken;
    
    address public owner = makeAddr("owner");
    address public buyer = makeAddr("buyer");
    address public user2 = makeAddr("user2");
    
    uint64 public constant SOURCE_CHAIN_SELECTOR = 12345;
    uint64 public constant DEST_CHAIN_SELECTOR = 67890;
    
    function setUp() public {
        vm.startPrank(owner);
        
        // Deploy mock contracts
        router = new MockRouter();
        linkToken = new MockToken("ChainLink Token", "LINK", 18);
        paymentToken = new MockToken("USDC", "USDC", 6);
        
        // Deploy receipt NFT first
        receiptNFT = new PurchaseReceiptNFT(address(0)); // Will update after ecommerce deployment
        
        // Deploy main contracts
        ecommerce = new CrossChainEcommerce(
            address(router),
            address(linkToken),
            address(receiptNFT)
        );
        
        paymentSender = new CrossChainPaymentSender(
            address(router),
            address(linkToken)
        );
        
        // Update receipt NFT with correct ecommerce address
        receiptNFT = new PurchaseReceiptNFT(address(ecommerce));
        
        // Redeploy ecommerce with correct NFT address
        ecommerce = new CrossChainEcommerce(
            address(router),
            address(linkToken),
            address(receiptNFT)
        );
        
        // Setup allowlists
        ecommerce.allowlistToken(address(paymentToken), true);
        ecommerce.allowlistChain(SOURCE_CHAIN_SELECTOR, true);
        
        paymentSender.allowlistDestination(DEST_CHAIN_SELECTOR, address(ecommerce), true);
        
        // Mint tokens for testing
        linkToken.mint(owner, 1000 * 10**18);
        paymentToken.mint(buyer, 10000 * 10**6);
        paymentToken.mint(address(paymentSender), 10000 * 10**6);
        linkToken.mint(address(paymentSender), 1000 * 10**18);
        
        vm.stopPrank();
    }

    function testGetters() public {
        // Test getCurrentOrderId
        assertEq(ecommerce.getCurrentOrderId(), 0);
        
        vm.startPrank(owner);
        string[] memory productIds = new string[](1);
        productIds[0] = "prod_123";
        
        ecommerce.createOrder(
            buyer,
            100 * 10**6,
            address(paymentToken),
            productIds,
            "123 Main St"
        );
        
        assertEq(ecommerce.getCurrentOrderId(), 1);
        vm.stopPrank();
    }

    function testEmergencyWithdraw() public {
        // Send some tokens to the contract
        vm.prank(buyer);
        paymentToken.transfer(address(ecommerce), 100 * 10**6);
        
        uint256 initialBalance = paymentToken.balanceOf(owner);
        
        vm.prank(owner);
        ecommerce.withdrawToken(address(paymentToken), 100 * 10**6);
        
        assertEq(paymentToken.balanceOf(owner), initialBalance + 100 * 10**6);
        assertEq(paymentToken.balanceOf(address(ecommerce)), 0);
    }
}