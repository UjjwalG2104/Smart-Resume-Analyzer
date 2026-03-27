// Global variables
let currentUser = null;
let currentAnalysis = null;
let skillsChart = null;

// API Configuration
const API_BASE_URL = 'http://localhost:8081/api';

// DOM Elements
const authSection = document.getElementById('authSection');
const uploadSection = document.getElementById('uploadSection');
const dashboardSection = document.getElementById('dashboardSection');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const loadingSpinner = document.getElementById('loadingSpinner');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    checkAuthStatus();
    addAnimations();
    preventAutoClose();
});

// Prevent automatic window closing
function preventAutoClose() {
    let isUploading = false;
    
    // Enhanced beforeunload event listener
    window.addEventListener('beforeunload', function(e) {
        // Always prevent during upload
        if (isUploading || loadingSpinner.style.display === 'block') {
            e.preventDefault();
            e.returnValue = 'Resume analysis is in progress. Are you sure you want to leave?';
            return e.returnValue;
        }
        
        // Show warning if there's unsaved analysis
        if (currentAnalysis) {
            e.preventDefault();
            e.returnValue = 'You have unsaved analysis results. Are you sure you want to leave?';
            return e.returnValue;
        }
        
        return '';
    });
    
    // Prevent context menu on certain elements
    document.addEventListener('contextmenu', function(e) {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        e.preventDefault();
    });
    
    // Prevent accidental back navigation
    window.addEventListener('popstate', function(e) {
        if (isUploading || loadingSpinner.style.display === 'block') {
            e.preventDefault();
            showNotification('Cannot navigate during analysis', 'warning');
            return false;
        }
    });
    
    // Monitor upload state
    const originalHandleFileUpload = handleFileUpload;
    handleFileUpload = function(file) {
        isUploading = true;
        return originalHandleFileUpload(file).finally(() => {
            isUploading = false;
        });
    };
    
    // Keep session alive with periodic ping
    setInterval(keepSessionAlive, 30000);
    
    // Add page visibility handling
    document.addEventListener('visibilitychange', function() {
        if (document.hidden && isUploading) {
            // Page is hidden during upload - try to prevent suspension
            if ('wakeLock' in navigator) {
                navigator.wakeLock.request('screen');
            }
        }
    });
}

// Keep session alive
function keepSessionAlive() {
    const token = localStorage.getItem('token');
    if (token && currentUser) {
        // Send a simple ping to keep the session active
        fetch(`${API_BASE_URL}/health`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        }).catch(() => {
            // Ignore errors, just trying to keep session alive
        });
    }
}

function setupEventListeners() {
    // Authentication forms
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    
    // File upload
    uploadArea.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    
    // Add input animations
    document.querySelectorAll('.form-control').forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });
        input.addEventListener('blur', () => {
            if (!input.value) {
                input.parentElement.classList.remove('focused');
            }
        });
    });
}

function addAnimations() {
    // Add fade-in animation to elements
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.card, .score-display').forEach(el => {
        observer.observe(el);
    });
}

function checkAuthStatus() {
    autoRestoreSession();
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Signing in...';
    submitBtn.disabled = true;
    
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            email,
            password
        });
        
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        currentUser = user;
        
        showNotification('Login successful! Welcome back!', 'success');
        showUploadSection();
        
    } catch (error) {
        showNotification('Login failed. Please check your credentials.', 'danger');
        shakeForm(loginForm);
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating account...';
    submitBtn.disabled = true;
    
    try {
        const response = await axios.post(`${API_BASE_URL}/auth/register`, {
            name,
            email,
            password
        });
        
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        currentUser = user;
        
        showNotification('Registration successful! Welcome!', 'success');
        showUploadSection();
        
    } catch (error) {
        showNotification('Registration failed. Please try again.', 'danger');
        shakeForm(registerForm);
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function shakeForm(form) {
    form.classList.add('shake');
    setTimeout(() => {
        form.classList.remove('shake');
    }, 500);
}

function showUploadSection() {
    hideAllSections();
    uploadSection.style.display = 'block';
    uploadSection.classList.add('fade-in');
}

function showDashboardSection() {
    hideAllSections();
    dashboardSection.style.display = 'block';
    dashboardSection.classList.add('fade-in');
}

function hideAllSections() {
    authSection.style.display = 'none';
    uploadSection.style.display = 'none';
    dashboardSection.style.display = 'none';
}

function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFileUpload(files[0]);
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        handleFileUpload(file);
    }
}

