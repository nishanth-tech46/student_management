/* ============================================
   Student Grade Management System - JavaScript
   ============================================ */

// Global Variables
let students = [];
let currentPage = 1;
const recordsPerPage = 10;
let currentSort = 'default';
let currentSearch = '';
let editingStudentId = null;

// Grade Criteria
const gradeCriteria = {
    'A+': { min: 90, max: 100 },
    'A': { min: 80, max: 89 },
    'B': { min: 70, max: 79 },
    'C': { min: 60, max: 69 },
    'D': { min: 50, max: 59 },
    'Fail': { min: 0, max: 49 }
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    // Hide loading animation
    setTimeout(() => {
        document.getElementById('loading').classList.add('hidden');
    }, 1000);
    
    // Load data from Local Storage
    loadStudents();
    
    // Initialize theme
    initializeTheme();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize navigation
    initializeNavigation();
    
    // Update home stats
    updateHomeStats();
    
    // Initialize keyboard shortcuts
    initializeKeyboardShortcuts();
    
    // Initialize scroll to top
    initializeScrollToTop();
});

// Load Students from Local Storage
function loadStudents() {
    const stored = localStorage.getItem('students');
    if (stored) {
        students = JSON.parse(stored);
    } else {
        // Add sample data if no data exists
        students = getSampleData();
        saveStudents();
    }
}

// Save Students to Local Storage
function saveStudents() {
    localStorage.setItem('students', JSON.stringify(students));
}

// Get Sample Data
function getSampleData() {
    return [
        {
            id: 1,
            name: 'John Smith',
            rollNumber: 101,
            department: 'Computer Science',
            marks: [85, 92, 78, 88, 95],
            createdAt: new Date().toISOString()
        },
        {
            id: 2,
            name: 'Jane Doe',
            rollNumber: 102,
            department: 'Mathematics',
            marks: [92, 88, 95, 90, 87],
            createdAt: new Date().toISOString()
        },
        {
            id: 3,
            name: 'Bob Johnson',
            rollNumber: 103,
            department: 'Physics',
            marks: [65, 72, 68, 70, 75],
            createdAt: new Date().toISOString()
        },
        {
            id: 4,
            name: 'Alice Williams',
            rollNumber: 104,
            department: 'Chemistry',
            marks: [45, 52, 48, 55, 50],
            createdAt: new Date().toISOString()
        },
        {
            id: 5,
            name: 'Charlie Brown',
            rollNumber: 105,
            department: 'Biology',
            marks: [95, 98, 92, 96, 94],
            createdAt: new Date().toISOString()
        }
    ];
}

// Initialize Theme
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

// Toggle Theme
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

// Update Theme Icon
function updateThemeIcon(theme) {
    const icon = document.querySelector('#theme-toggle i');
    if (theme === 'dark') {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    
    // Mobile menu toggle
    document.getElementById('mobile-menu-toggle').addEventListener('click', toggleMobileMenu);
    
    // Student form
    document.getElementById('student-form').addEventListener('submit', handleFormSubmit);
    
    // Search input
    document.getElementById('search-input').addEventListener('input', handleSearch);
    
    // Sort select
    document.getElementById('sort-select').addEventListener('change', handleSort);
    
    // Window scroll
    window.addEventListener('scroll', handleScroll);
}

// Initialize Navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            navigateTo(page);
        });
    });
}

// Navigate to Page
function navigateTo(page) {
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-page') === page) {
            link.classList.add('active');
        }
    });
    
    // Update pages
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    
    const targetPage = document.getElementById(page);
    if (targetPage) {
        targetPage.classList.add('active');
        
        // Page-specific initialization
        if (page === 'records') {
            renderRecords();
        } else if (page === 'dashboard') {
            updateDashboard();
        } else if (page === 'home') {
            updateHomeStats();
            animateCounters();
        }
    }
    
    // Close mobile menu
    closeMobileMenu();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Toggle Mobile Menu
function toggleMobileMenu() {
    document.getElementById('nav-menu').classList.toggle('show');
}

// Close Mobile Menu
function closeMobileMenu() {
    document.getElementById('nav-menu').classList.remove('show');
}

