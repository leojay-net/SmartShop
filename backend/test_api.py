#!/usr/bin/env python3
"""
Test script to verify API endpoints are working properly
"""
import requests
import json

BASE_URL = "http://localhost:8000"


def test_signup():
    """Test user signup"""
    print("Testing signup endpoint...")
    url = f"{BASE_URL}/v1/auth/signup/"
    data = {
        "email": "test@example.com",
        "password": "testpass123",
        "firstName": "Test",
        "lastName": "User",
    }

    try:
        response = requests.post(url, json=data)
        print(f"Signup Status: {response.status_code}")
        print(f"Signup Response: {response.text}")
        return response.status_code == 201 or response.status_code == 200
    except Exception as e:
        print(f"Signup Error: {e}")
        return False


def test_login():
    """Test user login"""
    print("\nTesting login endpoint...")
    url = f"{BASE_URL}/v1/auth/login/"
    data = {"email": "test@example.com", "password": "testpass123"}

    try:
        response = requests.post(url, json=data)
        print(f"Login Status: {response.status_code}")
        print(f"Login Response: {response.text}")

        if response.status_code == 200:
            response_data = response.json()
            access_token = response_data.get("access")
            return access_token
        return None
    except Exception as e:
        print(f"Login Error: {e}")
        return None


def test_chat(access_token):
    """Test chat endpoint"""
    print(f"\nTesting chat endpoint...")
    url = f"{BASE_URL}/v1/chat/product-chat/"
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }
    data = {
        "input": "I'm looking for wireless headphones",
        "email": "test@example.com",
        "session_key": "",
    }

    try:
        response = requests.post(url, json=data, headers=headers)
        print(f"Chat Status: {response.status_code}")
        print(f"Chat Response: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"Chat Error: {e}")
        return False


def test_chat_unauthenticated():
    """Test chat endpoint without authentication"""
    print(f"\nTesting chat endpoint without auth...")
    url = f"{BASE_URL}/v1/chat/product-chat/"
    data = {
        "input": "I'm looking for wireless headphones",
        "email": "test@example.com",
        "session_key": "",
    }

    try:
        response = requests.post(url, json=data)
        print(f"Chat (No Auth) Status: {response.status_code}")
        print(f"Chat (No Auth) Response: {response.text}")
        return True  # We expect this to work or fail gracefully
    except Exception as e:
        print(f"Chat (No Auth) Error: {e}")
        return False


if __name__ == "__main__":
    print("=== API Testing ===")

    # Test signup
    signup_success = test_signup()

    # Test login
    access_token = test_login()

    # Test chat with authentication
    if access_token:
        test_chat(access_token)

    # Test chat without authentication (to see if it's allowed)
    test_chat_unauthenticated()

    print("\n=== Test Complete ===")