async function handleFileUpload(file) {
    // Validate file type
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(file.type)) {
        showNotification('Please upload a PDF or DOCX file', 'danger');
        return;
    }
    
    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('File size must be less than 10MB', 'danger');
        return;
    }
    
    // Prevent any navigation or closing during upload
    const originalBeforeUnload = window.onbeforeunload;
    window.onbeforeunload = function(e) {
        e.preventDefault();
        e.returnValue = 'Resume analysis is in progress. Are you sure you want to leave?';
        return e.returnValue;
    };
    
    // Show loading spinner with animation
    uploadArea.style.display = 'none';
    loadingSpinner.style.display = 'block';
    loadingSpinner.classList.add('fade-in');
    
    // Set upload state
    let uploadCompleted = false;
    
    try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('userId', currentUser.id);
        
        const token = localStorage.getItem('token');
        
        // Create AbortController for timeout handling
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout
        
        const response = await axios.post(`${API_BASE_URL}/resume/upload`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`
            },
            signal: controller.signal,
            timeout: 60000
        });
        
        clearTimeout(timeoutId);
        uploadCompleted = true;
        
        currentAnalysis = response.data;
        
        // Store analysis in session storage for recovery
        sessionStorage.setItem('lastAnalysis', JSON.stringify(currentAnalysis));
        sessionStorage.setItem('uploadTime', new Date().toISOString());
        
        showNotification('Resume analyzed successfully! 🎉', 'success');
        
        // Small delay before showing results to ensure everything is loaded
        setTimeout(() => {
            displayResults();
        }, 500);
        
    } catch (error) {
        console.error('Upload error:', error);
        
        if (error.name === 'AbortError') {
            showNotification('Upload timed out. Please try again.', 'danger');
        } else if (error.response) {
            showNotification(`Upload failed: ${error.response.data?.error || 'Server error'}`, 'danger');
        } else {
            showNotification('Failed to analyze resume. Please check your connection and try again.', 'danger');
        }
        
        // Reset upload area with animation
        setTimeout(() => {
            uploadArea.style.display = 'block';
            loadingSpinner.style.display = 'none';
            uploadArea.classList.add('fade-in');
        }, 500);
    } finally {
        // Restore original beforeunload handler
        setTimeout(() => {
            window.onbeforeunload = originalBeforeUnload;
        }, 1000);
        
        // Prevent any immediate navigation
        if (uploadCompleted) {
            // Push new state to prevent back navigation
            window.history.pushState({ analysisComplete: true }, '', window.location.href);
        }
    }
}

function displayResults() {
    if (!currentAnalysis) return;
    
    // Show dashboard
    showDashboardSection();
    
    // Update score display with animation
    updateScoreDisplay(currentAnalysis.score);
    
    // Update predicted role with animation
    updatePredictedRole(currentAnalysis.predictedRole);
    
    // Update skills chart
    updateSkillsChart(currentAnalysis.skillsFound, currentAnalysis.skillsMissing);
    
    // Update skills lists with animations
    updateSkillsList('foundSkills', currentAnalysis.skillsFound, 'skill-found');
    updateSkillsList('missingSkills', currentAnalysis.skillsMissing, 'skill-missing');
    
    // Update suggestions with animation
    updateSuggestions(currentAnalysis.suggestions);
    
    // Update counts
    updateCounts();
}

function updateScoreDisplay(score) {
    const scoreText = document.getElementById('scoreText');
    const scoreCircle = document.getElementById('scoreCircle');
    const scoreDescription = document.getElementById('scoreDescription');
    
    // Animate score counting
    animateValue(scoreText, 0, score, 2000);
    
    // Calculate circle dash offset
    const circumference = 2 * Math.PI * 80;
    const offset = circumference - (score / 100) * circumference;
    
    // Animate circle drawing
    setTimeout(() => {
        scoreCircle.style.transition = 'stroke-dashoffset 2s ease-in-out';
        scoreCircle.style.strokeDashoffset = offset;
    }, 100);
    
    // Update color based on score
    let color, description, icon;
    if (score >= 80) {
        color = '#10b981';
        description = 'Excellent! Your resume is well-optimized';
        icon = '🏆';
    } else if (score >= 60) {
        color = '#f59e0b';
        description = 'Good! Your resume could use some improvements';
        icon = '👍';
    } else {
        color = '#ef4444';
        description = 'Needs improvement to pass ATS systems';
        icon = '💪';
    }
    
    setTimeout(() => {
        scoreCircle.style.stroke = color;
        scoreDescription.textContent = `${icon} ${description}`;
    }, 500);
}

function updatePredictedRole(role) {
    const roleElement = document.getElementById('predictedRole');
    roleElement.textContent = role || 'Not detected';
    
    // Add animation
    roleElement.style.opacity = '0';
    setTimeout(() => {
        roleElement.style.transition = 'opacity 0.5s ease-in';
        roleElement.style.opacity = '1';
    }, 300);
}

function animateValue(element, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = `${Math.round(current)}%`;
    }, 16);
}

function updateSkillsChart(foundSkills, missingSkills) {
    const ctx = document.getElementById('skillsChart').getContext('2d');
    
    if (skillsChart) {
        skillsChart.destroy();
    }
    
    skillsChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Found Skills', 'Missing Skills'],
            datasets: [{
                data: [foundSkills.length, missingSkills.length],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(239, 68, 68, 0.8)'
                ],
                borderColor: [
                    'rgba(16, 185, 129, 1)',
                    'rgba(239, 68, 68, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        font: {
                            size: 14,
                            weight: '600'
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true,
                duration: 1500
            }
        }
    });
}

function updateSkillsList(elementId, skills, className) {
    const container = document.getElementById(elementId);
    container.innerHTML = '';
    
    if (skills.length === 0) {
        container.innerHTML = `
            <div class="text-center text-muted py-4">
                <i class="fas fa-search fa-2x mb-2"></i>
                <p>No skills detected yet</p>
            </div>
        `;
        return;
    }
    
    skills.forEach((skill, index) => {
        setTimeout(() => {
            const badge = document.createElement('span');
            badge.className = `skill-badge ${className}`;
            badge.textContent = skill;
            badge.style.opacity = '0';
            badge.style.transform = 'translateY(20px)';
            container.appendChild(badge);
            
            setTimeout(() => {
                badge.style.transition = 'all 0.3s ease';
                badge.style.opacity = '1';
                badge.style.transform = 'translateY(0)';
            }, 50);
        }, index * 100);
    });
}

function updateSuggestions(suggestions) {
    const container = document.getElementById('suggestions');
    container.innerHTML = '';
    
    if (!suggestions || suggestions.length === 0) {
        container.innerHTML = `
            <div class="text-center text-muted py-4">
                <i class="fas fa-magic fa-2x mb-2"></i>
                <p>No suggestions available yet</p>
            </div>
        `;
        return;
    }
    
    suggestions.forEach((suggestion, index) => {
        setTimeout(() => {
            const card = document.createElement('div');
            card.className = 'suggestion-card';
            card.innerHTML = `
                <div class="d-flex align-items-start">
                    <i class="fas fa-lightbulb text-warning me-3 mt-1"></i>
                    <p class="mb-0">${suggestion}</p>
                </div>
            `;
            card.style.opacity = '0';
            card.style.transform = 'translateX(-20px)';
            container.appendChild(card);
            
            setTimeout(() => {
                card.style.transition = 'all 0.3s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateX(0)';
            }, 50);
        }, index * 150);
    });
}

function updateCounts() {
    const foundCount = document.getElementById('foundCount');
    const missingCount = document.getElementById('missingCount');
    const suggestionsCount = document.getElementById('suggestionsCount');
    
    if (currentAnalysis) {
        foundCount.textContent = currentAnalysis.skillsFound.length;
        missingCount.textContent = currentAnalysis.skillsMissing.length;
        suggestionsCount.textContent = currentAnalysis.suggestions.length;
    }
}

function generatePDF() {
    if (!currentAnalysis) {
        showNotification('No analysis data available', 'warning');
        return;
    }
    
    showNotification('Generating PDF report...', 'info');
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Add content to PDF
    doc.setFontSize(24);
    doc.text('Resume Analysis Report', 20, 25);
    
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 40);
    doc.text(`User: ${currentUser.name}`, 20, 50);
    
    // ATS Score
    doc.setFontSize(18);
    doc.text('ATS Score', 20, 75);
    doc.setFontSize(14);
    doc.text(`${currentAnalysis.score}%`, 20, 85);
    
    // Predicted Role
    doc.setFontSize(18);
    doc.text('Predicted Role', 20, 105);
    doc.setFontSize(14);
    doc.text(currentAnalysis.predictedRole || 'Not detected', 20, 115);
    
    // Skills Found
    doc.setFontSize(18);
    doc.text('Skills Found', 20, 135);
    doc.setFontSize(12);
    let yPos = 145;
    currentAnalysis.skillsFound.forEach(skill => {
        doc.text(`• ${skill}`, 25, yPos);
        yPos += 8;
    });
    
    // Missing Skills
    yPos += 10;
    doc.setFontSize(18);
    doc.text('Missing Skills', 20, yPos);
    doc.setFontSize(12);
    yPos += 10;
    currentAnalysis.skillsMissing.forEach(skill => {
        doc.text(`• ${skill}`, 25, yPos);
        yPos += 8;
    });
    
    // Suggestions
    yPos += 10;
    doc.setFontSize(18);
    doc.text('Suggestions', 20, yPos);
    doc.setFontSize(12);
    yPos += 10;
    currentAnalysis.suggestions.forEach(suggestion => {
        if (yPos > 270) {
            doc.addPage();
            yPos = 20;
        }
        const lines = doc.splitTextToSize(suggestion, 170);
        lines.forEach(line => {
            doc.text(`• ${line}`, 25, yPos);
            yPos += 6;
        });
        yPos += 3;
    });
    
    // Save the PDF
    doc.save('resume-analysis-report.pdf');
    showNotification('PDF report generated successfully! 📄', 'success');
}

function shareResults() {
    if (!currentAnalysis) {
        showNotification('No analysis data available', 'warning');
        return;
    }
    
    const shareText = `My resume got an ATS score of ${currentAnalysis.score}% with predicted role: ${currentAnalysis.predictedRole}`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Resume Analysis Results',
            text: shareText,
            url: window.location.href
        });
    } else {
        // Fallback - copy to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            showNotification('Results copied to clipboard! 📋', 'success');
        });
    }
}

function logout() {
    // Clear session data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    currentUser = null;
    currentAnalysis = null;
    
    // Clear session storage
    sessionStorage.clear();
    
    // Reset forms
    loginForm.reset();
    registerForm.reset();
    fileInput.value = '';
    
    // Show auth section
    hideAllSections();
    authSection.style.display = 'block';
    authSection.classList.add('fade-in');
    
    showNotification('Logged out successfully', 'info');
    
    // Prevent automatic redirect after logout
    window.history.pushState(null, null, window.location.href);
}

// Add session auto-restore
function autoRestoreSession() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
        try {
            currentUser = JSON.parse(user);
            // Check for incomplete upload first
            checkForIncompleteUpload();
            // Then validate session by checking token
            validateSession();
        } catch (error) {
            console.error('Session restore failed:', error);
            clearSession();
        }
    }
}

// Check for incomplete upload and recover if possible
function checkForIncompleteUpload() {
    const lastAnalysis = sessionStorage.getItem('lastAnalysis');
    const uploadTime = sessionStorage.getItem('uploadTime');
    
    if (lastAnalysis && uploadTime) {
        const uploadDate = new Date(uploadTime);
        const now = new Date();
        const timeDiff = now - uploadDate;
        
        // If upload was within last 5 minutes, try to recover
        if (timeDiff < 300000) { // 5 minutes
            try {
                currentAnalysis = JSON.parse(lastAnalysis);
                showNotification('Recovered previous analysis results', 'info');
                showDashboardSection();
                displayResults();
                return;
            } catch (error) {
                console.error('Failed to recover analysis:', error);
            }
        }
        
        // Clear old upload data
        sessionStorage.removeItem('lastAnalysis');
        sessionStorage.removeItem('uploadTime');
    }
    
    // If no recovery needed, show upload section
    if (currentUser && !currentAnalysis) {
        showUploadSection();
    }
}

// Validate session
async function validateSession() {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/health`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Session invalid');
        }
    } catch (error) {
        console.error('Session validation failed:', error);
        clearSession();
        showNotification('Session expired. Please login again.', 'warning');
    }
}

// Clear session data
function clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear();
    currentUser = null;
    currentAnalysis = null;
}

// Add visibility change listener to handle tab switching
document.addEventListener('visibilitychange', function() {
    if (!document.hidden && currentUser) {
        // When tab becomes visible again, validate session
        validateSession();
    }
});

// Add focus listener to handle window focus
window.addEventListener('focus', function() {
    if (currentUser) {
        // When window gets focus, validate session
        validateSession();
    }
});

function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px; max-width: 500px;';
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <div class="flex-grow-1">${message}</div>
            <button type="button" class="btn-close ms-3" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Add animation
    notification.style.opacity = '0';
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
        notification.style.transition = 'all 0.3s ease';
        notification.style.opacity = '1';
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }
    }, 5000);
}

// Add CSS animation for shake effect
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    .shake {
        animation: shake 0.5s;
    }
`;
document.head.appendChild(shakeStyle);
