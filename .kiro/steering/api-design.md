---
inclusion: fileMatch
fileMatchPattern: "**/server.js"
---

# API Design Guidelines

## RESTful Principles
- Use appropriate HTTP methods (GET, POST, PUT, DELETE)
- Implement consistent URL patterns
- Return appropriate HTTP status codes
- Use JSON for request/response bodies

## Error Handling
- Always return structured error responses
- Include error codes and descriptive messages
- Log errors for debugging purposes
- Handle edge cases gracefully

## Input Validation
- Validate all incoming data
- Sanitize user inputs to prevent injection attacks
- Use middleware for common validation patterns
- Return clear validation error messages

## Response Format
- Maintain consistent response structure
- Include metadata like timestamps
- Use appropriate HTTP headers
- Implement pagination for large datasets