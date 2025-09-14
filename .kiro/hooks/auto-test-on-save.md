---
name: "Auto Test on Save"
description: "Automatically run tests when JavaScript files are saved"
trigger: "file_save"
filePattern: "**/*.js"
enabled: true
---

# Auto Test Hook

This hook automatically runs the test suite whenever a JavaScript file is saved, ensuring code quality is maintained throughout development.

## Actions
1. Run `npm test` to execute the test suite
2. Display results in the terminal
3. Highlight any failing tests for immediate attention

## Benefits
- Immediate feedback on code changes
- Prevents broken code from being committed
- Maintains high code quality standards