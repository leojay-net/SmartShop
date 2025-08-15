// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {IRouterClient} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/interfaces/IRouterClient.sol";
import {Client} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/libraries/Client.sol";
import {ERC20} from "openzeppelin-contracts/contracts/token/ERC20/ERC20.sol";
import {CCIPReceiver} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/applications/CCIPReceiver.sol";


/**
 * @title TestHelper
 * @notice Helper contract for complex test scenarios
 */
contract TestHelper {
    function createTestOrder() external pure returns (
        address buyer,
        uint256 amount,
        string[] memory productIds,
        string memory shippingDetails
    ) {
        buyer = address(0x1234);
        amount = 150 * 10**6; // 150 USDC
        
        productIds = new string[](3);
        productIds[0] = "laptop_001";
        productIds[1] = "mouse_002";
        productIds[2] = "keyboard_003";
        
        shippingDetails = "John Doe, 123 Tech Street, Silicon Valley, CA 94000";
    }
    
    function createCCIPMessage(
        uint256 orderId,
        address token,
        uint256 amount,
        uint64 sourceChain
    ) external view returns (Client.Any2EVMMessage memory) {
        Client.EVMTokenAmount[] memory tokenAmounts = new Client.EVMTokenAmount[](1);
        tokenAmounts[0] = Client.EVMTokenAmount({
            token: token,
            amount: amount
        });
        
        return Client.Any2EVMMessage({
            messageId: keccak256(abi.encodePacked(orderId, block.timestamp)),
            sourceChainSelector: sourceChain,
            sender: abi.encode(address(0x5678)),
            data: abi.encode(orderId),
            destTokenAmounts: tokenAmounts
        });
    }
}