---
name: "Code Quality Check"
description: "Run code quality analysis when JavaScript files are modified"
trigger: "file_save"
filePattern: "src/**/*.js"
enabled: true
---

# Code Quality Check Hook

This hook automatically runs code quality checks whenever source files are modified, ensuring consistent code standards throughout development.

## Actions
1. Run ESLint to check for code style issues
2. Execute unit tests for modified files
3. Generate quick analysis report
4. Display any critical issues in the terminal

## Benefits
- Maintains consistent code quality
- Catches issues early in development
- Provides immediate feedback to developers
- Prevents low-quality code from being committed