// Handle Form Submit
function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    
    // Get form values
    const name = formData.get('name').trim();
    const rollNumber = parseInt(formData.get('rollNumber'));
    const department = formData.get('department');
    const marks = [
        parseFloat(formData.get('subject1')) || 0,
        parseFloat(formData.get('subject2')) || 0,
        parseFloat(formData.get('subject3')) || 0,
        parseFloat(formData.get('subject4')) || 0,
        parseFloat(formData.get('subject5')) || 0
    ];
    
    // Validate
    if (!name || !rollNumber || !department) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    // Check for duplicate roll number (excluding current student if editing)
    const duplicate = students.find(s => 
        s.rollNumber === rollNumber && s.id !== editingStudentId
    );
    
    if (duplicate) {
        showToast('Roll number already exists', 'error');
        return;
    }
    
    // Validate marks
    const invalidMarks = marks.filter(m => m < 0 || m > 100);
    if (invalidMarks.length > 0) {
        showToast('Marks must be between 0 and 100', 'error');
        return;
    }
    
    if (editingStudentId) {
        // Update existing student
        const index = students.findIndex(s => s.id === editingStudentId);
        if (index !== -1) {
            students[index] = {
                ...students[index],
                name,
                rollNumber,
                department,
                marks
            };
            showToast('Student updated successfully');
        }
        editingStudentId = null;
    } else {
        // Add new student
        const newStudent = {
            id: Date.now(),
            name,
            rollNumber,
            department,
            marks,
            createdAt: new Date().toISOString()
        };
        students.push(newStudent);
        showToast('Student added successfully');
    }
    
    saveStudents();
    clearForm();
    navigateTo('records');
}

// Clear Form
function clearForm() {
    document.getElementById('student-form').reset();
    editingStudentId = null;
}

// Calculate Average
function calculateAverage(marks) {
    if (!marks || marks.length === 0) return 0;
    const validMarks = marks.filter(m => m > 0);
    if (validMarks.length === 0) return 0;
    return validMarks.reduce((a, b) => a + b, 0) / validMarks.length;
}

// Determine Grade
function determineGrade(average) {
    for (const [grade, criteria] of Object.entries(gradeCriteria)) {
        if (average >= criteria.min && average <= criteria.max) {
            return grade;
        }
    }
    return 'Fail';
}

// Get Grade Class
function getGradeClass(grade) {
    const classes = {
        'A+': 'grade-a-plus',
        'A': 'grade-a',
        'B': 'grade-b',
        'C': 'grade-c',
        'D': 'grade-d',
        'Fail': 'grade-fail'
    };
    return classes[grade] || 'grade-fail';
}

// Get Status Class
function getStatusClass(passed) {
    return passed ? 'status-pass' : 'status-fail';
}

