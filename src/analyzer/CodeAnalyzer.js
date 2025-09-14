/**
 * CodeAnalyzer - Core code analysis engine
 * Analyzes code for issues, patterns, and improvement opportunities
 */

class CodeAnalyzer {
  constructor() {
    this.rules = this.initializeRules();
  }

  /**
   * Analyze code and return structured feedback
   * @param {string} code - The code to analyze
   * @param {string} language - Programming language
   * @param {string} filename - Optional filename for context
   * @returns {Object} Analysis results
   */
  async analyzeCode(code, language, filename = 'unknown') {
    try {
      const lines = code.split('\n');
      const analysis = {
        filename,
        language,
        metrics: this.calculateMetrics(code, lines),
        issues: [],
        suggestions: [],
        security: [],
        performance: []
      };

      // Run all analysis rules
      for (const rule of this.rules[language] || this.rules.general) {
        const results = rule.analyze(code, lines);
        this.categorizeResults(analysis, results);
      }

      // Calculate overall score
      analysis.score = this.calculateScore(analysis);
      
      return analysis;
    } catch (error) {
      throw new Error(`Analysis failed: ${error.message}`);
    }
  }

  /**
   * Calculate code metrics
   */
  calculateMetrics(code, lines) {
    return {
      totalLines: lines.length,
      codeLines: lines.filter(line => line.trim() && !line.trim().startsWith('//')).length,
      commentLines: lines.filter(line => line.trim().startsWith('//')).length,
      complexity: this.calculateComplexity(code),
      functions: this.countFunctions(code),
      classes: this.countClasses(code)
    };
  }

  /**
   * Calculate cyclomatic complexity (simplified)
   */
  calculateComplexity(code) {
    const complexityKeywords = ['if', 'else', 'while', 'for', 'switch', 'case', 'catch', '&&', '||', '?'];
    let complexity = 1; // Base complexity
    
    for (const keyword of complexityKeywords) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'g');
      const matches = code.match(regex);
      if (matches) {
        complexity += matches.length;
      }
    }
    
    return complexity;
  }

  /**
   * Count functions in code
   */
  countFunctions(code) {
    const functionPatterns = [
      /function\s+\w+/g,
      /\w+\s*=\s*function/g,
      /\w+\s*=>\s*/g,
      /def\s+\w+/g // Python
    ];
    
    let count = 0;
    for (const pattern of functionPatterns) {
      const matches = code.match(pattern);
      if (matches) count += matches.length;
    }
    
    return count;
  }

  /**
   * Count classes in code
   */
  countClasses(code) {
    const classPattern = /class\s+\w+/g;
    const matches = code.match(classPattern);
    return matches ? matches.length : 0;
  }

  /**
   * Initialize analysis rules for different languages
   */
  initializeRules() {
    return {
      general: [
        new LongLineRule(),
        new TodoCommentRule(),
        new EmptyFunctionRule(),
        new MagicNumberRule()
      ],
      javascript: [
        new ConsoleLogRule(),
        new VarUsageRule(),
        new MissingErrorHandlingRule(),
        new UnusedVariableRule(),
        new SecurityRule()
      ],
      typescript: [
        new MissingTypeRule(),
        new AnyTypeRule(),
        new UnusedImportRule()
      ],
      python: [
        new PythonNamingRule(),
        new ImportOrderRule(),
        new DocstringRule()
      ]
    };
  }

  /**
   * Categorize analysis results into appropriate sections
   */
  categorizeResults(analysis, results) {
    for (const result of results) {
      switch (result.category) {
        case 'security':
          analysis.security.push(result);
          break;
        case 'performance':
          analysis.performance.push(result);
          break;
        case 'suggestion':
          analysis.suggestions.push(result);
          break;
        default:
          analysis.issues.push(result);
      }
    }
  }

  /**
   * Calculate overall code quality score
   */
  calculateScore(analysis) {
    const { issues, security, performance } = analysis;
    const totalIssues = issues.length + security.length + performance.length;
    const codeLines = analysis.metrics.codeLines;
    
    if (codeLines === 0) return 100;
    
    const issueRatio = totalIssues / codeLines;
    const baseScore = Math.max(0, 100 - (issueRatio * 100));
    
    // Bonus for good practices
    const hasComments = analysis.metrics.commentLines > 0;
    const reasonableComplexity = analysis.metrics.complexity < codeLines * 0.3;
    
    let bonus = 0;
    if (hasComments) bonus += 5;
    if (reasonableComplexity) bonus += 5;
    
    return Math.min(100, Math.round(baseScore + bonus));
  }
}

