// Sample JavaScript code for testing the Code Review Assistant
// This file contains various issues that should be detected

function calculateTotal(items) {
    var total = 0; // Should use let or const
    console.log("Calculating total..."); // Should remove console.log
    
    for (var i = 0; i < items.length; i++) { // Should use let, could use forEach
        if (items[i].price > 100) { // Magic number
            total += items[i].price * 0.9; // Magic number
        } else {
            total += items[i].price;
        }
    }
    
    return total;
}

// Function without proper error handling
async function fetchUserData(userId) {
    const response = await fetch(`/api/users/${userId}`);
    const data = await response.json();
    return data;
}

// Security issue - using eval
function processUserInput(input) {
    return eval(input); // Dangerous!
}

// Long line that exceeds recommended length
const veryLongVariableName = "This is a very long string that exceeds the recommended line length and should be broken down for better readability and maintainability";

// Empty function
function placeholder() {
    // TODO: Implement this function
}

// Missing JSDoc documentation
function complexCalculation(a, b, c) {
    if (a > b && b > c) {
        return a * b * c;
    } else if (a < b || b < c) {
        return (a + b) / c;
    }
    return 0;
}