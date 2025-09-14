/**
 * Smart Code Review Assistant - Frontend Application
 * Handles user interactions and API communication
 */

class CodeReviewApp {
  constructor() {
    this.currentAnalysis = null;
    this.currentReview = null;
    this.init();
  }

  /**
   * Initialize the application
   */
  init() {
    this.setupEventListeners();
    this.setupFileUpload();
    this.setupTabs();
    this.checkApiHealth();
  }

  /**
   * Setup event listeners for UI interactions
   */
  setupEventListeners() {
    // Analyze buttons
    document.getElementById('analyze-text-btn').addEventListener('click', () => {
      this.analyzeTextInput();
    });

    document.getElementById('analyze-file-btn').addEventListener('click', () => {
      this.analyzeFileInput();
    });

    document.getElementById('generate-checklist-btn').addEventListener('click', () => {
      this.generateChecklist();
    });

    // Results actions
    document.getElementById('export-btn').addEventListener('click', () => {
      this.exportResults();
    });

    document.getElementById('clear-results-btn').addEventListener('click', () => {
      this.clearResults();
    });

    // File removal
    document.getElementById('remove-file-btn').addEventListener('click', () => {
      this.removeSelectedFile();
    });

    // Results tabs
    document.querySelectorAll('.results-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        this.switchResultsTab(e.target.dataset.tab);
      });
    });

    // Issues filter
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.filterIssues(e.target.dataset.filter);
      });
    });
  }

  /**
   * Setup file upload functionality
   */
  setupFileUpload() {
    const fileInput = document.getElementById('file-input');
    const uploadArea = document.getElementById('file-upload-area');
    const selectBtn = uploadArea.querySelector('.select-file-btn');

    // Click to select file
    selectBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });

    uploadArea.addEventListener('click', () => {
      fileInput.click();
    });

    // File selection
    fileInput.addEventListener('change', (e) => {
      this.handleFileSelection(e.target.files[0]);
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      this.handleFileSelection(file);
    });
  }

  /**
   * Setup tab switching functionality
   */
  setupTabs() {
    // Input tabs
    document.querySelectorAll('.tab-button').forEach(button => {
      button.addEventListener('click', (e) => {
        const tabName = e.target.dataset.tab;
        this.switchInputTab(tabName);
      });
    });
  }

  /**
   * Check API health on startup
   */
  async checkApiHealth() {
    try {
      const response = await fetch('/api/health');
      const data = await response.json();
      console.log('API Health:', data);
    } catch (error) {
      console.error('API health check failed:', error);
      this.showError('Unable to connect to analysis service');
    }
  }

  /**
   * Switch input tabs
   */
  switchInputTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-button').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
      content.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
  }

  /**
   * Switch results tabs
   */
  switchResultsTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.results-tab').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.results-tab-content').forEach(content => {
      content.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
  }

  /**
   * Handle file selection
   */
  handleFileSelection(file) {
    if (!file) return;

    const allowedTypes = ['.js', '.ts', '.py', '.jsx', '.tsx', '.json'];
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();

    if (!allowedTypes.includes(fileExt)) {
      this.showError('Unsupported file type. Please select a JavaScript, TypeScript, or Python file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      this.showError('File size exceeds 10MB limit.');
      return;
    }

    // Update UI
    document.getElementById('file-name').textContent = file.name;
    document.getElementById('file-info').style.display = 'flex';
    document.getElementById('analyze-file-btn').disabled = false;

    // Store file reference
    this.selectedFile = file;
  }

  /**
   * Remove selected file
   */
  removeSelectedFile() {
    document.getElementById('file-input').value = '';
    document.getElementById('file-info').style.display = 'none';
    document.getElementById('analyze-file-btn').disabled = true;
    this.selectedFile = null;
  }

  /**
   * Analyze text input
   */
  async analyzeTextInput() {
    const code = document.getElementById('code-input').value.trim();
    const language = document.getElementById('language-select').value;
    const filename = document.getElementById('filename-input').value.trim() || 'untitled';

    if (!code) {
      this.showError('Please enter code to analyze');
      return;
    }

    this.setLoading('analyze-text-btn', true);

    try {
      const response = await fetch('/api/analyze/text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, language, filename })
      });

      const data = await response.json();

      if (data.success) {
        this.displayResults(data.analysis, data.review);
      } else {
        this.showError(data.error || 'Analysis failed');
      }
    } catch (error) {
      console.error('Analysis error:', error);
      this.showError('Failed to analyze code. Please try again.');
    } finally {
      this.setLoading('analyze-text-btn', false);
    }
  }

  /**
   * Analyze file input
   */
  async analyzeFileInput() {
    if (!this.selectedFile) {
      this.showError('Please select a file to analyze');
      return;
    }

    this.setLoading('analyze-file-btn', true);

    try {
      const formData = new FormData();
      formData.append('codeFile', this.selectedFile);

      const response = await fetch('/api/analyze/file', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        this.displayResults(data.analysis, data.review);
      } else {
        this.showError(data.error || 'File analysis failed');
      }
    } catch (error) {
      console.error('File analysis error:', error);
      this.showError('Failed to analyze file. Please try again.');
    } finally {
      this.setLoading('analyze-file-btn', false);
    }
  }

  /**
   * Generate custom checklist
   */
  async generateChecklist() {
    const codeType = document.getElementById('code-type-select').value;
    const complexity = document.getElementById('complexity-select').value;
    const teamStandardsText = document.getElementById('team-standards').value.trim();
    
    const teamStandards = teamStandardsText 
      ? teamStandardsText.split('\n').filter(s => s.trim())
      : [];

    this.setLoading('generate-checklist-btn', true);

    try {
      const response = await fetch('/api/checklist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ codeType, complexity, teamStandards })
      });

      const data = await response.json();

      if (data.success) {
        this.displayChecklist(data.checklist);
        this.switchResultsTab('checklist-results');
        document.getElementById('results-section').style.display = 'block';
      } else {
        this.showError(data.error || 'Checklist generation failed');
      }
    } catch (error) {
      console.error('Checklist generation error:', error);
      this.showError('Failed to generate checklist. Please try again.');
    } finally {
      this.setLoading('generate-checklist-btn', false);
    }
  }

  /**
   * Display analysis results
   */
  displayResults(analysis, review) {
    this.currentAnalysis = analysis;
    this.currentReview = review;

    // Show results section
    document.getElementById('results-section').style.display = 'block';

    // Update score card
    this.updateScoreCard(review.summary);

    // Update overview
    this.updateOverview(review);

    // Update issues
    this.updateIssues(analysis);

    // Update recommendations
    this.updateRecommendations(review.recommendations);

    // Update checklist
    this.displayChecklist(review.checklist);

    // Update metrics
    this.updateMetrics(analysis.metrics, review.metrics);

    // Switch to overview tab
    this.switchResultsTab('overview');

    // Scroll to results
    document.getElementById('results-section').scrollIntoView({ 
      behavior: 'smooth' 
    });
  }

  /**
   * Update score card display
   */
  updateScoreCard(summary) {
    document.getElementById('score-number').textContent = summary.score;
    document.getElementById('score-status').textContent = summary.status.replace('-', ' ');
    document.getElementById('score-status').className = `status ${summary.status}`;
    document.getElementById('total-issues').textContent = summary.totalIssues;
    document.getElementById('code-lines').textContent = summary.codeLines;
  }

  /**
   * Update overview section
   */
  updateOverview(review) {
    document.getElementById('overview-text').textContent = review.summary.overview;

    // Update priority sections
    this.updatePrioritySection('critical-issues', review.priorities.critical);
    this.updatePrioritySection('important-issues', review.priorities.important);
    this.updatePrioritySection('minor-issues', review.priorities.minor);

    // Hide empty sections
    this.toggleSection('critical-section', review.priorities.critical.length > 0);
    this.toggleSection('important-section', review.priorities.important.length > 0);
    this.toggleSection('minor-section', review.priorities.minor.length > 0);
  }

  /**
   * Update priority section with issues
   */
  updatePrioritySection(containerId, issues) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    if (issues.length === 0) {
      container.innerHTML = '<p class="text-muted">No issues in this category</p>';
      return;
    }

    issues.forEach(issue => {
      const issueElement = this.createIssueElement(issue);
      container.appendChild(issueElement);
    });
  }

  /**
   * Create issue element
   */
  createIssueElement(issue) {
    const div = document.createElement('div');
    div.className = 'issue-card';
    
    div.innerHTML = `
      <div class="issue-header">
        <div>
          <div class="issue-title">${issue.message}</div>
          ${issue.line ? `<div class="issue-line">Line ${issue.line}</div>` : ''}
        </div>
        <span class="severity-badge severity-${issue.severity}">${issue.severity}</span>
      </div>
      ${issue.suggestion ? `<div class="issue-suggestion">${issue.suggestion}</div>` : ''}
    `;

    return div;
  }

  /**
   * Update issues section
   */
  updateIssues(analysis) {
    const allIssues = [
      ...analysis.issues,
      ...analysis.security,
      ...analysis.performance,
      ...analysis.suggestions
    ];

    const container = document.getElementById('all-issues');
    container.innerHTML = '';

    if (allIssues.length === 0) {
      container.innerHTML = '<p class="text-center text-muted">No issues found! 🎉</p>';
      return;
    }

    allIssues.forEach(issue => {
      const issueElement = this.createIssueElement(issue);
      issueElement.dataset.category = issue.category || issue.type || 'general';
      container.appendChild(issueElement);
    });
  }

  /**
   * Filter issues by category
   */
  filterIssues(filter) {
    // Update filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');

    // Filter issue cards
    document.querySelectorAll('#all-issues .issue-card').forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  }

  /**
   * Update recommendations section
   */
  updateRecommendations(recommendations) {
    const container = document.getElementById('recommendations-container');
    container.innerHTML = '';

    if (recommendations.length === 0) {
      container.innerHTML = '<p class="text-center text-muted">No specific recommendations at this time.</p>';
      return;
    }

    recommendations.forEach(rec => {
      const recElement = this.createRecommendationElement(rec);
      container.appendChild(recElement);
    });
  }

  /**
   * Create recommendation element
   */
  createRecommendationElement(recommendation) {
    const div = document.createElement('div');
    div.className = 'recommendation-card';
    
    const actionsList = recommendation.actions.map(action => 
      `<li>${action}</li>`
    ).join('');

    div.innerHTML = `
      <div class="recommendation-header">
        <h3 class="recommendation-title">${recommendation.title}</h3>
        <span class="priority-badge priority-${recommendation.priority}">${recommendation.priority}</span>
      </div>
      <p class="recommendation-description">${recommendation.description}</p>
      <ul class="recommendation-actions">
        ${actionsList}
      </ul>
    `;

    return div;
  }

  /**
   * Display checklist
   */
  displayChecklist(checklist) {
    const container = document.getElementById('checklist-container');
    container.innerHTML = '';

    if (checklist.length === 0) {
      container.innerHTML = '<p class="text-center text-muted">No checklist items available.</p>';
      return;
    }

    checklist.forEach((item, index) => {
      const itemElement = this.createChecklistElement(item, index);
      container.appendChild(itemElement);
    });
  }

  /**
   * Create checklist element
   */
  createChecklistElement(item, index) {
    const div = document.createElement('div');
    div.className = 'checklist-item';
    
    div.innerHTML = `
      <input type="checkbox" class="checklist-checkbox" id="checklist-${index}" ${item.completed ? 'checked' : ''}>
      <div class="checklist-content">
        <label for="checklist-${index}" class="checklist-title">${item.item}</label>
        <div class="checklist-category">${item.category}</div>
        <div class="checklist-description">${item.description}</div>
      </div>
    `;

    return div;
  }

  /**
   * Update metrics section
   */
  updateMetrics(analysisMetrics, reviewMetrics) {
    const container = document.getElementById('metrics-container');
    
    // Create metrics grid
    const metricsGrid = document.createElement('div');
    metricsGrid.className = 'metrics-grid';
    
    const metrics = [
      { label: 'Total Lines', value: analysisMetrics.totalLines },
      { label: 'Code Lines', value: analysisMetrics.codeLines },
      { label: 'Comment Lines', value: analysisMetrics.commentLines },
      { label: 'Functions', value: analysisMetrics.functions },
      { label: 'Classes', value: analysisMetrics.classes },
      { label: 'Complexity', value: analysisMetrics.complexity }
    ];

    metrics.forEach(metric => {
      const metricCard = document.createElement('div');
      metricCard.className = 'metric-card';
      metricCard.innerHTML = `
        <div class="metric-value">${metric.value}</div>
        <div class="metric-label">${metric.label}</div>
      `;
      metricsGrid.appendChild(metricCard);
    });

    container.innerHTML = '';
    container.appendChild(metricsGrid);

    // Add insights if available
    if (reviewMetrics && reviewMetrics.length > 0) {
      const insightsSection = document.createElement('div');
      insightsSection.className = 'insights-section';
      insightsSection.innerHTML = '<h3>📊 Insights</h3>';

      reviewMetrics.forEach(insight => {
        const insightElement = document.createElement('div');
        insightElement.className = `insight-item ${insight.level}`;
        insightElement.innerHTML = `
          <div class="insight-icon">${this.getInsightIcon(insight.type)}</div>
          <div class="insight-content">
            <h4>${insight.message}</h4>
            <p>${insight.detail}</p>
          </div>
        `;
        insightsSection.appendChild(insightElement);
      });

      container.appendChild(insightsSection);
    }
  }

  /**
   * Get icon for insight type
   */
  getInsightIcon(type) {
    const icons = {
      size: '📏',
      complexity: '🔄',
      documentation: '📝',
      structure: '🏗️'
    };
    return icons[type] || '💡';
  }

  /**
   * Toggle section visibility
   */
  toggleSection(sectionId, show) {
    const section = document.getElementById(sectionId);
    section.style.display = show ? 'block' : 'none';
  }

  /**
   * Set loading state for buttons
   */
  setLoading(buttonId, loading) {
    const button = document.getElementById(buttonId);
    const btnText = button.querySelector('.btn-text');
    const btnLoader = button.querySelector('.btn-loader');

    if (loading) {
      btnText.style.display = 'none';
      btnLoader.style.display = 'inline-block';
      button.disabled = true;
    } else {
      btnText.style.display = 'inline-block';
      btnLoader.style.display = 'none';
      button.disabled = false;
    }
  }

  /**
   * Export results to JSON
   */
  exportResults() {
    if (!this.currentAnalysis || !this.currentReview) {
      this.showError('No results to export');
      return;
    }

    const exportData = {
      analysis: this.currentAnalysis,
      review: this.currentReview,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code-review-${this.currentAnalysis.filename}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Clear results
   */
  clearResults() {
    document.getElementById('results-section').style.display = 'none';
    this.currentAnalysis = null;
    this.currentReview = null;
  }

  /**
   * Show error message
   */
  showError(message) {
    // Simple error display - could be enhanced with a proper modal/toast
    alert(`Error: ${message}`);
  }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new CodeReviewApp();
});

// Add syntax highlighting support
document.addEventListener('DOMContentLoaded', () => {
  if (typeof hljs !== 'undefined') {
    hljs.highlightAll();
  }
});