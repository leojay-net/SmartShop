// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {IRouterClient} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/interfaces/IRouterClient.sol";
import {Client} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/libraries/Client.sol";
import {ERC20} from "openzeppelin-contracts/contracts/token/ERC20/ERC20.sol";
import {CCIPReceiver} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/applications/CCIPReceiver.sol";


/**
 * @title MockPriceOracle
 * @notice Mock price oracle for testing
 */
contract MockPriceOracle {
    mapping(address => uint256) private _prices;
    
    function setPrice(address token, uint256 price) external {
        _prices[token] = price;
    }
    
    function getPrice(address token) external view returns (uint256) {
        return _prices[token];
    }
}