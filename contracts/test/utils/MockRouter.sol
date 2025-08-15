// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {IRouterClient} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/interfaces/IRouterClient.sol";
import {Client} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/libraries/Client.sol";
import {CCIPReceiver} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/applications/CCIPReceiver.sol";

/**
 * @title MockRouter
 * @notice Mock CCIP Router for testing
 */
contract MockRouter is IRouterClient {
    uint256 private _fee = 1e18; // Default 1 LINK
    bytes32 private _messageId = bytes32("mock_message_id");
    
    mapping(address => bool) public supportedTokens;
    
    event MessageSent(bytes32 indexed messageId, uint64 indexed destinationChain);
    
    function setFee(uint256 newFee) external {
        _fee = newFee;
    }
    
    function setMessageId(bytes32 newMessageId) external {
        _messageId = newMessageId;
    }
    
    function addSupportedToken(address token) external {
        supportedTokens[token] = true;
    }
    
    function isChainSupported(uint64) external pure override returns (bool) {
        return true;
    }
    
    function getSupportedTokens(uint64) external pure returns (address[] memory) {
        // Return empty array for simplicity
        return new address[](0);
    }
    
    function getFee(
        uint64,
        Client.EVM2AnyMessage memory
    ) external view override returns (uint256) {
        return _fee;
    }
    
    function ccipSend(
        uint64 destinationChainSelector,
        Client.EVM2AnyMessage memory message
    ) external payable override returns (bytes32) {
        // Simulate token transfer
        if (message.tokenAmounts.length > 0) {
            for (uint i = 0; i < message.tokenAmounts.length; i++) {
                // In a real scenario, tokens would be locked/burned here
                // For testing, we just emit an event
            }
        }
        
        emit MessageSent(_messageId, destinationChainSelector);
        return _messageId;
    }
    
    // Helper function to simulate receiving a message (for testing)
    function simulateReceive(
        address receiver,
        Client.Any2EVMMessage memory message
    ) external {
        CCIPReceiver(receiver).ccipReceive(message);
    }
}