// Render Records
function renderRecords() {
    const tbody = document.getElementById('records-body');
    const noRecords = document.getElementById('no-records');
    const table = document.getElementById('records-table');
    
    // Filter and sort students
    let filteredStudents = filterAndSortStudents();
    
    if (filteredStudents.length === 0) {
        table.style.display = 'none';
        noRecords.style.display = 'block';
        return;
    }
    
    table.style.display = 'table';
    noRecords.style.display = 'none';
    
    // Pagination
    const totalPages = Math.ceil(filteredStudents.length / recordsPerPage);
    if (currentPage > totalPages) currentPage = 1;
    
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    const paginatedStudents = filteredStudents.slice(startIndex, endIndex);
    
    // Render rows
    tbody.innerHTML = paginatedStudents.map(student => {
        const average = calculateAverage(student.marks);
        const grade = determineGrade(average);
        const passed = grade !== 'Fail';
        
        return `
            <tr>
                <td>${student.rollNumber}</td>
                <td>${student.name}</td>
                <td>${student.department}</td>
                <td>${student.marks.filter(m => m > 0).join(', ') || 'N/A'}</td>
                <td>${average.toFixed(2)}</td>
                <td><span class="grade ${getGradeClass(grade)}">${grade}</span></td>
                <td><span class="status ${getStatusClass(passed)}">${passed ? 'Pass' : 'Fail'}</span></td>
                <td>
                    <div class="action-buttons-cell">
                        <button class="action-btn view" onclick="viewStudent(${student.id})" title="View">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="action-btn edit" onclick="editStudent(${student.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn delete" onclick="deleteStudent(${student.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    // Update pagination
    updatePagination(totalPages);
}

// Filter and Sort Students
function filterAndSortStudents() {
    let filtered = [...students];
    
    // Search filter
    if (currentSearch) {
        const search = currentSearch.toLowerCase();
        filtered = filtered.filter(s => 
            s.name.toLowerCase().includes(search) ||
            s.rollNumber.toString().includes(search) ||
            s.department.toLowerCase().includes(search)
        );
    }
    
    // Sort
    switch (currentSort) {
        case 'highest-average':
            filtered.sort((a, b) => calculateAverage(b.marks) - calculateAverage(a.marks));
            break;
        case 'lowest-average':
            filtered.sort((a, b) => calculateAverage(a.marks) - calculateAverage(b.marks));
            break;
        case 'name-alphabetical':
            filtered.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'name-reverse':
            filtered.sort((a, b) => b.name.localeCompare(a.name));
            break;
    }
    
    return filtered;
}

// Handle Search
function handleSearch(e) {
    currentSearch = e.target.value;
    currentPage = 1;
    renderRecords();
}

// Handle Sort
function handleSort(e) {
    currentSort = e.target.value;
    currentPage = 1;
    renderRecords();
}

// Update Pagination
function updatePagination(totalPages) {
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    const pageInfo = document.getElementById('page-info');
    
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages || totalPages === 0;
    pageInfo.textContent = `Page ${currentPage} of ${totalPages || 1}`;
}

// Change Page
function changePage(delta) {
    currentPage += delta;
    renderRecords();
}

// View Student
function viewStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;
    
    // Populate details
    document.getElementById('detail-name').textContent = student.name;
    document.getElementById('detail-roll').textContent = student.rollNumber;
    document.getElementById('detail-department').textContent = student.department;
    
    // Subject marks
    const marksContainer = document.getElementById('detail-marks');
    marksContainer.innerHTML = student.marks.map((mark, i) => `
        <div class="subject-mark">
            <label>Subject ${i + 1}</label>
            <div class="mark">${mark}</div>
        </div>
    `).join('');
    
    // Performance
    const average = calculateAverage(student.marks);
    const total = student.marks.reduce((a, b) => a + b, 0);
    const grade = determineGrade(average);
    const passed = grade !== 'Fail';
    
    document.getElementById('detail-total').textContent = total;
    document.getElementById('detail-average').textContent = average.toFixed(2);
    
    const gradeElement = document.getElementById('detail-grade');
    gradeElement.textContent = grade;
    gradeElement.className = `performance-value grade ${getGradeClass(grade)}`;
    
    const statusElement = document.getElementById('detail-status');
    statusElement.textContent = passed ? 'Pass' : 'Fail';
    statusElement.className = `performance-value status ${getStatusClass(passed)}`;
    
    // Performance message
    const messageElement = document.getElementById('detail-message');
    if (passed) {
        if (grade === 'A+' || grade === 'A') {
            messageElement.textContent = '🎉 Excellent performance! Keep up the great work!';
        } else if (grade === 'B') {
            messageElement.textContent = '👍 Good performance! There\'s room for improvement.';
        } else {
            messageElement.textContent = '📚 You passed! Focus on weak areas to improve further.';
        }
    } else {
        messageElement.textContent = '⚠️ Need improvement. Consider seeking additional help and studying harder.';
    }
    
    navigateTo('student-details');
}

// Edit Student
function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;
    
    editingStudentId = id;
    
    // Populate form
    document.getElementById('student-name').value = student.name;
    document.getElementById('roll-number').value = student.rollNumber;
    document.getElementById('department').value = student.department;
    document.getElementById('subject1').value = student.marks[0] || '';
    document.getElementById('subject2').value = student.marks[1] || '';
    document.getElementById('subject3').value = student.marks[2] || '';
    document.getElementById('subject4').value = student.marks[3] || '';
    document.getElementById('subject5').value = student.marks[4] || '';
    
    navigateTo('add-student');
    showToast('Editing student. Make changes and save.', 'warning');
}

// Delete Student
function deleteStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;
    
    showConfirmModal(
        `Are you sure you want to delete ${student.name} (Roll No: ${student.rollNumber})?`,
        () => {
            students = students.filter(s => s.id !== id);
            saveStudents();
            renderRecords();
            showToast('Student deleted successfully');
        }
    );
}

// Show Confirm Modal
function showConfirmModal(message, callback) {
    const modal = document.getElementById('confirm-modal');
    const messageElement = document.getElementById('confirm-message');
    const confirmBtn = document.getElementById('confirm-btn');
    
    messageElement.textContent = message;
    
    // Remove previous event listeners
    const newConfirmBtn = confirmBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    
    newConfirmBtn.addEventListener('click', () => {
        callback();
        closeModal();
    });
    
    modal.classList.add('show');
}

// Close Modal
function closeModal() {
    document.getElementById('confirm-modal').classList.remove('show');
}

// Show Toast
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toast.className = `toast ${type}`;
    toastMessage.textContent = message;
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Update Home Stats
function updateHomeStats() {
    const total = students.length;
    const passed = students.filter(s => determineGrade(calculateAverage(s.marks)) !== 'Fail').length;
    const failed = total - passed;
    const classAverage = total > 0 ? 
        students.reduce((sum, s) => sum + calculateAverage(s.marks), 0) / total : 0;
    
    const statNumbers = document.querySelectorAll('.stats .stat-number');
    statNumbers[0].textContent = total;
    statNumbers[1].textContent = passed;
    statNumbers[2].textContent = failed;
    statNumbers[3].textContent = classAverage.toFixed(1) + '%';
}

// Animate Counters
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number[data-target]');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };
        
        updateCounter();
    });
}

// Update Dashboard
function updateDashboard() {
    const total = students.length;
    const passed = students.filter(s => determineGrade(calculateAverage(s.marks)) !== 'Fail').length;
    const failed = total - passed;
    
    const averages = students.map(s => calculateAverage(s.marks));
    const highest = Math.max(...averages, 0);
    const lowest = Math.min(...averages, 0);
    const classAverage = total > 0 ? averages.reduce((a, b) => a + b, 0) / total : 0;
    
    // Update stats
    document.getElementById('dash-total').textContent = total;
    document.getElementById('dash-passed').textContent = passed;
    document.getElementById('dash-failed').textContent = failed;
    document.getElementById('dash-highest').textContent = highest.toFixed(1);
    document.getElementById('dash-lowest').textContent = lowest.toFixed(1);
    document.getElementById('dash-class-avg').textContent = classAverage.toFixed(1) + '%';
    
    // Render charts
    renderGradeChart();
    renderPassFailChart(passed, failed);
    renderSubjectChart();
}

// Render Grade Distribution Chart
function renderGradeChart() {
    const canvas = document.getElementById('grade-chart');
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Count grades
    const gradeCounts = {
        'A+': 0,
        'A': 0,
        'B': 0,
        'C': 0,
        'D': 0,
        'Fail': 0
    };
    
    students.forEach(s => {
        const grade = determineGrade(calculateAverage(s.marks));
        gradeCounts[grade]++;
    });
    
    // Draw pie chart
    const colors = {
        'A+': '#22c55e',
        'A': '#10b981',
        'B': '#f59e0b',
        'C': '#f97316',
        'D': '#ef4444',
        'Fail': '#dc2626'
    };
    
    const total = students.length;
    if (total === 0) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    let startAngle = 0;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 40;
    
    for (const [grade, count] of Object.entries(gradeCounts)) {
        if (count === 0) continue;
        
        const sliceAngle = (count / total) * 2 * Math.PI;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = colors[grade];
        ctx.fill();
        
        // Draw legend
        const legendX = 20;
        const legendY = 20 + Object.keys(gradeCounts).indexOf(grade) * 25;
        ctx.fillStyle = colors[grade];
        ctx.fillRect(legendX, legendY, 15, 15);
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${grade}: ${count}`, legendX + 25, legendY + 12);
        
        startAngle += sliceAngle;
    }
}

