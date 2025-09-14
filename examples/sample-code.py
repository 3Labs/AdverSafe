# Sample Python code for testing the Code Review Assistant
# This file contains various issues that should be detected

import os
import sys
from datetime import datetime
import requests  # Third-party import should come after stdlib

def CalculateTotal(items):  # Should be snake_case
    total = 0
    
    for item in items:
        if item['price'] > 100:  # Magic number
            total += item['price'] * 0.9  # Magic number
        else:
            total += item['price']
    
    return total

def fetch_user_data(user_id):
    # Missing docstring
    response = requests.get(f"/api/users/{user_id}")
    return response.json()

class UserManager:
    # Missing docstring
    def __init__(self):
        self.users = []
    
    def add_user(self, user):
        # Missing docstring and validation
        self.users.append(user)
    
    def get_user(self, user_id):
        for user in self.users:
            if user.id == user_id:
                return user
        return None

# TODO: Add proper error handling
def process_file(filename):
    with open(filename, 'r') as f:
        content = f.read()
    return content.upper()

# Function with high complexity
def complex_function(x, y, z):
    if x > 0:
        if y > 0:
            if z > 0:
                if x > y:
                    if y > z:
                        return x * y * z
                    else:
                        return x + y + z
                else:
                    return x - y - z
            else:
                return x * y
        else:
            return x
    else:
        return 0