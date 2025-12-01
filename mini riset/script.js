// Data storage
let uvData = [];

// DOM Elements
let timeInput, uvInput, addDataBtn, clearDataBtn, tableBody, resultsContainer;

// Chart instance
let uvChart = null;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 UV Index Analyzer Initialized');
    
    // Initialize DOM elements
    initializeElements();
    
    // Load saved data and render
    loadData();
    renderTable();
    updateResults();
    initializeChart();
    
    // Add event listeners
    setupEventListeners();
    
    console.log('✅ System ready. Elements found:', {
        timeInput: !!timeInput,
        uvInput: !!uvInput,
        addDataBtn: !!addDataBtn,
        tableBody: !!tableBody,
        resultsContainer: !!resultsContainer
    });
});

// Initialize DOM elements
function initializeElements() {
    timeInput = document.getElementById('timeInput');
    uvInput = document.getElementById('uvInput');
    addDataBtn = document.getElementById('addDataBtn');
    clearDataBtn = document.getElementById('clearDataBtn');
    tableBody = document.getElementById('tableBody');
    resultsContainer = document.getElementById('resultsContainer');
}

// Setup event listeners
function setupEventListeners() {
    if (addDataBtn) {
        addDataBtn.addEventListener('click', addData);
    } else {
        console.error('❌ Add Data button not found!');
    }
    
    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', clearData);
    }
    
    // Enter key support
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addData();
        }
    });
}

// Add data function
function addData() {
    console.log('➕ Add Data button clicked');
    
    const time = timeInput?.value;
    const uvValue = uvInput ? parseFloat(uvInput.value) : NaN;
    
    console.log('📥 Input values:', { time, uvValue });
    
    // Validation
    if (!time) {
        showAlert('⚠️ Mohon pilih waktu!');
        return;
    }
    
    if (isNaN(uvValue)) {
        showAlert('⚠️ Mohon isi UV Index dengan angka yang valid!');
        return;
    }
    
    if (uvValue < 0 || uvValue > 15) {
        showAlert('⚠️ UV Index harus antara 0-15!');
        return;
    }
    
    // Check for duplicate time
    if (uvData.some(item => item.time === time)) {
        showAlert('⚠️ Data untuk waktu ini sudah ada!');
        return;
    }
    
    // Create timestamp (convert time to minutes since midnight)
    const [hours, minutes] = time.split(':');
    const timestamp = parseInt(hours) * 60 + parseInt(minutes);
    
    // Add to data array
    const newData = {
        time: time,
        uvIndex: uvValue,
        timestamp: timestamp
    };
    
    uvData.push(newData);
    
    // Sort data by time
    uvData.sort((a, b) => a.timestamp - b.timestamp);
    
    console.log('✅ Data added:', newData);
    console.log('📊 Total data:', uvData.length);
    
    // Clear inputs
    if (timeInput) timeInput.value = '';
    if (uvInput) uvInput.value = '';
    
    // Update UI
    saveData();
    renderTable();
    updateResults();
    updateChart();
}

// Show alert message
function showAlert(message) {
    alert(message);
    console.log('❌ Validation Error:', message);
}

// Clear all data
function clearData() {
    if (confirm('🗑️ Apakah Anda yakin ingin menghapus semua data?')) {
        uvData = [];
        saveData();
        renderTable();
        updateResults();
        updateChart();
        console.log('✅ All data cleared');
    }
}

// Delete single data entry
function deleteData(index) {
    if (confirm('Hapus data ini?')) {
        uvData.splice(index, 1);
        saveData();
        renderTable();
        updateResults();
        updateChart();
        console.log('✅ Data deleted at index:', index);
    }
}

