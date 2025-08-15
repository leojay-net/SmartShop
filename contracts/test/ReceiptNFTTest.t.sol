// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {Test, console} from "forge-std/Test.sol";
import {PurchaseReceiptNFT} from "../src/PurchaseReceiptNFT.sol";
// Removed unnecessary imports for this focused NFT test


contract ReceiptNFTTest is Test {
    PurchaseReceiptNFT public receiptNFT;
    address public ecommerceContract = makeAddr("ecommerce");
    address public owner = makeAddr("owner");
    address public buyer = makeAddr("buyer");

    function setUp() public {
        vm.prank(owner);
        receiptNFT = new PurchaseReceiptNFT(ecommerceContract);
    }

    function testMintReceipt() public {
        string[] memory productIds = new string[](2);
        productIds[0] = "prod_123";
        productIds[1] = "prod_456";
        
        vm.prank(ecommerceContract);
        uint256 tokenId = receiptNFT.mintReceipt(
            buyer,
            1, // orderId
            productIds,
            100 * 10**6,
            address(0x123), // paymentToken
            bytes32("ccip_message_id")
        );
        
        assertEq(tokenId, 1);
        assertEq(receiptNFT.ownerOf(tokenId), buyer);
        assertEq(receiptNFT.getTokenIdByOrderId(1), tokenId);
        
        PurchaseReceiptNFT.Receipt memory receipt = receiptNFT.getReceipt(tokenId);
        assertEq(receipt.orderId, 1);
        assertEq(receipt.totalAmount, 100 * 10**6);
        assertEq(receipt.buyer, buyer);
        assertEq(receipt.productIds.length, 2);
        assertEq(receipt.productIds[0], "prod_123");
        assertEq(receipt.ccipMessageId, bytes32("ccip_message_id"));
    }

    function testOnlyEcommerceCanMint() public {
        string[] memory productIds = new string[](1);
        productIds[0] = "prod_123";
        
        vm.expectRevert(
            abi.encodeWithSelector(
                PurchaseReceiptNFT.OnlyEcommerceContract.selector
            )
        );
        
        vm.prank(owner);
        receiptNFT.mintReceipt(
            buyer,
            1,
            productIds,
            100 * 10**6,
            address(0x123),
            bytes32("ccip_message_id")
        );
    }

    function testCannotMintDuplicateReceipt() public {
        string[] memory productIds = new string[](1);
        productIds[0] = "prod_123";
        
        // Mint first receipt
        vm.prank(ecommerceContract);
        receiptNFT.mintReceipt(
            buyer,
            1,
            productIds,
            100 * 10**6,
            address(0x123),
            bytes32("ccip_message_id")
        );
        
        // Try to mint duplicate
        vm.expectRevert(
            abi.encodeWithSelector(
                PurchaseReceiptNFT.ReceiptAlreadyExists.selector,
                1
            )
        );
        
        vm.prank(ecommerceContract);
        receiptNFT.mintReceipt(
            buyer,
            1,
            productIds,
            100 * 10**6,
            address(0x123),
            bytes32("ccip_message_id_2")
        );
    }

    function testSetTokenURI() public {
        string[] memory productIds = new string[](1);
        productIds[0] = "prod_123";
        
        vm.prank(ecommerceContract);
        uint256 tokenId = receiptNFT.mintReceipt(
            buyer,
            1,
            productIds,
            100 * 10**6,
            address(0x123),
            bytes32("ccip_message_id")
        );
        
        string memory uri = "https://api.example.com/receipt/1";
        
        vm.prank(owner);
        receiptNFT.setTokenURI(tokenId, uri);
        
        assertEq(receiptNFT.tokenURI(tokenId), uri);
    }


    // Removed CrossChainEcommerce & CrossChainPaymentSender integration tests (out of scope for pure NFT test)
}