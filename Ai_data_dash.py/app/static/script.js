// Global chart instances to destroy before recreating
let barChartInstance = null;
let lineChartInstance = null;

// Chart.js Default Config for Dark Theme
Chart.defaults.color = '#94a3b8';
Chart.defaults.font.family = "'Outfit', sans-serif";

const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');

// Drag and Drop Logic
dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#3b82f6';
    dropZone.style.background = 'rgba(59, 130, 246, 0.1)';
});

dropZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'rgba(255, 255, 255, 0.2)';
    dropZone.style.background = 'rgba(255, 255, 255, 0.02)';
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'rgba(255, 255, 255, 0.2)';
    dropZone.style.background = 'rgba(255, 255, 255, 0.02)';
    
    if (e.dataTransfer.files.length) {
        fileInput.files = e.dataTransfer.files;
        updateFileName();
    }
});

fileInput.addEventListener('change', updateFileName);

function updateFileName() {
    if (fileInput.files.length > 0) {
        const fileName = fileInput.files[0].name;
        dropZone.querySelector('p').innerHTML = `<i class="ph ph-file-check" style="font-size: 24px;"></i><br>${fileName}`;
    }
}

// Upload Logic
document.getElementById('uploadBtn').addEventListener('click', async () => {
    const file = fileInput.files[0];
    const statusDiv = document.getElementById('uploadStatus');

    if (!file) {
        showStatus('Please select a file first.', 'error');
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const btn = document.getElementById('uploadBtn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="ph ph-spinner animate-spin"></i> Analyzing...';
    btn.disabled = true;

    try {
        const response = await fetch("/upload", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            showStatus('Data analyzed successfully!', 'success');
            
            // Animate Numbers
            animateValue("rows", 0, data.rows, 1000);
            animateValue("columns", 0, data.columns, 1000);
            animateValue("missing", 0, data.missing, 1000);

            createCharts(data);
        } else {
            showStatus(data.error || 'Upload failed', 'error');
        }
    } catch (err) {
        showStatus('Connection error', 'error');
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
});

function showStatus(message, type) {
    const statusDiv = document.getElementById('uploadStatus');
    statusDiv.textContent = message;
    statusDiv.className = `status-msg status-${type}`;
    statusDiv.classList.remove('hidden');
    setTimeout(() => statusDiv.classList.add('hidden'), 5000);
}

function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start).toLocaleString();
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Charting Logic
function createCharts(data) {
    // Gradient definitions
    const ctxBar = document.getElementById("barChart").getContext('2d');
    const gradientBar = ctxBar.createLinearGradient(0, 0, 0, 400);
    gradientBar.addColorStop(0, 'rgba(59, 130, 246, 0.8)');
    gradientBar.addColorStop(1, 'rgba(139, 92, 246, 0.2)');

    const ctxLine = document.getElementById("lineChart").getContext('2d');
    const gradientLine = ctxLine.createLinearGradient(0, 0, 0, 400);
    gradientLine.addColorStop(0, 'rgba(16, 185, 129, 0.5)');
    gradientLine.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            y: {
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                border: { display: false }
            },
            x: {
                grid: { display: false },
                border: { display: false }
            }
        }
    };

    if (barChartInstance) barChartInstance.destroy();
    barChartInstance = new Chart(ctxBar, {
        type: "bar",
        data: {
            labels: data.labels,
            datasets: [{
                data: data.values,
                backgroundColor: gradientBar,
                borderRadius: 6,
                borderWidth: 0
            }]
        },
        options: commonOptions
    });

    if (lineChartInstance) lineChartInstance.destroy();
    lineChartInstance = new Chart(ctxLine, {
        type: "line",
        data: {
            labels: data.labels,
            datasets: [{
                data: data.values,
                borderColor: '#10b981',
                backgroundColor: gradientLine,
                borderWidth: 3,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#10b981',
                pointBorderColor: '#fff',
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: commonOptions
    });
}

// AI Insights Logic
async function getInsights() {
    const box = document.getElementById('aiResponse');
    const btn = document.getElementById('insightsBtn');
    
    btn.innerHTML = '<i class="ph ph-spinner pulse"></i> Generating...';
    btn.disabled = true;
    box.innerHTML = '<span class="pulse" style="color:var(--primary)">Analyzing dataset patterns...</span>';

    try {
        const response = await fetch('/ai_insights');
        const data = await response.json();
        
        // Simple markdown parsing for bold text
        const formattedText = data.insights.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        box.innerHTML = formattedText;
    } catch (err) {
        box.innerHTML = '<span style="color:var(--danger)">Failed to connect to AI service.</span>';
    } finally {
        btn.innerHTML = 'Generate Insights';
        btn.disabled = false;
    }
}

// AI Chat Logic
async function askAI() {
    const input = document.getElementById('questionInput');
    const box = document.getElementById('aiAnswer');
    const question = input.value.trim();

    if (!question) return;

    box.innerHTML = '<span class="pulse" style="color:var(--primary)">Thinking...</span>';

    try {
        const response = await fetch('/ask_ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question })
        });
        
        const data = await response.json();
        const formattedText = data.answer.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        box.innerHTML = `<strong>Q: ${question}</strong><br><br>${formattedText}`;
        input.value = '';
    } catch (err) {
        box.innerHTML = '<span style="color:var(--danger)">Failed to connect to AI service.</span>';
    }
}

// Handle Enter key for chat
document.getElementById('questionInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        askAI();
    }
});