// Render data table
function renderTable() {
    console.log('🔄 Rendering table with', uvData.length, 'items');
    
    if (!tableBody) {
        console.error('❌ tableBody element not found!');
        return;
    }
    
    tableBody.innerHTML = '';
    
    if (uvData.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; color: #b0b0cc; padding: 20px;">
                    📝 Belum ada data. Tambahkan data UV Index di atas.
                </td>
            </tr>
        `;
        return;
    }
    
    uvData.forEach((data, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${data.time}</td>
            <td><strong>${data.uvIndex.toFixed(1)}</strong></td>
            <td>
                <button class="delete-btn" onclick="deleteData(${index})">
                    🗑️ Hapus
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Calculate rate of change
function calculateRateOfChange() {
    if (uvData.length < 2) {
        return [];
    }
    
    const rates = [];
    
    for (let i = 0; i < uvData.length - 1; i++) {
        const current = uvData[i];
        const next = uvData[i + 1];
        
        // Calculate time difference in hours
        const timeDiffHours = (next.timestamp - current.timestamp) / 60;
        
        // Calculate UV Index difference
        const uvDiff = next.uvIndex - current.uvIndex;
        
        // Rate of change = ΔUV / Δt
        const rate = timeDiffHours > 0 ? uvDiff / timeDiffHours : 0;
        
        rates.push({
            period: `${current.time} → ${next.time}`,
            rate: rate,
            time: next.time,
            isPositive: rate >= 0,
            timeDiff: timeDiffHours,
            uvDiff: uvDiff
        });
    }
    
    console.log('📈 Calculated rates:', rates);
    return rates;
}

// Update results display
function updateResults() {
    console.log('🔄 Updating results...');
    
    if (!resultsContainer) {
        console.error('❌ resultsContainer element not found!');
        return;
    }
    
    const rates = calculateRateOfChange();
    
    if (rates.length === 0) {
        resultsContainer.innerHTML = `
            <div class="no-data">
                <div style="font-size: 3rem; margin-bottom: 10px;">📊</div>
                <div>Tambahkan minimal <strong>2 data</strong> untuk melihat hasil perhitungan laju perubahan</div>
            </div>
        `;
        return;
    }
    
    let html = '';
    
    rates.forEach((rate, index) => {
        const cardClass = rate.isPositive ? 'positive' : 'negative';
        const trendIcon = rate.isPositive ? '📈' : '📉';
        const trendText = rate.isPositive ? 'Naik' : 'Turun';
        const colorClass = rate.isPositive ? 'success' : 'warning';
        const arrow = rate.isPositive ? '▲' : '▼';
        
        html += `
            <div class="result-card ${cardClass}">
                <h3>${trendIcon} ${rate.period}</h3>
                <div class="result-value" style="color: var(--${colorClass})">
                    ${arrow} ${Math.abs(rate.rate).toFixed(2)} unit/jam
                </div>
                <div class="result-desc">
                    UV Index <strong>${trendText}</strong><br>
                    <small>Perubahan: ${rate.uvDiff.toFixed(1)} unit dalam ${rate.timeDiff.toFixed(2)} jam</small>
                </div>
            </div>
        `;
    });
    
    // Add summary card
    const avgRate = rates.reduce((sum, rate) => sum + rate.rate, 0) / rates.length;
    const maxRate = Math.max(...rates.map(r => r.rate));
    const minRate = Math.min(...rates.map(r => r.rate));
    
    html += `
        <div class="result-card" style="border-left-color: var(--secondary);">
            <h3>📊 Ringkasan Statistik</h3>
            <div class="result-value" style="color: var(--secondary)">
                ${avgRate.toFixed(2)} unit/jam
            </div>
            <div class="result-desc">
                <strong>Rata-rata Laju:</strong> ${avgRate.toFixed(2)} unit/jam<br>
                <strong>Kenaikan Tertinggi:</strong> +${maxRate.toFixed(2)} unit/jam<br>
                <strong>Penurunan Tertinggi:</strong> ${minRate.toFixed(2)} unit/jam<br>
                <strong>Total Interval:</strong> ${rates.length}
            </div>
        </div>
    `;
    
    resultsContainer.innerHTML = html;
    console.log('✅ Results updated with', rates.length, 'rate calculations');
}

// Initialize Chart.js
function initializeChart() {
    const ctx = document.getElementById('uvChart');
    
    if (!ctx) {
        console.error('❌ Chart canvas not found!');
        return;
    }
    
    try {
        uvChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'UV Index',
                        data: [],
                        borderColor: '#00f5ff',
                        backgroundColor: 'rgba(0, 245, 255, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Laju Perubahan',
                        data: [],
                        borderColor: '#ffaa00',
                        backgroundColor: 'rgba(255, 170, 0, 0.1)',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        fill: false,
                        tension: 0.4,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                scales: {
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#b0b0cc' }
                    },
                    y: {
                        position: 'left',
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#b0b0cc' },
                        title: {
                            display: true,
                            text: 'UV Index',
                            color: '#b0b0cc'
                        }
                    },
                    y1: {
                        position: 'right',
                        grid: { drawOnChartArea: false },
                        ticks: { color: '#b0b0cc' },
                        title: {
                            display: true,
                            text: 'Laju Perubahan (unit/jam)',
                            color: '#b0b0cc'
                        }
                    }
                },
                plugins: {
                    legend: {
                        labels: { color: '#b0b0cc' }
                    }
                }
            }
        });
        console.log('✅ Chart initialized successfully');
    } catch (error) {
        console.error('❌ Chart initialization failed:', error);
    }
}

// Update chart with current data
function updateChart() {
    if (!uvChart) {
        console.log('⚠️ Chart not available, skipping update');
        return;
    }
    
    const labels = uvData.map(data => data.time);
    const uvValues = uvData.map(data => data.uvIndex);
    
    // Calculate rate of change for chart
    const rateValues = [];
    for (let i = 0; i < uvData.length; i++) {
        if (i === 0) {
            rateValues.push(0);
        } else {
            const timeDiff = (uvData[i].timestamp - uvData[i-1].timestamp) / 60;
            const uvDiff = uvData[i].uvIndex - uvData[i-1].uvIndex;
            const rate = timeDiff > 0 ? uvDiff / timeDiff : 0;
            rateValues.push(rate);
        }
    }
    
    uvChart.data.labels = labels;
    uvChart.data.datasets[0].data = uvValues;
    uvChart.data.datasets[1].data = rateValues;
    
    uvChart.update();
    console.log('✅ Chart updated with', uvData.length, 'data points');
}

// Local storage functions
function saveData() {
    try {
        localStorage.setItem('uvIndexData', JSON.stringify(uvData));
        console.log('💾 Data saved to localStorage');
    } catch (error) {
        console.error('❌ Error saving to localStorage:', error);
    }
}

function loadData() {
    try {
        const saved = localStorage.getItem('uvIndexData');
        if (saved) {
            uvData = JSON.parse(saved);
            console.log('📂 Data loaded from localStorage:', uvData.length, 'items');
        }
    } catch (error) {
        console.error('❌ Error loading from localStorage:', error);
        uvData = [];
    }
}

// Test function - bisa dipanggil di console browser
window.testApp = function() {
    console.log('🧪 Testing UV Index Analyzer...');
    console.log('UV Data:', uvData);
    console.log('Rates:', calculateRateOfChange());
    console.log('Chart instance:', uvChart);
    
    // Add test data
    const testData = [
        { time: '08:00', uvIndex: 2.5, timestamp: 480 },
        { time: '10:00', uvIndex: 5.0, timestamp: 600 },
        { time: '12:00', uvIndex: 8.5, timestamp: 720 }
    ];
    
    uvData = testData;
    renderTable();
    updateResults();
    updateChart();
    console.log('✅ Test data loaded');
};