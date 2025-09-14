/**
 * Tests for CodeAnalyzer
 */

const CodeAnalyzer = require('../src/analyzer/CodeAnalyzer');

describe('CodeAnalyzer', () => {
  let analyzer;

  beforeEach(() => {
    analyzer = new CodeAnalyzer();
  });

  describe('analyzeCode', () => {
    test('should analyze JavaScript code successfully', async () => {
      const code = `
        function testFunction() {
          console.log("Hello World");
          var oldVar = 5;
          return oldVar;
        }
      `;

      const result = await analyzer.analyzeCode(code, 'javascript', 'test.js');

      expect(result).toHaveProperty('filename', 'test.js');
      expect(result).toHaveProperty('language', 'javascript');
      expect(result).toHaveProperty('metrics');
      expect(result).toHaveProperty('issues');
      expect(result).toHaveProperty('score');
      expect(result.score).toBeGreaterThan(0);
      expect(result.score).toBeLessThanOrEqual(100);
    });

    test('should detect console.log statements', async () => {
      const code = 'console.log("debug message");';
      const result = await analyzer.analyzeCode(code, 'javascript');

      const consoleIssues = result.issues.filter(issue => 
        issue.message.includes('Console.log')
      );
      expect(consoleIssues.length).toBeGreaterThan(0);
    });

    test('should detect var usage', async () => {
      const code = 'var oldVariable = 10;';
      const result = await analyzer.analyzeCode(code, 'javascript');

      const varIssues = result.issues.filter(issue => 
        issue.message.includes('var keyword')
      );
      expect(varIssues.length).toBeGreaterThan(0);
    });

    test('should detect security issues', async () => {
      const code = 'eval("dangerous code");';
      const result = await analyzer.analyzeCode(code, 'javascript');

      expect(result.security.length).toBeGreaterThan(0);
      expect(result.security[0].message).toContain('eval()');
    });
  });

  describe('calculateMetrics', () => {
    test('should calculate basic metrics correctly', () => {
      const code = `
        // This is a comment
        function test() {
          return 42;
        }
        
        class TestClass {
          method() {}
        }
      `;
      const lines = code.split('\n');
      const metrics = analyzer.calculateMetrics(code, lines);

      expect(metrics.totalLines).toBe(lines.length);
      expect(metrics.functions).toBeGreaterThan(0);
      expect(metrics.classes).toBeGreaterThan(0);
      expect(metrics.commentLines).toBeGreaterThan(0);
    });
  });

  describe('calculateComplexity', () => {
    test('should calculate complexity for simple code', () => {
      const simpleCode = 'function simple() { return 1; }';
      const complexity = analyzer.calculateComplexity(simpleCode);
      expect(complexity).toBe(1);
    });

    test('should calculate higher complexity for conditional code', () => {
      const complexCode = `
        function complex(x) {
          if (x > 0) {
            if (x < 10) {
              return x;
            } else {
              return 10;
            }
          }
          return 0;
        }
      `;
      const complexity = analyzer.calculateComplexity(complexCode);
      expect(complexity).toBeGreaterThan(1);
    });
  });
});