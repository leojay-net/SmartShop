// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {IRouterClient} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/interfaces/IRouterClient.sol";
import {Client} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/libraries/Client.sol";
import {ERC20} from "openzeppelin-contracts/contracts/token/ERC20/ERC20.sol";
import {CCIPReceiver} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/applications/CCIPReceiver.sol";
import {MockToken} from "./MockToken.sol";


/**
 * @title MockMultiTokenReceiver
 * @notice Mock contract to test multiple token transfers
 */
contract MockMultiTokenReceiver {
    event TokensReceived(address[] tokens, uint256[] amounts);
    
    function receiveTokens(
        address[] memory tokens,
        uint256[] memory amounts
    ) external {
        require(tokens.length == amounts.length, "Length mismatch");
        
        for (uint i = 0; i < tokens.length; i++) {
            // Simulate receiving tokens
            MockToken(tokens[i]).transferFrom(msg.sender, address(this), amounts[i]);
        }
        
        emit TokensReceived(tokens, amounts);
    }
}