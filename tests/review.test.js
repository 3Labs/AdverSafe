/**
 * Tests for ReviewGenerator
 */

const ReviewGenerator = require('../src/review/ReviewGenerator');

describe('ReviewGenerator', () => {
  let generator;

  beforeEach(() => {
    generator = new ReviewGenerator();
  });

  describe('generateReview', () => {
    test('should generate comprehensive review', async () => {
      const mockAnalysis = {
        filename: 'test.js',
        language: 'javascript',
        score: 85,
        metrics: {
          totalLines: 50,
          codeLines: 40,
          commentLines: 5,
          complexity: 8,
          functions: 3,
          classes: 1
        },
        issues: [
          {
            type: 'style',
            severity: 'warning',
            line: 10,
            message: 'Line too long',
            suggestion: 'Break line for readability'
          }
        ],
        security: [],
        performance: [],
        suggestions: []
      };

      const review = await generator.generateReview(mockAnalysis);

      expect(review).toHaveProperty('summary');
      expect(review).toHaveProperty('priorities');
      expect(review).toHaveProperty('recommendations');
      expect(review).toHaveProperty('checklist');
      expect(review).toHaveProperty('metrics');
      expect(review.summary.score).toBe(85);
    });
  });

  describe('generateChecklist', () => {
    test('should generate basic checklist', async () => {
      const options = {
        codeType: 'javascript',
        complexity: 'medium',
        teamStandards: ['Use TypeScript', 'Add unit tests']
      };

      const checklist = await generator.generateChecklist(options);

      expect(Array.isArray(checklist)).toBe(true);
      expect(checklist.length).toBeGreaterThan(0);
      expect(checklist[0]).toHaveProperty('id');
      expect(checklist[0]).toHaveProperty('category');
      expect(checklist[0]).toHaveProperty('item');
      expect(checklist[0]).toHaveProperty('completed', false);
    });

    test('should include team standards in checklist', async () => {
      const options = {
        codeType: 'general',
        complexity: 'low',
        teamStandards: ['Custom team rule']
      };

      const checklist = await generator.generateChecklist(options);
      const teamItems = checklist.filter(item => 
        item.category === 'Team Standards'
      );

      expect(teamItems.length).toBeGreaterThan(0);
    });
  });

  describe('prioritizeIssues', () => {
    test('should prioritize security issues first', () => {
      const mockAnalysis = {
        issues: [
          { severity: 'warning', message: 'Style issue' }
        ],
        security: [
          { severity: 'error', message: 'Security vulnerability' }
        ],
        performance: [],
        suggestions: []
      };

      const priorities = generator.prioritizeIssues(mockAnalysis);

      expect(priorities.critical.length).toBe(1);
      expect(priorities.critical[0].message).toContain('Security');
    });
  });
});