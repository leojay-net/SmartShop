// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import {IRouterClient} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/interfaces/IRouterClient.sol";
import {OwnerIsCreator} from "chainlink-brownie-contracts/contracts/src/v0.8/shared/access/OwnerIsCreator.sol";
import {Client} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/libraries/Client.sol";
import {CCIPReceiver} from "chainlink-brownie-contracts/contracts/src/v0.8/ccip/applications/CCIPReceiver.sol";
import {IERC20} from "openzeppelin-contracts/contracts/token/ERC20/IERC20.sol";
import {ReentrancyGuard} from "openzeppelin-contracts/contracts/utils/ReentrancyGuard.sol";


/**
 * @title CrossChainPaymentSender
 * @notice Contract for sending cross-chain payments using CCIP
 */
contract CrossChainPaymentSender is OwnerIsCreator, ReentrancyGuard {
    IRouterClient private immutable router;
    IERC20 private immutable linkToken;
    
    mapping(uint64 => bool) public allowlistedDestinations;
    mapping(uint64 => address) public destinationContracts;
    
    event PaymentSent(
        uint256 indexed orderId,
        uint64 indexed destinationChain,
        address destinationContract,
        uint256 amount,
        address token,
        bytes32 messageId
    );

    error DestinationNotAllowlisted(uint64 chainSelector);
    error InsufficientBalance(uint256 required, uint256 available);
    error InvalidDestinationContract();

    constructor(address _router, address _link) {
        router = IRouterClient(_router);
        linkToken = IERC20(_link);
    }

    /**
     * @notice Send payment for an order to destination chain
     * @param orderId Order ID to pay for
     * @param destinationChain Target chain selector
     * @param token Token to send
     * @param amount Amount to send
     */
    function sendPayment(
        uint256 orderId,
        uint64 destinationChain,
        address token,
        uint256 amount
    ) external nonReentrant returns (bytes32 messageId) {
        if (!allowlistedDestinations[destinationChain]) {
            revert DestinationNotAllowlisted(destinationChain);
        }
        
        address destinationContract = destinationContracts[destinationChain];
        if (destinationContract == address(0)) {
            revert InvalidDestinationContract();
        }
        
        // Check token balance
        uint256 tokenBalance = IERC20(token).balanceOf(address(this));
        if (tokenBalance < amount) {
            revert InsufficientBalance(amount, tokenBalance);
        }
        
        // Build CCIP message
        Client.EVM2AnyMessage memory message = Client.EVM2AnyMessage({
            receiver: abi.encode(destinationContract),
            data: abi.encode(orderId),
            tokenAmounts: _getTokenAmounts(token, amount),
            extraArgs: Client._argsToBytes(
                Client.EVMExtraArgsV1({
                    gasLimit: 500_000
                })
            ),
            feeToken: address(linkToken)
        });
        
        // Calculate fees
        uint256 fees = router.getFee(destinationChain, message);
        
        // Check LINK balance for fees
        uint256 linkBalance = linkToken.balanceOf(address(this));
        if (linkBalance < fees) {
            revert InsufficientBalance(fees, linkBalance);
        }
        
        // Approve tokens
        linkToken.approve(address(router), fees);
        IERC20(token).approve(address(router), amount);
        
        // Send message
        messageId = router.ccipSend(destinationChain, message);
        
        emit PaymentSent(
            orderId,
            destinationChain,
            destinationContract,
            amount,
            token,
            messageId
        );
    }

    function _getTokenAmounts(
        address token,
        uint256 amount
    ) private pure returns (Client.EVMTokenAmount[] memory) {
        Client.EVMTokenAmount[] memory tokenAmounts = new Client.EVMTokenAmount[](1);
        tokenAmounts[0] = Client.EVMTokenAmount({token: token, amount: amount});
        return tokenAmounts;
    }

    /**
     * @notice Allowlist destination chain and set contract address
     */
    function allowlistDestination(
        uint64 chainSelector,
        address contractAddress,
        bool allowed
    ) external onlyOwner {
        allowlistedDestinations[chainSelector] = allowed;
        if (allowed) {
            destinationContracts[chainSelector] = contractAddress;
        } else {
            delete destinationContracts[chainSelector];
        }
    }

    /**
     * @notice Fund contract with tokens
     */
    function fundContract(address token, uint256 amount) external {
        IERC20(token).transferFrom(msg.sender, address(this), amount);
    }

    /**
     * @notice Emergency withdraw
     */
    function withdrawToken(address token, uint256 amount) external onlyOwner {
        IERC20(token).transfer(owner(), amount);
    }
}
