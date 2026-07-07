// Global State Management
let filteredData = [...hrData]; // Initial copy from data.js
let charts = {}; // References to Chart.js instances
let activeTab = 'dashboard';
let sortColumn = 'Emp ID';
let sortDirection = 'asc';
let currentPage = 1;
const rowsPerPage = 10;

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    setupTabNavigation();
    populateFilterDropdowns();
    updateDashboard();
    setupTableSorting();
});

// Tab Navigation
function setupTabNavigation() {
    const navDashboard = document.getElementById('nav-dashboard');
    const navEmployees = document.getElementById('nav-employees');
    const tabDashboard = document.getElementById('tab-dashboard');
    const tabEmployees = document.getElementById('tab-employees');
    
    navDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab('dashboard');
    });
    
    navEmployees.addEventListener('click', (e) => {
        e.preventDefault();
        switchTab('employees');
    });
}

function switchTab(tabName) {
    activeTab = tabName;
    const navDashboard = document.getElementById('nav-dashboard');
    const navEmployees = document.getElementById('nav-employees');
    const tabDashboard = document.getElementById('tab-dashboard');
    const tabEmployees = document.getElementById('tab-employees');
    
    if (tabName === 'dashboard') {
        navDashboard.classList.add('active');
        navEmployees.classList.remove('active');
        tabDashboard.classList.add('active-tab');
        tabEmployees.classList.remove('active-tab');
    } else {
        navDashboard.classList.remove('active');
        navEmployees.classList.add('active');
        tabDashboard.classList.remove('active-tab');
        tabEmployees.classList.add('active-tab');
        renderTable();
    }
}

// Populate Filter Options dynamically
function populateFilterDropdowns() {
    const jobTitles = [...new Set(hrData.map(item => item['Job Title']))].sort();
    const educations = [...new Set(hrData.map(item => item['Education Qualification']))].sort();
    
    const filterJob = document.getElementById('filter-job-title');
    const filterEdu = document.getElementById('filter-education');
    
    jobTitles.forEach(title => {
        const option = document.createElement('option');
        option.value = title;
        option.textContent = title;
        filterJob.appendChild(option);
    });
    
    educations.forEach(edu => {
        const option = document.createElement('option');
        option.value = edu;
        option.textContent = edu;
        filterEdu.appendChild(option);
    });
}

// Filter Action
function applyFilters() {
    const jobVal = document.getElementById('filter-job-title').value;
    const genderVal = document.getElementById('filter-gender').value;
    const eduVal = document.getElementById('filter-education').value;
    const ageGroupVal = document.getElementById('filter-age-group').value;
    const searchVal = document.getElementById('search-input').value.toLowerCase();
    
    filteredData = hrData.filter(item => {
        const matchesJob = (jobVal === 'all' || item['Job Title'] === jobVal);
        const matchesGender = (genderVal === 'all' || item['Gender'] === genderVal);
        const matchesEdu = (eduVal === 'all' || item['Education Qualification'] === eduVal);
        const matchesAgeGroup = (ageGroupVal === 'all' || item['AgeGroup'] === ageGroupVal);
        const matchesSearch = (searchVal === '' || item['Name'].toLowerCase().includes(searchVal) || item['Emp ID'].toLowerCase().includes(searchVal));
        
        return matchesJob && matchesGender && matchesEdu && matchesAgeGroup && matchesSearch;
    });
    
    currentPage = 1; // Reset to page 1 on filter
    updateDashboard();
}

// Reset Filters
function resetFilters() {
    document.getElementById('filter-job-title').value = 'all';
    document.getElementById('filter-gender').value = 'all';
    document.getElementById('filter-education').value = 'all';
    document.getElementById('filter-age-group').value = 'all';
    document.getElementById('search-input').value = '';
    applyFilters();
}

// Compute metrics & draw charts
function updateDashboard() {
    updateKPIs();
    renderCharts();
    if (activeTab === 'employees') {
        renderTable();
    }
}

