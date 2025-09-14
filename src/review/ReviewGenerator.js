/**
 * ReviewGenerator - Generates comprehensive code reviews and checklists
 * Creates structured review content based on analysis results
 */

class ReviewGenerator {
  constructor() {
    this.checklistTemplates = this.initializeChecklistTemplates();
  }

  /**
   * Generate a comprehensive review based on analysis results
   * @param {Object} analysis - Code analysis results
   * @returns {Object} Structured review
   */
  async generateReview(analysis) {
    try {
      const review = {
        summary: this.generateSummary(analysis),
        priorities: this.prioritizeIssues(analysis),
        recommendations: this.generateRecommendations(analysis),
        checklist: this.generateContextualChecklist(analysis),
        metrics: this.generateMetricsInsights(analysis),
        timestamp: new Date().toISOString()
      };

      return review;
    } catch (error) {
      throw new Error(`Review generation failed: ${error.message}`);
    }
  }

  /**
   * Generate review summary
   */
  generateSummary(analysis) {
    const { score, metrics, issues, security, performance, suggestions } = analysis;
    const totalIssues = issues.length + security.length + performance.length;
    
    let status = 'excellent';
    if (score < 60) status = 'needs-work';
    else if (score < 80) status = 'good';
    else if (score < 95) status = 'very-good';

    return {
      score,
      status,
      totalIssues,
      criticalIssues: security.length + issues.filter(i => i.severity === 'error').length,
      codeLines: metrics.codeLines,
      complexity: metrics.complexity,
      overview: this.generateOverviewText(analysis, status)
    };
  }

  /**
   * Generate overview text based on analysis
   */
  generateOverviewText(analysis, status) {
    const { filename, metrics, issues, security, performance } = analysis;
    const criticalCount = security.length + issues.filter(i => i.severity === 'error').length;
    
    let overview = `Analysis of ${filename} (${metrics.codeLines} lines of code). `;
    
    switch (status) {
      case 'excellent':
        overview += 'Code quality is excellent with minimal issues detected.';
        break;
      case 'very-good':
        overview += 'Code quality is very good with only minor improvements needed.';
        break;
      case 'good':
        overview += 'Code quality is good but several areas could be improved.';
        break;
      case 'needs-work':
        overview += 'Code needs significant improvements before it\'s ready for production.';
        break;
    }

    if (criticalCount > 0) {
      overview += ` ${criticalCount} critical issue(s) require immediate attention.`;
    }

    if (performance.length > 0) {
      overview += ` ${performance.length} performance optimization(s) identified.`;
    }

    return overview;
  }

  /**
   * Prioritize issues by severity and type
   */
  prioritizeIssues(analysis) {
    const allIssues = [
      ...analysis.security.map(i => ({ ...i, priority: 1 })),
      ...analysis.issues.filter(i => i.severity === 'error').map(i => ({ ...i, priority: 2 })),
      ...analysis.performance.map(i => ({ ...i, priority: 3 })),
      ...analysis.issues.filter(i => i.severity === 'warning').map(i => ({ ...i, priority: 4 })),
      ...analysis.suggestions.map(i => ({ ...i, priority: 5 })),
      ...analysis.issues.filter(i => i.severity === 'info').map(i => ({ ...i, priority: 6 }))
    ];

    return {
      critical: allIssues.filter(i => i.priority <= 2),
      important: allIssues.filter(i => i.priority === 3 || i.priority === 4),
      minor: allIssues.filter(i => i.priority >= 5)
    };
  }

