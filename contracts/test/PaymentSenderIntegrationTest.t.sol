// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {Test, console} from "forge-std/Test.sol";
import {CrossChainPaymentSender} from "../src/CrossChainPaymentSender.sol";
import {Client} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/libraries/Client.sol";
import {MockRouter} from "./utils/MockRouter.sol";
import {MockToken} from "./utils/MockToken.sol";

contract PaymentSenderIntegrationTest is Test {
    CrossChainPaymentSender public paymentSender;
    MockRouter public router;
    MockToken public linkToken;
    MockToken public paymentToken;
    
    address public owner = makeAddr("owner");
    uint64 public constant DEST_CHAIN_SELECTOR = 67890;
    address public constant DEST_CONTRACT = address(0x123);
    
    function setUp() public {
        vm.startPrank(owner);
        
        router = new MockRouter();
        linkToken = new MockToken("ChainLink Token", "LINK", 18);
        paymentToken = new MockToken("USDC", "USDC", 6);
        
        paymentSender = new CrossChainPaymentSender(
            address(router),
            address(linkToken)
        );
        
        paymentSender.allowlistDestination(DEST_CHAIN_SELECTOR, DEST_CONTRACT, true);
        
        linkToken.mint(address(paymentSender), 1000 * 10**18);
        paymentToken.mint(address(paymentSender), 10000 * 10**6);
        
        router.setFee(1 * 10**18);
        
        vm.stopPrank();
    }

    function testFundContract() public {
        uint256 amount = 500 * 10**6;
        
        vm.startPrank(owner);
        paymentToken.mint(owner, amount);
        paymentToken.approve(address(paymentSender), amount);
        
        uint256 initialBalance = paymentToken.balanceOf(address(paymentSender));
        paymentSender.fundContract(address(paymentToken), amount);
        
        assertEq(
            paymentToken.balanceOf(address(paymentSender)),
            initialBalance + amount
        );
        vm.stopPrank();
    }

    function testWithdrawToken() public {
        uint256 amount = 100 * 10**6;
        uint256 initialBalance = paymentToken.balanceOf(owner);
        
        vm.prank(owner);
        paymentSender.withdrawToken(address(paymentToken), amount);
        
        assertEq(paymentToken.balanceOf(owner), initialBalance + amount);
    }

    function testUnallowlistedDestination() public {
        vm.expectRevert(
            abi.encodeWithSelector(
                CrossChainPaymentSender.DestinationNotAllowlisted.selector,
                99999
            )
        );
        
        vm.prank(owner);
        paymentSender.sendPayment(1, 99999, address(paymentToken), 100 * 10**6);
    }
}