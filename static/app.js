class IndexChecker {
    constructor() {
        this.isRunning = false;
        this.eventSource = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateUI();
    }

    bindEvents() {
        // Form submission
        document.getElementById('checkForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.startCheck();
        });

        // Clear log button
        document.getElementById('clearLogBtn').addEventListener('click', () => {
            this.clearLog();
        });

        // Download button
        document.getElementById('downloadBtn').addEventListener('click', () => {
            window.location.href = '/download';
        });

        // Validate delay inputs
        const minDelayInput = document.getElementById('minDelay');
        const maxDelayInput = document.getElementById('maxDelay');
        
        minDelayInput.addEventListener('change', () => {
            const minVal = parseInt(minDelayInput.value);
            const maxVal = parseInt(maxDelayInput.value);
            if (minVal >= maxVal) {
                maxDelayInput.value = minVal + 1;
            }
        });

        maxDelayInput.addEventListener('change', () => {
            const minVal = parseInt(minDelayInput.value);
            const maxVal = parseInt(maxDelayInput.value);
            if (maxVal <= minVal) {
                minDelayInput.value = maxVal - 1;
            }
        });
    }

    async startCheck() {
        if (this.isRunning) {
            this.showAlert('Check is already running!', 'warning');
            return;
        }

        const formData = new FormData(document.getElementById('checkForm'));
        
        try {
            const response = await fetch('/start_check', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok) {
                this.isRunning = true;
                this.updateUI();
                this.startProgressMonitoring();
                this.addLogMessage('Index check started successfully');
            } else {
                this.showAlert(result.error || 'Failed to start check', 'danger');
            }
        } catch (error) {
            console.error('Error starting check:', error);
            this.showAlert('Network error. Please try again.', 'danger');
        }
    }

    startProgressMonitoring() {
        // Start Server-Sent Events for real-time updates
        this.eventSource = new EventSource('/progress_stream');
        
        this.eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                this.updateProgress(data);
            } catch (error) {
                console.error('Error parsing progress data:', error);
            }
        };

        this.eventSource.onerror = (error) => {
            console.warn('EventSource error:', error);
            // Fallback to polling if SSE fails
            this.stopMonitoring();
            this.startPolling();
        };

        // Also start polling as backup
        this.startPolling();
    }

    startPolling() {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
        }
        this.pollingInterval = setInterval(() => {
            this.pollProgress();
        }, 2000);
    }

    async pollProgress() {
        if (!this.isRunning) return;

        try {
            const response = await fetch('/progress');
            const data = await response.json();
            this.updateProgress(data);
        } catch (error) {
            console.error('Error polling progress:', error);
        }
    }

    updateProgress(data) {
        if (!data) return;

        const {
            running,
            progress,
            total,
            current_url,
            results,
            log_messages
        } = data;

        // Update progress bar
        if (total > 0) {
            const percentage = (progress / total) * 100;
            document.getElementById('progressBar').style.width = `${percentage}%`;
            document.getElementById('progressPercent').textContent = `${Math.round(percentage)}%`;
            document.getElementById('progressText').textContent = 
                running ? `Processing ${progress} of ${total}` : `Completed ${progress} of ${total}`;
        }

        // Update counters
        document.getElementById('currentCount').textContent = progress;
        document.getElementById('totalCount').textContent = total;
        document.getElementById('currentUrl').textContent = current_url || '-';

        // Count indexed/not indexed
        const indexedCount = results ? results.filter(r => r.indexed).length : 0;
        const notIndexedCount = results ? results.filter(r => !r.indexed).length : 0;
        
        document.getElementById('indexedCount').textContent = indexedCount;
        document.getElementById('notIndexedCount').textContent = notIndexedCount;

        // Update log messages
        if (log_messages && log_messages.length > 0) {
            this.updateLog(log_messages);
        }

        // Update summary
        this.updateSummary({
            total: total,
            processed: progress,
            indexed: indexedCount,
            notIndexed: notIndexedCount,
            results: results
        });

        // Check if completed
        if (!running && this.isRunning) {
            this.isRunning = false;
            this.stopMonitoring();
            this.updateUI();
            this.addLogMessage('Index check completed!');
            this.showAlert('Index check completed successfully!', 'success');
        }
    }

    stopMonitoring() {
        if (this.eventSource) {
            this.eventSource.close();
            this.eventSource = null;
        }
        
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
    }

    updateUI() {
        const startBtn = document.getElementById('startBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const progressSection = document.getElementById('progressSection');
        const noProgress = document.getElementById('noProgress');

        if (this.isRunning) {
            startBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>🚀 Bulletproof Processing...';
            startBtn.disabled = true;
            downloadBtn.style.display = 'none';
            progressSection.style.display = 'block';
            noProgress.style.display = 'none';
        } else {
            startBtn.innerHTML = '<i class="fas fa-rocket me-1"></i>🚀 Start Unlimited Check';
            startBtn.disabled = false;
            
            // Show download button if there are results
            const currentCount = parseInt(document.getElementById('currentCount').textContent);
            if (currentCount > 0) {
                downloadBtn.style.display = 'inline-block';
                progressSection.style.display = 'block';
                noProgress.style.display = 'none';
            } else {
                downloadBtn.style.display = 'none';
                progressSection.style.display = 'none';
                noProgress.style.display = 'block';
            }
        }
    }

    updateLog(messages) {
        const logContainer = document.getElementById('logContainer');
        logContainer.innerHTML = '';

        // Show recent messages (last 50)
        const recentMessages = messages.slice(-50);
        
        if (recentMessages.length === 0) {
            logContainer.innerHTML = `
                <div class="text-muted text-center py-3">
                    <i class="fas fa-clipboard-list" style="font-size: 1.5rem;"></i>
                    <p class="mt-2 mb-0">Activity log will appear here</p>
                </div>
            `;
            return;
        }

        recentMessages.forEach(message => {
            const logEntry = document.createElement('div');
            logEntry.className = 'log-entry';
            logEntry.textContent = message;
            logContainer.appendChild(logEntry);
        });

        // Auto-scroll to bottom
        logContainer.scrollTop = logContainer.scrollHeight;
    }

    addLogMessage(message) {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = `[${timestamp}] ${message}`;
        
        const logContainer = document.getElementById('logContainer');
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.textContent = logEntry;
        logContainer.appendChild(entry);
        
        // Auto-scroll to bottom
        logContainer.scrollTop = logContainer.scrollHeight;
        
        // Remove old entries (keep last 50)
        const entries = logContainer.querySelectorAll('.log-entry');
        if (entries.length > 50) {
            entries[0].remove();
        }
    }

    clearLog() {
        const logContainer = document.getElementById('logContainer');
        logContainer.innerHTML = `
            <div class="text-muted text-center py-3">
                <i class="fas fa-clipboard-list" style="font-size: 1.5rem;"></i>
                <p class="mt-2 mb-0">Activity log cleared</p>
            </div>
        `;
    }

    updateSummary(data) {
        const summaryContent = document.getElementById('summaryContent');
        
        if (data.total === 0) {
            summaryContent.innerHTML = `
                <div class="text-center text-muted py-3">
                    <i class="fas fa-chart-pie" style="font-size: 2rem;"></i>
                    <p class="mt-2">Summary will appear after processing starts</p>
                </div>
            `;
            return;
        }

        // Calculate confidence distribution
        const confidenceStats = { HIGH: 0, MEDIUM: 0, LOW: 0, ERROR: 0 };
        if (data.results) {
            data.results.forEach(result => {
                confidenceStats[result.confidence] = (confidenceStats[result.confidence] || 0) + 1;
            });
        }

        const completionRate = data.total > 0 ? ((data.processed / data.total) * 100).toFixed(1) : 0;
        const indexingRate = data.processed > 0 ? ((data.indexed / data.processed) * 100).toFixed(1) : 0;

        summaryContent.innerHTML = `
            <div class="row g-2 mb-3">
                <div class="col-6">
                    <div class="summary-stat">
                        <div class="h4 mb-0 text-primary">${completionRate}%</div>
                        <small class="text-muted">Completion</small>
                    </div>
                </div>
                <div class="col-6">
                    <div class="summary-stat">
                        <div class="h4 mb-0 text-success">${indexingRate}%</div>
                        <small class="text-muted">Indexed</small>
                    </div>
                </div>
            </div>
            
            <div class="mb-3">
                <h6 class="mb-2">Confidence Levels</h6>
                <div class="confidence-bars">
                    ${Object.entries(confidenceStats).map(([level, count]) => {
                        const percentage = data.processed > 0 ? (count / data.processed * 100).toFixed(1) : 0;
                        const colorClass = {
                            HIGH: 'success',
                            MEDIUM: 'warning', 
                            LOW: 'info',
                            ERROR: 'danger'
                        }[level];
                        
                        return `
                            <div class="d-flex justify-content-between align-items-center mb-1">
                                <small class="text-${colorClass}">${level}</small>
                                <small>${count} (${percentage}%)</small>
                            </div>
                            <div class="progress mb-2" style="height: 4px;">
                                <div class="progress-bar bg-${colorClass}" style="width: ${percentage}%"></div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    showAlert(message, type = 'info') {
        // Create alert element
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        // Insert at top of container
        const container = document.querySelector('.container');
        container.insertBefore(alertDiv, container.firstChild);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new IndexChecker();
});