  /**
   * Generate actionable recommendations
   */
  generateRecommendations(analysis) {
    const recommendations = [];
    const { metrics, issues, security, performance } = analysis;

    // Security recommendations
    if (security.length > 0) {
      recommendations.push({
        category: 'Security',
        priority: 'critical',
        title: 'Address Security Vulnerabilities',
        description: `${security.length} security issue(s) detected that could pose risks.`,
        actions: security.map(s => s.suggestion).slice(0, 3)
      });
    }

    // Performance recommendations
    if (performance.length > 0) {
      recommendations.push({
        category: 'Performance',
        priority: 'high',
        title: 'Optimize Performance',
        description: `${performance.length} performance improvement(s) identified.`,
        actions: performance.map(p => p.suggestion).slice(0, 3)
      });
    }

    // Code quality recommendations
    const qualityIssues = issues.filter(i => i.severity === 'error' || i.severity === 'warning');
    if (qualityIssues.length > 0) {
      recommendations.push({
        category: 'Code Quality',
        priority: 'medium',
        title: 'Improve Code Quality',
        description: `${qualityIssues.length} code quality issue(s) should be addressed.`,
        actions: [
          'Review and fix syntax or logic errors',
          'Follow consistent coding standards',
          'Add proper error handling where needed'
        ]
      });
    }

    // Complexity recommendations
    if (metrics.complexity > metrics.codeLines * 0.3) {
      recommendations.push({
        category: 'Maintainability',
        priority: 'medium',
        title: 'Reduce Code Complexity',
        description: `High cyclomatic complexity (${metrics.complexity}) may impact maintainability.`,
        actions: [
          'Break down complex functions into smaller ones',
          'Reduce nested conditional statements',
          'Consider using design patterns to simplify logic'
        ]
      });
    }

    // Documentation recommendations
    if (metrics.commentLines / metrics.codeLines < 0.1) {
      recommendations.push({
        category: 'Documentation',
        priority: 'low',
        title: 'Improve Documentation',
        description: 'Code could benefit from better documentation and comments.',
        actions: [
          'Add JSDoc comments to functions and classes',
          'Document complex business logic',
          'Include usage examples for public APIs'
        ]
      });
    }

    return recommendations;
  }

  /**
   * Generate contextual checklist based on code analysis
   */
  generateContextualChecklist(analysis) {
    const { language, metrics } = analysis;
    const baseChecklist = this.checklistTemplates.general;
    const languageChecklist = this.checklistTemplates[language] || [];
    
    let checklist = [...baseChecklist, ...languageChecklist];

    // Add contextual items based on analysis
    if (metrics.functions > 5) {
      checklist.push({
        id: 'function-documentation',
        category: 'Documentation',
        item: 'All functions have proper documentation',
        description: 'Verify that functions are well-documented with parameters and return values'
      });
    }

    if (metrics.complexity > 20) {
      checklist.push({
        id: 'complexity-review',
        category: 'Maintainability',
        item: 'Complex functions are justified and well-structured',
        description: 'Review high-complexity functions for potential refactoring opportunities'
      });
    }

    if (analysis.security.length > 0) {
      checklist.push({
        id: 'security-review',
        category: 'Security',
        item: 'All security issues have been addressed',
        description: 'Verify that identified security vulnerabilities are properly fixed'
      });
    }

    return checklist.map(item => ({ ...item, completed: false }));
  }

  /**
   * Generate custom checklist based on parameters
   */
  async generateChecklist(options) {
    const { codeType, complexity, teamStandards } = options;
    
    let checklist = [...this.checklistTemplates.general];
    
    // Add type-specific items
    if (this.checklistTemplates[codeType]) {
      checklist = [...checklist, ...this.checklistTemplates[codeType]];
    }

    // Add complexity-based items
    if (complexity === 'high') {
      checklist.push(
        {
          id: 'architecture-review',
          category: 'Architecture',
          item: 'Architecture and design patterns are appropriate',
          description: 'Review overall structure and design decisions for complex code'
        },
        {
          id: 'performance-testing',
          category: 'Performance',
          item: 'Performance implications have been considered',
          description: 'Verify that complex logic doesn\'t introduce performance bottlenecks'
        }
      );
    }

    // Add team-specific standards
    if (teamStandards && teamStandards.length > 0) {
      const customItems = teamStandards.map((standard, index) => ({
        id: `team-standard-${index}`,
        category: 'Team Standards',
        item: standard,
        description: 'Verify compliance with team-specific coding standards'
      }));
      checklist = [...checklist, ...customItems];
    }

    return checklist.map(item => ({ ...item, completed: false }));
  }

