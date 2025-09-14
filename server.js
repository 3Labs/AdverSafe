/**
 * Smart Code Review Assistant - Main Server
 * AI-powered code review tool built with Kiro
 */

const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
require('dotenv').config();

const CodeAnalyzer = require('./src/analyzer/CodeAnalyzer');
const ReviewGenerator = require('./src/review/ReviewGenerator');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.js', '.ts', '.py', '.jsx', '.tsx', '.json'];
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, allowedTypes.includes(ext));
  }
});

// Initialize services
const analyzer = new CodeAnalyzer();
const reviewGenerator = new ReviewGenerator();

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

/**
 * Analyze code from text input
 */
app.post('/api/analyze/text', async (req, res) => {
  try {
    const { code, language, filename } = req.body;
    
    if (!code || !language) {
      return res.status(400).json({ 
        error: 'Code content and language are required' 
      });
    }

    const analysis = await analyzer.analyzeCode(code, language, filename);
    const review = await reviewGenerator.generateReview(analysis);
    
    res.json({
      success: true,
      analysis,
      review,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze code',
      details: error.message 
    });
  }
});

/**
 * Analyze uploaded files
 */
app.post('/api/analyze/file', upload.single('codeFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const language = getLanguageFromExtension(path.extname(originalName));
    
    const code = await fs.readFile(filePath, 'utf8');
    
    const analysis = await analyzer.analyzeCode(code, language, originalName);
    const review = await reviewGenerator.generateReview(analysis);
    
    // Clean up uploaded file
    await fs.unlink(filePath);
    
    res.json({
      success: true,
      filename: originalName,
      analysis,
      review,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('File analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze file',
      details: error.message 
    });
  }
});

/**
 * Generate review checklist
 */
app.post('/api/checklist', async (req, res) => {
  try {
    const { codeType, complexity, teamStandards } = req.body;
    
    const checklist = await reviewGenerator.generateChecklist({
      codeType,
      complexity,
      teamStandards
    });
    
    res.json({
      success: true,
      checklist,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Checklist generation error:', error);
    res.status(500).json({ 
      error: 'Failed to generate checklist',
      details: error.message 
    });
  }
});

/**
 * Get supported languages
 */
app.get('/api/languages', (req, res) => {
  res.json({
    supported: ['javascript', 'typescript', 'python', 'jsx', 'tsx'],
    extensions: ['.js', '.ts', '.py', '.jsx', '.tsx', '.json']
  });
});

/**
 * Serve the main application
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/**
 * Helper function to determine language from file extension
 */
function getLanguageFromExtension(ext) {
  const languageMap = {
    '.js': 'javascript',
    '.jsx': 'jsx',
    '.ts': 'typescript',
    '.tsx': 'tsx',
    '.py': 'python',
    '.json': 'json'
  };
  return languageMap[ext.toLowerCase()] || 'text';
}

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Smart Code Review Assistant running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});

module.exports = app;