// Analysis Rules Classes
class LongLineRule {
  analyze(code, lines) {
    const results = [];
    lines.forEach((line, index) => {
      if (line.length > 120) {
        results.push({
          type: 'style',
          severity: 'warning',
          line: index + 1,
          message: `Line exceeds 120 characters (${line.length})`,
          suggestion: 'Consider breaking long lines for better readability'
        });
      }
    });
    return results;
  }
}

class ConsoleLogRule {
  analyze(code, lines) {
    const results = [];
    lines.forEach((line, index) => {
      if (line.includes('console.log') && !line.trim().startsWith('//')) {
        results.push({
          type: 'cleanup',
          severity: 'info',
          line: index + 1,
          message: 'Console.log statement found',
          suggestion: 'Remove console.log statements before production'
        });
      }
    });
    return results;
  }
}

class VarUsageRule {
  analyze(code, lines) {
    const results = [];
    lines.forEach((line, index) => {
      if (/\bvar\s+\w+/.test(line)) {
        results.push({
          type: 'modernization',
          severity: 'warning',
          line: index + 1,
          message: 'Use of var keyword detected',
          suggestion: 'Use let or const instead of var for better scoping'
        });
      }
    });
    return results;
  }
}

class SecurityRule {
  analyze(code, lines) {
    const results = [];
    const securityPatterns = [
      { pattern: /eval\s*\(/, message: 'eval() usage detected - potential security risk' },
      { pattern: /innerHTML\s*=/, message: 'innerHTML assignment - potential XSS risk' },
      { pattern: /document\.write/, message: 'document.write() usage - potential security risk' }
    ];

    lines.forEach((line, index) => {
      for (const { pattern, message } of securityPatterns) {
        if (pattern.test(line)) {
          results.push({
            type: 'security',
            category: 'security',
            severity: 'error',
            line: index + 1,
            message,
            suggestion: 'Review for security implications and use safer alternatives'
          });
        }
      }
    });
    return results;
  }
}

class TodoCommentRule {
  analyze(code, lines) {
    const results = [];
    lines.forEach((line, index) => {
      if (/\/\/.*TODO|\/\*.*TODO|\#.*TODO/.test(line)) {
        results.push({
          type: 'maintenance',
          severity: 'info',
          line: index + 1,
          message: 'TODO comment found',
          suggestion: 'Consider addressing TODO items before code review completion'
        });
      }
    });
    return results;
  }
}

class EmptyFunctionRule {
  analyze(code, lines) {
    const results = [];
    const functionRegex = /function\s+\w+\s*\([^)]*\)\s*\{/;
    
    for (let i = 0; i < lines.length - 1; i++) {
      if (functionRegex.test(lines[i]) && lines[i + 1].trim() === '}') {
        results.push({
          type: 'completeness',
          severity: 'warning',
          line: i + 1,
          message: 'Empty function detected',
          suggestion: 'Implement function body or add TODO comment explaining intended functionality'
        });
      }
    }
    return results;
  }
}

class MagicNumberRule {
  analyze(code, lines) {
    const results = [];
    lines.forEach((line, index) => {
      // Look for numbers that aren't 0, 1, or in obvious contexts
      const magicNumbers = line.match(/\b(?!0\b|1\b)\d{2,}\b/g);
      if (magicNumbers && !line.includes('//') && !line.includes('const')) {
        results.push({
          type: 'maintainability',
          severity: 'info',
          line: index + 1,
          message: `Potential magic number(s) found: ${magicNumbers.join(', ')}`,
          suggestion: 'Consider extracting numbers into named constants'
        });
      }
    });
    return results;
  }
}

class MissingErrorHandlingRule {
  analyze(code, lines) {
    const results = [];
    let hasTryCatch = false;
    let hasAsyncFunction = false;
    
    lines.forEach((line, index) => {
      if (line.includes('try') || line.includes('catch')) {
        hasTryCatch = true;
      }
      if (line.includes('async') || line.includes('await') || line.includes('.then(')) {
        hasAsyncFunction = true;
      }
    });
    
    if (hasAsyncFunction && !hasTryCatch) {
      results.push({
        type: 'error-handling',
        severity: 'warning',
        line: 1,
        message: 'Async operations detected without error handling',
        suggestion: 'Add try-catch blocks or .catch() handlers for async operations'
      });
    }
    
    return results;
  }
}

class UnusedVariableRule {
  analyze(code, lines) {
    const results = [];
    const variables = new Set();
    const usedVariables = new Set();
    
    // Simple variable detection (can be enhanced)
    lines.forEach((line, index) => {
      const varDeclarations = line.match(/(?:let|const|var)\s+(\w+)/g);
      if (varDeclarations) {
        varDeclarations.forEach(decl => {
          const varName = decl.split(/\s+/)[1];
          variables.add({ name: varName, line: index + 1 });
        });
      }
      
      // Check for variable usage (simplified)
      for (const variable of variables) {
        if (line.includes(variable.name) && !line.includes(`${variable.name} =`)) {
          usedVariables.add(variable.name);
        }
      }
    });
    
    for (const variable of variables) {
      if (!usedVariables.has(variable.name)) {
        results.push({
          type: 'unused-code',
          severity: 'warning',
          line: variable.line,
          message: `Potentially unused variable: ${variable.name}`,
          suggestion: 'Remove unused variables to improve code clarity'
        });
      }
    }
    
    return results;
  }
}

// TypeScript specific rules
class MissingTypeRule {
  analyze(code, lines) {
    const results = [];
    lines.forEach((line, index) => {
      if (/function\s+\w+\([^)]*\)(?!\s*:)/.test(line)) {
        results.push({
          type: 'typing',
          severity: 'warning',
          line: index + 1,
          message: 'Function missing return type annotation',
          suggestion: 'Add explicit return type for better type safety'
        });
      }
    });
    return results;
  }
}