  /**
   * Generate insights from code metrics
   */
  generateMetricsInsights(analysis) {
    const { metrics } = analysis;
    const insights = [];

    // Code size insights
    if (metrics.codeLines > 500) {
      insights.push({
        type: 'size',
        level: 'warning',
        message: 'Large file detected',
        detail: `File has ${metrics.codeLines} lines of code. Consider breaking into smaller modules.`
      });
    }

    // Complexity insights
    const complexityRatio = metrics.complexity / metrics.codeLines;
    if (complexityRatio > 0.3) {
      insights.push({
        type: 'complexity',
        level: 'warning',
        message: 'High complexity detected',
        detail: `Complexity ratio of ${complexityRatio.toFixed(2)} suggests the code may be difficult to maintain.`
      });
    }

    // Documentation insights
    const commentRatio = metrics.commentLines / metrics.codeLines;
    if (commentRatio < 0.1) {
      insights.push({
        type: 'documentation',
        level: 'info',
        message: 'Low documentation coverage',
        detail: `Only ${(commentRatio * 100).toFixed(1)}% of lines are comments. Consider adding more documentation.`
      });
    } else if (commentRatio > 0.3) {
      insights.push({
        type: 'documentation',
        level: 'info',
        message: 'High documentation coverage',
        detail: `${(commentRatio * 100).toFixed(1)}% of lines are comments. Good documentation practices!`
      });
    }

    // Function density insights
    if (metrics.functions > 0) {
      const linesPerFunction = metrics.codeLines / metrics.functions;
      if (linesPerFunction > 50) {
        insights.push({
          type: 'structure',
          level: 'info',
          message: 'Large functions detected',
          detail: `Average function size is ${linesPerFunction.toFixed(1)} lines. Consider breaking down large functions.`
        });
      }
    }

    return insights;
  }

  /**
   * Initialize checklist templates for different contexts
   */
  initializeChecklistTemplates() {
    return {
      general: [
        {
          id: 'code-compiles',
          category: 'Basic',
          item: 'Code compiles/runs without errors',
          description: 'Verify that the code executes successfully without syntax or runtime errors'
        },
        {
          id: 'naming-conventions',
          category: 'Style',
          item: 'Naming conventions are followed consistently',
          description: 'Check that variables, functions, and classes follow established naming patterns'
        },
        {
          id: 'error-handling',
          category: 'Reliability',
          item: 'Proper error handling is implemented',
          description: 'Verify that errors are caught and handled appropriately'
        },
        {
          id: 'code-readability',
          category: 'Maintainability',
          item: 'Code is readable and well-structured',
          description: 'Ensure code is easy to understand and follow logical organization'
        },
        {
          id: 'no-hardcoded-values',
          category: 'Maintainability',
          item: 'No hardcoded values or magic numbers',
          description: 'Check that configuration values are properly externalized'
        }
      ],
      javascript: [
        {
          id: 'modern-syntax',
          category: 'Modern JS',
          item: 'Uses modern JavaScript features appropriately',
          description: 'Verify use of ES6+ features like const/let, arrow functions, destructuring'
        },
        {
          id: 'async-handling',
          category: 'Async',
          item: 'Asynchronous operations are handled properly',
          description: 'Check for proper use of async/await or Promises with error handling'
        },
        {
          id: 'no-console-logs',
          category: 'Cleanup',
          item: 'No console.log statements in production code',
          description: 'Ensure debugging statements are removed or replaced with proper logging'
        }
      ],
      typescript: [
        {
          id: 'type-safety',
          category: 'Types',
          item: 'Proper TypeScript types are used',
          description: 'Verify that types are explicit and avoid using "any" type'
        },
        {
          id: 'interface-usage',
          category: 'Types',
          item: 'Interfaces are used for object structures',
          description: 'Check that complex objects have proper interface definitions'
        }
      ],
      python: [
        {
          id: 'pep8-compliance',
          category: 'Style',
          item: 'Code follows PEP 8 style guidelines',
          description: 'Verify adherence to Python style conventions'
        },
        {
          id: 'docstrings',
          category: 'Documentation',
          item: 'Functions and classes have proper docstrings',
          description: 'Check that public functions and classes are documented'
        }
      ],
      frontend: [
        {
          id: 'accessibility',
          category: 'Accessibility',
          item: 'UI components are accessible',
          description: 'Verify proper ARIA labels, keyboard navigation, and semantic HTML'
        },
        {
          id: 'responsive-design',
          category: 'UI/UX',
          item: 'Design is responsive across devices',
          description: 'Check that UI works well on different screen sizes'
        }
      ],
      backend: [
        {
          id: 'input-validation',
          category: 'Security',
          item: 'All inputs are properly validated',
          description: 'Verify that user inputs are sanitized and validated'
        },
        {
          id: 'api-design',
          category: 'API',
          item: 'API endpoints follow RESTful principles',
          description: 'Check that API design is consistent and follows best practices'
        }
      ]
    };
  }
}

module.exports = ReviewGenerator;