// Update KPI cards
function updateKPIs() {
    const headcount = filteredData.length;
    const avgSalary = headcount > 0 ? filteredData.reduce((sum, item) => sum + item.Salary, 0) / headcount : 0;
    const avgAge = headcount > 0 ? filteredData.reduce((sum, item) => sum + item.Age, 0) / headcount : 0;
    const avgLeave = headcount > 0 ? filteredData.reduce((sum, item) => sum + item['Leave Balance'], 0) / headcount : 0;
    
    document.getElementById('kpi-headcount').textContent = headcount.toLocaleString();
    document.getElementById('kpi-salary').textContent = headcount > 0 ? '$' + Math.round(avgSalary).toLocaleString() : '$0';
    document.getElementById('kpi-age').textContent = headcount > 0 ? avgAge.toFixed(1) : '0.0';
    document.getElementById('kpi-leave').textContent = headcount > 0 ? avgLeave.toFixed(1) : '0.0';
}

// Render all charts dynamically
function renderCharts() {
    // Colors for Chart.js
    const colors = {
        blue: '#38bdf8',
        indigo: '#818cf8',
        green: '#34d399',
        orange: '#fb923c',
        pink: '#f472b6',
        grid: 'rgba(255, 255, 255, 0.05)',
        text: '#94a3b8'
    };
    
    Chart.defaults.color = colors.text;
    Chart.defaults.font.family = "'Inter', sans-serif";
    
    // Destroy existing charts to avoid hover glitches
    Object.keys(charts).forEach(key => {
        if (charts[key]) charts[key].destroy();
    });
    
    // -------------------------------------------------------------
    // 1. Headcount by Job Title (Horizontal Bar)
    // -------------------------------------------------------------
    const jobCounts = {};
    filteredData.forEach(item => {
        jobCounts[item['Job Title']] = (jobCounts[item['Job Title']] || 0) + 1;
    });
    
    const sortedJobs = Object.keys(jobCounts).sort((a,b) => jobCounts[b] - jobCounts[a]);
    const jobLabels = sortedJobs;
    const jobValues = sortedJobs.map(job => jobCounts[job]);
    
    const ctxJob = document.getElementById('chart-job-title').getContext('2d');
    charts.job = new Chart(ctxJob, {
        type: 'bar',
        data: {
            labels: jobLabels,
            datasets: [{
                label: 'Employees',
                data: jobValues,
                backgroundColor: colors.indigo,
                borderRadius: 6,
                borderSkipped: false
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    grid: { color: colors.grid },
                    ticks: { precision: 0 }
                },
                y: {
                    grid: { display: false }
                }
            }
        }
    });
    
    // -------------------------------------------------------------
    // 2. Gender Distribution (Doughnut)
    // -------------------------------------------------------------
    const genderCounts = { Male: 0, Female: 0 };
    filteredData.forEach(item => {
        if (genderCounts[item.Gender] !== undefined) {
            genderCounts[item.Gender]++;
        }
    });
    
    const ctxGender = document.getElementById('chart-gender-dist').getContext('2d');
    charts.gender = new Chart(ctxGender, {
        type: 'doughnut',
        data: {
            labels: ['Female', 'Male'],
            datasets: [{
                data: [genderCounts.Female, genderCounts.Male],
                backgroundColor: [colors.pink, colors.blue],
                borderColor: '#111424',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { boxWidth: 12, padding: 15 }
                }
            },
            cutout: '65%'
        }
    });
    
    // -------------------------------------------------------------
    // 3. Avg Salary by Education (Vertical Bar)
    // -------------------------------------------------------------
    const eduSums = {};
    const eduCounts = {};
    filteredData.forEach(item => {
        const edu = item['Education Qualification'];
        eduSums[edu] = (eduSums[edu] || 0) + item.Salary;
        eduCounts[edu] = (eduCounts[edu] || 0) + 1;
    });
    
    const eduLabels = Object.keys(eduCounts).sort();
    const eduAverages = eduLabels.map(edu => eduSums[edu] / eduCounts[edu]);
    
    const ctxSalary = document.getElementById('chart-salary-education').getContext('2d');
    charts.salary = new Chart(ctxSalary, {
        type: 'bar',
        data: {
            labels: eduLabels,
            datasets: [{
                label: 'Avg Salary ($)',
                data: eduAverages,
                backgroundColor: colors.green,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: colors.grid },
                    ticks: {
                        callback: function(value) {
                            return '$' + (value / 1000) + 'k';
                        }
                    }
                },
                x: { grid: { display: false } }
            }
        }
    });
    
    // -------------------------------------------------------------
    // 4. Hiring Trend (Line Chart)
    // -------------------------------------------------------------
    const hireYears = {};
    filteredData.forEach(item => {
        const year = new Date(item['Date of Join']).getFullYear();
        if (!isNaN(year)) {
            hireYears[year] = (hireYears[year] || 0) + 1;
        }
    });
    
    const years = Object.keys(hireYears).sort();
    const hireCounts = years.map(y => hireYears[y]);
    
    const ctxTrend = document.getElementById('chart-hiring-trend').getContext('2d');
    charts.trend = new Chart(ctxTrend, {
        type: 'line',
        data: {
            labels: years,
            datasets: [{
                label: 'New Hires',
                data: hireCounts,
                borderColor: colors.blue,
                borderWidth: 3,
                pointBackgroundColor: colors.blue,
                pointHoverRadius: 7,
                tension: 0.3,
                fill: true,
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
                    gradient.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
                    gradient.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
                    return gradient;
                }
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    grid: { color: colors.grid },
                    ticks: { precision: 0 }
                },
                x: { grid: { display: false } }
            }
        }
    });
    
    // -------------------------------------------------------------
    // 5. Salary vs Age Scatter Plot
    // -------------------------------------------------------------
    const scatterPoints = filteredData.map(item => ({
        x: item.Age,
        y: item.Salary,
        name: item.Name,
        title: item['Job Title'],
        gender: item.Gender
    }));
    
    const femalePoints = scatterPoints.filter(p => p.gender === 'Female');
    const malePoints = scatterPoints.filter(p => p.gender === 'Male');
    
    const ctxScatter = document.getElementById('chart-salary-age').getContext('2d');
    charts.scatter = new Chart(ctxScatter, {
        type: 'scatter',
        data: {
            datasets: [
                {
                    label: 'Female',
                    data: femalePoints,
                    backgroundColor: colors.pink,
                    pointRadius: 6,
                    pointHoverRadius: 9
                },
                {
                    label: 'Male',
                    data: malePoints,
                    backgroundColor: colors.blue,
                    pointRadius: 6,
                    pointHoverRadius: 9
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: { boxWidth: 10 }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const p = context.raw;
                            return `${p.name} (${p.title}): Age ${p.x.toFixed(1)}, Salary $${p.y.toLocaleString()}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Age (Years)' },
                    grid: { color: colors.grid }
                },
                y: {
                    title: { display: true, text: 'Salary ($)' },
                    grid: { color: colors.grid },
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

// Render employee directory table
function renderTable() {
    const tableBody = document.getElementById('employee-table-body');
    tableBody.innerHTML = '';
    
    // Update count label
    const totalCount = filteredData.length;
    document.getElementById('table-count-label').textContent = `Showing ${totalCount} matching employee${totalCount !== 1 ? 's' : ''}`;
    
    if (totalCount === 0) {
        tableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 2rem;">No matching employees found.</td></tr>`;
        document.getElementById('table-footer').innerHTML = '';
        return;
    }
    
    // Sort logic
    const sorted = [...filteredData].sort((a, b) => {
        let valA = a[sortColumn];
        let valB = b[sortColumn];
        
        // Handle dates
        if (sortColumn === 'Date of Join') {
            valA = new Date(valA);
            valB = new Date(valB);
        }
        
        if (typeof valA === 'string') {
            return sortDirection === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        } else {
            return sortDirection === 'asc' ? valA - valB : valB - valA;
        }
    });
    
    // Pagination slicing
    const totalPages = Math.ceil(totalCount / rowsPerPage);
    if (currentPage > totalPages) currentPage = totalPages;
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = Math.min(startIndex + rowsPerPage, totalCount);
    
    const pageData = sorted.slice(startIndex, endIndex);
    
    // Add rows to table
    pageData.forEach(emp => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="emp-id-cell">${emp['Emp ID']}</td>
            <td class="emp-name-cell">${emp.Name}</td>
            <td>${emp.Gender}</td>
            <td>${emp['Job Title']}</td>
            <td>${emp['Education Qualification']}</td>
            <td>${emp['Date of Join']}</td>
            <td class="salary-cell">$${emp.Salary.toLocaleString()}</td>
            <td>${emp.Age.toFixed(1)}</td>
            <td>${emp['Leave Balance']}</td>
        `;
        tableBody.appendChild(row);
    });
    
    // Setup pagination UI
    renderPagination(totalCount, totalPages);
}

function renderPagination(totalCount, totalPages) {
    const footer = document.getElementById('table-footer');
    const startIdx = (currentPage - 1) * rowsPerPage + 1;
    const endIdx = Math.min(startIdx + rowsPerPage - 1, totalCount);
    
    let html = `<div>Showing <strong>${startIdx}</strong> to <strong>${endIdx}</strong> of <strong>${totalCount}</strong> employees</div>`;
    
    html += `<div class="pagination-controls">`;
    html += `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(1)">&laquo;</button>`;
    html += `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">&lsaquo;</button>`;
    
    // Page numbers list (max 5 visible)
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);
    if (endPage - startPage < 4) {
        startPage = Math.max(1, endPage - 4);
    }
    
    for (let p = startPage; p <= endPage; p++) {
        html += `<button class="page-btn ${p === currentPage ? 'active' : ''}" onclick="changePage(${p})">${p}</button>`;
    }
    
    html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">&rsaquo;</button>`;
    html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${totalPages})">&raquo;</button>`;
    html += `</div>`;
    
    footer.innerHTML = html;
}

function changePage(pageNumber) {
    currentPage = pageNumber;
    renderTable();
}

// Sorting logic
function setupTableSorting() {
    const headers = document.querySelectorAll('#employee-table th');
    headers.forEach(header => {
        // extract the label mapping
        const text = header.textContent.trim().split(' ')[0];
    });
}

function sortTable(columnName) {
    if (sortColumn === columnName) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = columnName;
        sortDirection = 'asc';
    }
    
    // Reset sort icons
    const icons = ['Emp-ID', 'Name', 'Gender', 'Job-Title', 'Education-Qualification', 'Date-of-Join', 'Salary', 'Age', 'Leave-Balance'];
    icons.forEach(id => {
        const el = document.getElementById(`sort-${id}`);
        if (el) el.innerHTML = '';
    });
    
    const formattedId = columnName.replace(/\s+/g, '-');
    const activeIcon = document.getElementById(`sort-${formattedId}`);
    if (activeIcon) {
        activeIcon.innerHTML = sortDirection === 'asc' ? ' &uarr;' : ' &darr;';
    }
    
    renderTable();
}

// Export Filtered Directory to CSV
function exportDataToCSV() {
    if (filteredData.length === 0) return;
    
    const headers = ['Emp ID', 'Name', 'Gender', 'Job Title', 'Education Qualification', 'Date of Join', 'Salary', 'Age', 'Leave Balance'];
    
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Add header row
    csvContent += headers.map(h => `"${h}"`).join(",") + "\r\n";
    
    // Add data rows
    filteredData.forEach(row => {
        const line = [
            row['Emp ID'],
            row['Name'],
            row['Gender'],
            row['Job Title'],
            row['Education Qualification'],
            row['Date of Join'],
            row['Salary'],
            row['Age'],
            row['Leave Balance']
        ].map(val => `"${val}"`).join(",");
        csvContent += line + "\r\n";
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `HR_Employees_Filtered.csv`);
    document.body.appendChild(link);
    
    link.click();
    document.body.removeChild(link);
}