// Render Pass/Fail Chart
function renderPassFailChart(passed, failed) {
    const canvas = document.getElementById('pass-fail-chart');
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const total = passed + failed;
    if (total === 0) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    const barWidth = 80;
    const maxHeight = canvas.height - 60;
    const passedHeight = (passed / total) * maxHeight;
    const failedHeight = (failed / total) * maxHeight;
    
    const passedX = canvas.width / 2 - barWidth - 20;
    const failedX = canvas.width / 2 + 20;
    const baseY = canvas.height - 30;
    
    // Draw passed bar
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(passedX, baseY - passedHeight, barWidth, passedHeight);
    
    // Draw failed bar
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(failedX, baseY - failedHeight, barWidth, failedHeight);
    
    // Draw labels
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Passed', passedX + barWidth / 2, baseY + 20);
    ctx.fillText('Failed', failedX + barWidth / 2, baseY + 20);
    
    // Draw values
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(passed, passedX + barWidth / 2, baseY - passedHeight - 10);
    ctx.fillText(failed, failedX + barWidth / 2, baseY - failedHeight - 10);
}

// Render Subject Average Chart
function renderSubjectChart() {
    const canvas = document.getElementById('subject-chart');
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate subject averages
    const subjectAverages = [0, 0, 0, 0, 0];
    const subjectCounts = [0, 0, 0, 0, 0];
    
    students.forEach(s => {
        s.marks.forEach((mark, i) => {
            if (mark > 0) {
                subjectAverages[i] += mark;
                subjectCounts[i]++;
            }
        });
    });
    
    for (let i = 0; i < 5; i++) {
        if (subjectCounts[i] > 0) {
            subjectAverages[i] /= subjectCounts[i];
        }
    }
    
    // Draw line chart
    const padding = 50;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;
    
    // Draw axes
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-color');
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();
    
    // Draw Y-axis labels
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary');
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 100; i += 20) {
        const y = canvas.height - padding - (i / 100) * chartHeight;
        ctx.fillText(i, padding - 10, y + 4);
        
        // Draw grid line
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-color');
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvas.width - padding, y);
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
    
    // Draw X-axis labels
    ctx.textAlign = 'center';
    for (let i = 0; i < 5; i++) {
        const x = padding + (i / 4) * chartWidth;
        ctx.fillText(`Sub ${i + 1}`, x, canvas.height - padding + 20);
    }
    
    // Draw line
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    for (let i = 0; i < 5; i++) {
        const x = padding + (i / 4) * chartWidth;
        const y = canvas.height - padding - (subjectAverages[i] / 100) * chartHeight;
        
        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }
    
    ctx.stroke();
    
    // Draw points
    ctx.fillStyle = '#2563eb';
    for (let i = 0; i < 5; i++) {
        const x = padding + (i / 4) * chartWidth;
        const y = canvas.height - padding - (subjectAverages[i] / 100) * chartHeight;
        
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, 2 * Math.PI);
        ctx.fill();
    }
}

