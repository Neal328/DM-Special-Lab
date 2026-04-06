// File preview functionality
document.getElementById('jobDescription').addEventListener('change', function(e) {
    const preview = document.getElementById('jobPreview');
    if (e.target.files.length > 0) {
        preview.textContent = `✓ Selected: ${e.target.files[0].name}`;
        preview.style.color = '#28a745';
    } else {
        preview.textContent = '';
    }
});

document.getElementById('resumes').addEventListener('change', function(e) {
    const preview = document.getElementById('resumePreview');
    if (e.target.files.length > 0) {
        const fileNames = Array.from(e.target.files).map(f => f.name).join(', ');
        preview.textContent = `✓ Selected ${e.target.files.length} file(s): ${fileNames}`;
        preview.style.color = '#28a745';
    } else {
        preview.textContent = '';
    }
});

// Form submission
document.getElementById('uploadForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loadingSection = document.getElementById('loadingSection');
    const resultsSection = document.getElementById('resultsSection');
    
    // Show loading, hide results
    analyzeBtn.disabled = true;
    loadingSection.style.display = 'block';
    resultsSection.style.display = 'none';
    
    try {
        const response = await fetch('/analyze', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Analysis failed');
        }
        
        const data = await response.json();
        displayResults(data);
        
        // Show results, hide loading
        loadingSection.style.display = 'none';
        resultsSection.style.display = 'block';
        
        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        alert('Error: ' + error.message);
        loadingSection.style.display = 'none';
    } finally {
        analyzeBtn.disabled = false;
    }
});

function displayResults(data) {
    const summaryBox = document.getElementById('summaryBox');
    const resultsContainer = document.getElementById('resultsContainer');
    
    // Display summary
    summaryBox.innerHTML = `
        <h3>📊 Analysis Summary</h3>
        <div class="summary-stats">
            <div class="stat-item">
                <span class="stat-value">${data.summary.total_resumes}</span>
                <span class="stat-label">Total Resumes</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${data.summary.recommended}</span>
                <span class="stat-label">Recommended</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${data.summary.consider}</span>
                <span class="stat-label">Consider</span>
            </div>
            <div class="stat-item">
                <span class="stat-value">${data.summary.average_score}%</span>
                <span class="stat-label">Avg Score</span>
            </div>
        </div>
        ${data.summary.top_candidate ? `<p style="margin-top: 15px; font-size: 1.1em;">🏆 <strong>Top Candidate:</strong> ${data.summary.top_candidate}</p>` : ''}
    `;
    
    // Display individual results
    resultsContainer.innerHTML = data.results.map((result, index) => {
        const rankBadgeClass = index === 0 ? 'gold' : index === 1 ? 'silver' : index === 2 ? 'bronze' : '';
        const decisionClass = getDecisionClass(result.decision);
        
        return `
            <div class="result-card">
                <div class="result-header">
                    <div>
                        <span class="rank-badge ${rankBadgeClass}">Rank #${result.rank}</span>
                        <h3 class="resume-name">${result.resume_name}</h3>
                    </div>
                    <span class="decision-badge ${decisionClass}">${result.decision}</span>
                </div>
                
                <div class="score-grid">
                    <div class="score-item">
                        <div class="score-label">Overall Match</div>
                        <div class="score-value">${result.overall_score}%</div>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${result.overall_score}%"></div>
                        </div>
                    </div>
                    <div class="score-item">
                        <div class="score-label">Content Similarity</div>
                        <div class="score-value">${result.content_similarity}%</div>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${result.content_similarity}%"></div>
                        </div>
                    </div>
                    <div class="score-item">
                        <div class="score-label">Skills Match</div>
                        <div class="score-value">${result.skills_score}%</div>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${result.skills_score}%"></div>
                        </div>
                    </div>
                    <div class="score-item">
                        <div class="score-label">Experience</div>
                        <div class="score-value">${result.experience_score}%</div>
                        <div class="score-bar">
                            <div class="score-fill" style="width: ${result.experience_score}%"></div>
                        </div>
                    </div>
                </div>
                
                <div class="skills-section">
                    <div class="skills-row">
                        <div class="skills-box">
                            <h4>✅ Matched Skills (${result.matched_skills.length})</h4>
                            ${result.matched_skills.length > 0 
                                ? result.matched_skills.map(skill => 
                                    `<span class="skill-tag matched">${skill}</span>`
                                  ).join('')
                                : '<p style="color: #666;">No specific skills matched</p>'
                            }
                        </div>
                        <div class="skills-box">
                            <h4>❌ Missing Skills (${result.missing_skills.length})</h4>
                            ${result.missing_skills.length > 0 
                                ? result.missing_skills.map(skill => 
                                    `<span class="skill-tag missing">${skill}</span>`
                                  ).join('')
                                : '<p style="color: #666;">All required skills present</p>'
                            }
                        </div>
                    </div>
                </div>
                
                <div class="recommendation-box">
                    <p><strong>💡 Recommendation:</strong> ${result.recommendation}</p>
                    ${result.experience_match ? `<p style="margin-top: 8px;"><strong>Experience:</strong> ${result.experience_match}</p>` : ''}
                    ${result.education_match ? `<p style="margin-top: 8px;"><strong>Education:</strong> ${result.education_match}</p>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

function getDecisionClass(decision) {
    if (decision === 'RECOMMEND FOR INTERVIEW') return 'recommend';
    if (decision === 'CONSIDER FOR INTERVIEW') return 'consider';
    if (decision === 'SECOND ROUND REVIEW') return 'review';
    return 'not-recommend';
}