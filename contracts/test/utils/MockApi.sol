// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;


/**
 * @title MockAPI
 * @notice Mock external API for product data
 */
contract MockAPI {
    struct Product {
        string id;
        string name;
        uint256 price;
        string description;
        string imageUrl;
        bool available;
    }
    
    mapping(string => Product) public products;
    string[] public productIds;
    
    function addProduct(
        string memory id,
        string memory name,
        uint256 price,
        string memory description,
        string memory imageUrl
    ) external {
        products[id] = Product({
            id: id,
            name: name,
            price: price,
            description: description,
            imageUrl: imageUrl,
            available: true
        });
        productIds.push(id);
    }
    
    function getProduct(string memory id) external view returns (Product memory) {
        return products[id];
    }
    
    function setAvailability(string memory id, bool available) external {
        products[id].available = available;
    }
    
    function getAllProductIds() external view returns (string[] memory) {
        return productIds;
    }
}