// Export to CSV
function exportToCSV() {
    if (students.length === 0) {
        showToast('No records to export', 'error');
        return;
    }
    
    const headers = ['Roll Number', 'Name', 'Department', 'Subject 1', 'Subject 2', 'Subject 3', 'Subject 4', 'Subject 5', 'Average', 'Grade', 'Status'];
    
    const rows = students.map(s => {
        const average = calculateAverage(s.marks);
        const grade = determineGrade(average);
        const passed = grade !== 'Fail';
        
        return [
            s.rollNumber,
            s.name,
            s.department,
            ...s.marks,
            average.toFixed(2),
            grade,
            passed ? 'Pass' : 'Fail'
        ];
    });
    
    const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', 'student_records.csv');
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Records exported successfully');
}

// Print Records
function printRecords() {
    window.print();
}

// Handle Scroll
function handleScroll() {
    const scrollTop = document.getElementById('scroll-top');
    if (window.scrollY > 300) {
        scrollTop.classList.add('show');
    } else {
        scrollTop.classList.remove('show');
    }
}

// Initialize Scroll to Top
function initializeScrollToTop() {
    document.getElementById('scroll-top').addEventListener('click', scrollToTop);
}

// Scroll to Top
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Initialize Keyboard Shortcuts
function initializeKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        // Alt + H - Home
        if (e.altKey && e.key === 'h') {
            e.preventDefault();
            navigateTo('home');
        }
        
        // Alt + A - Add Student
        if (e.altKey && e.key === 'a') {
            e.preventDefault();
            navigateTo('add-student');
        }
        
        // Alt + R - Records
        if (e.altKey && e.key === 'r') {
            e.preventDefault();
            navigateTo('records');
        }
        
        // Alt + D - Dashboard
        if (e.altKey && e.key === 'd') {
            e.preventDefault();
            navigateTo('dashboard');
        }
        
        // Alt + T - Toggle Theme
        if (e.altKey && e.key === 't') {
            e.preventDefault();
            toggleTheme();
        }
        
        // Escape - Close modal
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}

// Close modal when clicking outside
document.getElementById('confirm-modal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});