class AnyTypeRule {
  analyze(code, lines) {
    const results = [];
    lines.forEach((line, index) => {
      if (line.includes(': any') || line.includes('<any>')) {
        results.push({
          type: 'typing',
          severity: 'warning',
          line: index + 1,
          message: 'Usage of "any" type detected',
          suggestion: 'Use specific types instead of "any" for better type safety'
        });
      }
    });
    return results;
  }
}

class UnusedImportRule {
  analyze(code, lines) {
    const results = [];
    const imports = new Set();
    const usages = new Set();
    
    lines.forEach((line, index) => {
      const importMatch = line.match(/import\s+(?:\{([^}]+)\}|\*\s+as\s+(\w+)|(\w+))/);
      if (importMatch) {
        if (importMatch[1]) { // Named imports
          importMatch[1].split(',').forEach(imp => {
            imports.add({ name: imp.trim(), line: index + 1 });
          });
        } else if (importMatch[2] || importMatch[3]) { // Default or namespace imports
          imports.add({ name: importMatch[2] || importMatch[3], line: index + 1 });
        }
      }
      
      // Check usage (simplified)
      for (const imp of imports) {
        if (line.includes(imp.name) && !line.startsWith('import')) {
          usages.add(imp.name);
        }
      }
    });
    
    for (const imp of imports) {
      if (!usages.has(imp.name)) {
        results.push({
          type: 'unused-import',
          severity: 'info',
          line: imp.line,
          message: `Potentially unused import: ${imp.name}`,
          suggestion: 'Remove unused imports to reduce bundle size'
        });
      }
    }
    
    return results;
  }
}

// Python specific rules
class PythonNamingRule {
  analyze(code, lines) {
    const results = [];
    lines.forEach((line, index) => {
      const functionMatch = line.match(/def\s+([A-Z]\w*)/);
      if (functionMatch) {
        results.push({
          type: 'naming',
          severity: 'warning',
          line: index + 1,
          message: `Function name should be snake_case: ${functionMatch[1]}`,
          suggestion: 'Use snake_case for Python function names'
        });
      }
    });
    return results;
  }
}

class ImportOrderRule {
  analyze(code, lines) {
    const results = [];
    let lastImportType = 0; // 0: stdlib, 1: third-party, 2: local
    
    lines.forEach((line, index) => {
      if (line.startsWith('import ') || line.startsWith('from ')) {
        const isStdlib = /^(?:import|from)\s+(?:os|sys|json|re|datetime)/.test(line);
        const isLocal = line.includes('from .') || line.includes('from ..') ;
        
        let currentType = isStdlib ? 0 : (isLocal ? 2 : 1);
        
        if (currentType < lastImportType) {
          results.push({
            type: 'import-order',
            severity: 'info',
            line: index + 1,
            message: 'Imports not in recommended order',
            suggestion: 'Order imports: stdlib, third-party, local'
          });
        }
        
        lastImportType = currentType;
      }
    });
    
    return results;
  }
}

class DocstringRule {
  analyze(code, lines) {
    const results = [];
    
    for (let i = 0; i < lines.length; i++) {
      if (/def\s+\w+/.test(lines[i])) {
        // Check if next non-empty line is a docstring
        let nextLine = i + 1;
        while (nextLine < lines.length && !lines[nextLine].trim()) {
          nextLine++;
        }
        
        if (nextLine >= lines.length || !lines[nextLine].trim().startsWith('"""')) {
          results.push({
            type: 'documentation',
            severity: 'info',
            line: i + 1,
            message: 'Function missing docstring',
            suggestion: 'Add docstring to document function purpose and parameters'
          });
        }
      }
    }
    
    return results;
  }
}

module.exports = CodeAnalyzer;