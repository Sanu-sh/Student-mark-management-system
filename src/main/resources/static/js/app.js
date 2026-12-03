
const API = '/api/v1/marks';

let allMarks = [];

const $ = id => document.getElementById(id);


// ========================================
// VALIDATION FUNCTIONS
// ========================================

// Student name: alphabets, spaces, hyphens and apostrophes only
function validStudentName(value) {
    return /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/.test(value.trim());
}

// Subject: letters and common subject-name punctuation.
// Numbers are never allowed.
function validSubject(value) {
    return /^[A-Za-z][A-Za-z &.+#()/-]*$/.test(value.trim());
}

// Marks: whole numbers from 0 to 100
function validMarks(value) {
    return value !== '' &&
        Number.isInteger(Number(value)) &&
        Number(value) >= 0 &&
        Number(value) <= 100;
}

// Validate all student fields before database submission
function validateStudentPayload(payload) {

    if (!validStudentName(payload.studentName)) {
        throw new Error(
            'Invalid student name! Enter alphabets only. Numbers are not allowed.'
        );
    }

    if (!validSubject(payload.subject)) {
        throw new Error(
            'Invalid subject! Enter a valid subject name without numbers.'
        );
    }

    if (!validMarks(String(payload.marks))) {
        throw new Error(
            'Marks must be a whole number between 0 and 100.'
        );
    }

    if (!payload.examDate) {
        throw new Error('Please select an examination date.');
    }

    return true;
}


// ========================================
// GRADE CALCULATION
// ========================================

function gradeFor(m) {
    if (m >= 75) return ['Distinction', 'grade-distinction'];
    if (m >= 60) return ['First Class', 'grade-first'];
    if (m >= 50) return ['Second Class', 'grade-second'];
    if (m >= 35) return ['Pass', 'grade-pass'];
    return ['Needs Improvement', 'grade-low'];
}


// ========================================
// HTML SECURITY
// ========================================

function escapeHtml(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}


// ========================================
// ALERT MESSAGE
// ========================================

function showAlert(message, type = 'success', target = 'alertArea') {

    if (!$ (target)) return;

    $(target).innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${escapeHtml(message)}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}


// ========================================
// API REQUEST
// ========================================

async function request(url, options = {}) {

    const response = await fetch(url, {
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        },
        ...options
    });

    if (response.status === 204) return null;

    const data = await response.json().catch(() => null);

    if (!response.ok) {

        const msg = data?.messages
            ? Object.values(data.messages).join(', ')
            : (data?.message || data?.error || 'Request failed');

        throw new Error(msg);
    }

    return data;
}


// ========================================
// DASHBOARD STATISTICS
// ========================================

function renderStats(rows) {

    const n = rows.length;

    const avg = n
        ? rows.reduce((s, r) => s + r.marks, 0) / n
        : 0;

    if ($('totalCount')) {
        $('totalCount').textContent = n;
    }

    if ($('averageMarks')) {
        $('averageMarks').textContent = avg.toFixed(1) + '%';
    }

    if ($('distinctionCount')) {
        $('distinctionCount').textContent =
            rows.filter(r => r.marks >= 75).length;
    }

    if ($('passRate')) {
        $('passRate').textContent =
            (n ? rows.filter(r => r.marks >= 35).length / n * 100 : 0)
                .toFixed(0) + '%';
    }
}


// ========================================
// RENDER STUDENT TABLE
// ========================================

function renderRows(rows, target = 'marksTable') {

    const table = $(target);

    if (!table) return;

    if (!rows.length) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-secondary py-4">
                    No matching records found.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = rows.map(r => {

        const [g, c] = gradeFor(r.marks);

        return `
            <tr>
                <td class="text-secondary">#${r.studentId}</td>

                <td class="fw-semibold">
                    ${escapeHtml(r.studentName)}
                </td>

                <td>${escapeHtml(r.subject)}</td>

                <td class="fw-bold">${r.marks}/100</td>

                <td>
                    <span class="grade ${c}">${g}</span>
                </td>

                <td>${escapeHtml(r.examDate)}</td>

                <td>
                    <a class="btn btn-sm btn-outline-primary me-1"
                       href="/edit.html?id=${r.studentId}">
                       Edit
                    </a>

                    <a class="btn btn-sm btn-outline-danger"
                       href="/delete-confirm.html?id=${r.studentId}">
                       Delete
                    </a>
                </td>
            </tr>
        `;

    }).join('');
}


// ========================================
// DASHBOARD FILTER
// ========================================

function render() {

    renderStats(allMarks);

    if (!$('searchInput') || !$('gradeFilter')) return;

    const q = $('searchInput').value.toLowerCase();

    const g = $('gradeFilter').value;

    const rows = allMarks.filter(r =>
        (
            r.studentName.toLowerCase().includes(q) ||
            r.subject.toLowerCase().includes(q)
        ) &&
        (!g || gradeFor(r.marks)[0] === g)
    );

    renderRows(rows);

    if ($('recordCount')) {
        $('recordCount').textContent =
            `Showing ${rows.length} of ${allMarks.length} records`;
    }
}


// ========================================
// LOAD STUDENT RECORDS
// ========================================

async function loadMarks() {

    try {

        allMarks = await request(API);

        render();

    } catch (e) {

        showAlert(e.message, 'danger');

        if ($('marksTable')) {
            $('marksTable').innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-danger">
                        Could not load records. Check that Spring Boot and MySQL are running.
                    </td>
                </tr>
            `;
        }
    }
}


if ($('searchInput')) {
    $('searchInput').addEventListener('input', render);
}

if ($('gradeFilter')) {
    $('gradeFilter').addEventListener('change', render);
}

if ($('resetFilters')) {
    $('resetFilters').addEventListener('click', () => {
        $('searchInput').value = '';
        $('gradeFilter').value = '';
        render();
    });
}


// ========================================
// URL PARAMETERS
// ========================================

const params = new URLSearchParams(location.search);

const selectedId = params.get('id');


if (params.get('deleted') === '1') {
    window.addEventListener('DOMContentLoaded', () => {
        showAlert('Student record deleted successfully.');
    });
}

if (params.get('saved')) {
    window.addEventListener('DOMContentLoaded', () => {

        showAlert(
            params.get('saved') === 'updated'
                ? 'Student record updated successfully.'
                : 'Student record added successfully.'
        );

    });
}


// ========================================
// LOAD RECORD FOR EDITING
// ========================================

async function loadFormRecord() {

    try {

        if (!selectedId) {
            throw new Error(
                'Student ID is missing. Open Edit from the Student Records page.'
            );
        }

        const r = await request(
            `${API}/${encodeURIComponent(selectedId)}`
        );

        $('studentId').value = r.studentId;
        $('studentName').value = r.studentName;
        $('subject').value = r.subject;
        $('marks').value = r.marks;
        $('examDate').value = r.examDate;

        if ($('formHeading')) {
            $('formHeading').textContent =
                `Update record #${r.studentId}`;
        }

        if ($('saveBtn')) {
            $('saveBtn').innerHTML =
                '<i class="bi bi-check2-circle me-1"></i>Update student';
        }

    } catch (e) {

        showAlert(e.message, 'danger');

        if ($('saveBtn')) {
            $('saveBtn').disabled = true;
        }
    }
}


// ========================================
// ADD AND UPDATE STUDENT
// ========================================

if ($('studentPageForm')) {

    const isEdit = location.pathname.endsWith('/edit.html');

    if (isEdit) {
        loadFormRecord();
    }

    $('studentPageForm').addEventListener('submit', async e => {

        e.preventDefault();

        // Read all values
        const id = $('studentId').value;

        const payload = {
            studentName: $('studentName').value.trim(),
            subject: $('subject').value.trim(),
            marks: Number($('marks').value),
            examDate: $('examDate').value
        };

        // IMPORTANT:
        // Stop here if any field is invalid.
        // No POST or PUT request will be sent.

        try {

            validateStudentPayload(payload);

        } catch (err) {

            showAlert(err.message, 'danger');

            return;
        }

        // Only valid records reach this section.

        $('saveBtn').disabled = true;

        try {

            await request(
                id ? `${API}/${encodeURIComponent(id)}` : API,
                {
                    method: id ? 'PUT' : 'POST',
                    body: JSON.stringify(payload)
                }
            );

            location.href =
                '/students.html?saved=' + (id ? 'updated' : 'added');

        } catch (err) {

            showAlert(err.message, 'danger');

            $('saveBtn').disabled = false;
        }

    });

}


// ========================================
// DELETE CONFIRMATION
// ========================================

async function loadDeleteRecord() {

    try {

        if (!selectedId) {
            throw new Error(
                'Student ID is missing. Open Delete from the Student Records page.'
            );
        }

        const r = await request(
            `${API}/${encodeURIComponent(selectedId)}`
        );

        $('deleteDetails').innerHTML = `
            <div class="row g-2">

                <div class="col-sm-6">
                    <small class="text-secondary">Student ID</small>
                    <div class="fw-semibold">#${r.studentId}</div>
                </div>

                <div class="col-sm-6">
                    <small class="text-secondary">Student name</small>
                    <div class="fw-semibold">${escapeHtml(r.studentName)}</div>
                </div>

                <div class="col-sm-6">
                    <small class="text-secondary">Subject</small>
                    <div>${escapeHtml(r.subject)}</div>
                </div>

                <div class="col-sm-6">
                    <small class="text-secondary">Marks</small>
                    <div>${r.marks}/100</div>
                </div>

                <div class="col-sm-6">
                    <small class="text-secondary">Exam date</small>
                    <div>${escapeHtml(r.examDate)}</div>
                </div>

            </div>
        `;

        $('confirmDeleteBtn').disabled = false;

    } catch (e) {

        showAlert(e.message, 'danger', 'deleteAlert');
    }
}


if ($('confirmDeleteBtn')) {

    loadDeleteRecord();

    $('confirmDeleteBtn').addEventListener('click', async () => {

        if (!selectedId) return;

        $('confirmDeleteBtn').disabled = true;

        try {

            await request(
                `${API}/${encodeURIComponent(selectedId)}`,
                { method: 'DELETE' }
            );

            location.href = '/delete.html?deleted=1';

        } catch (e) {

            showAlert(e.message, 'danger', 'deleteAlert');

            $('confirmDeleteBtn').disabled = false;
        }

    });
}


// ========================================
// REPORTS
// ========================================

function showReport(title, rows) {

    if (!$('reportHeading') || !$('reportTable')) return;

    $('reportHeading').textContent = title;

    if ($('reportSub')) {
        $('reportSub').textContent =
            rows.length + ' record' + (rows.length === 1 ? '' : 's') + ' found';
    }

    $('reportTable').innerHTML = rows.length
        ? rows.map((r, i) => {

            const [g, c] = gradeFor(r.marks);

            return `
                <tr>
                    <td class="text-secondary">${i + 1}</td>
                    <td class="fw-semibold">${escapeHtml(r.studentName)}</td>
                    <td>${escapeHtml(r.subject)}</td>
                    <td class="fw-bold">${r.marks}/100</td>
                    <td><span class="grade ${c}">${g}</span></td>
                    <td>${escapeHtml(r.examDate)}</td>
                </tr>
            `;

        }).join('')
        : `
            <tr>
                <td colspan="6" class="text-center text-secondary py-4">
                    No matching records found.
                </td>
            </tr>
        `;
}


if ($('thresholdBtn')) {

    $('thresholdBtn').addEventListener('click', async () => {

        try {

            const n = Number($('thresholdInput').value);

            if (!$('thresholdInput').value || n < 0 || n > 100) {
                throw new Error('Enter minimum marks from 0 to 100.');
            }

            const rows = await request(
                `${API}/reports/threshold?minMarks=${encodeURIComponent(n)}`
            );

            showReport(`Students scoring at least ${n} marks`, rows);

        } catch (e) {
            showAlert(e.message, 'danger');
        }

    });
}


if ($('subjectBtn')) {

    $('subjectBtn').addEventListener('click', async () => {

        try {

            const s = $('subjectInput').value.trim();

            if (!s) {
                throw new Error('Enter a subject name.');
            }

            const rows = await request(
                `${API}/reports/subject?subject=${encodeURIComponent(s)}`
            );

            showReport(`Subject report: ${s}`, rows);

        } catch (e) {
            showAlert(e.message, 'danger');
        }

    });
}


if ($('topBtn')) {

    $('topBtn').addEventListener('click', async () => {

        try {

            const n = Number($('topInput').value);

            if (!Number.isInteger(n) || n < 1) {
                throw new Error('Enter a valid number of students.');
            }

            const rows = await request(
                `${API}/reports/top?limit=${encodeURIComponent(n)}`
            );

            showReport(`Top ${n} scorers`, rows);

        } catch (e) {
            showAlert(e.message, 'danger');
        }

    });
}


if ($('showAllBtn')) {

    $('showAllBtn').addEventListener('click', () => {

        $('reportHeading').textContent = 'Your report will appear here';

        if ($('reportSub')) {
            $('reportSub').textContent =
                'Choose a report above and click Generate.';
        }

        $('reportTable').innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-secondary py-5">
                    <i class="bi bi-bar-chart fs-2 d-block mb-2"></i>
                    No report generated yet.
                </td>
            </tr>
        `;

    });
}


// ========================================
// EXPORT CSV
// ========================================

function exportCsv() {

    if (!allMarks.length) {
        showAlert('There are no records to export.', 'warning');
        return;
    }

    const rows = [
        ['StudentID', 'StudentName', 'Subject', 'Marks', 'Grade', 'ExamDate'],

        ...allMarks.map(r => [
            r.studentId,
            r.studentName,
            r.subject,
            r.marks,
            gradeFor(r.marks)[0],
            r.examDate
        ])
    ];

    const csv = rows.map(row =>
        row.map(v =>
            `"${String(v ?? '').replace(/"/g, '""')}"`
        ).join(',')
    ).join('\r\n');

    const blob = new Blob([csv], {
        type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;
    a.download = 'student-marks-report.csv';

    a.click();

    URL.revokeObjectURL(url);
}


if ($('exportBtn')) {
    $('exportBtn').addEventListener('click', exportCsv);
}


if ($('marksTable') || $('totalCount')) {
    loadMarks();
}


// ========================================
// SEPARATE UPDATE RECORDS PAGE
// ========================================

async function loadUpdateList() {

    const table = $('updateTable');

    if (!table) return;

    try {

        const rows = await request(API);

        table.innerHTML = rows.length
            ? rows.map(r => `
                <tr>
                    <td>#${r.studentId}</td>

                    <td class="fw-semibold">
                        ${escapeHtml(r.studentName)}
                    </td>

                    <td>${escapeHtml(r.subject)}</td>

                    <td>${r.marks}/100</td>

                    <td>${escapeHtml(r.examDate)}</td>

                    <td>
                        <a class="btn btn-sm btn-outline-primary"
                           href="/edit.html?id=${r.studentId}">
                            <i class="bi bi-pencil-square me-1"></i>
                            Update
                        </a>
                    </td>
                </tr>
            `).join('')
            : `
                <tr>
                    <td colspan="6" class="text-center text-secondary py-4">
                        No student records available.
                    </td>
                </tr>
            `;

    } catch (e) {

        table.innerHTML = `
            <tr>
                <td colspan="6" class="text-danger text-center">
                    ${escapeHtml(e.message)}
                </td>
            </tr>
        `;
    }
}

loadUpdateList();


// ========================================
// SEPARATE DELETE RECORDS PAGE
// ========================================

async function loadDeleteList() {

    const table = $('deleteTable');

    if (!table) return;

    try {

        const rows = await request(API);

        table.innerHTML = rows.length
            ? rows.map(r => `
                <tr>
                    <td>#${r.studentId}</td>

                    <td class="fw-semibold">
                        ${escapeHtml(r.studentName)}
                    </td>

                    <td>${escapeHtml(r.subject)}</td>

                    <td>${r.marks}/100</td>

                    <td>${escapeHtml(r.examDate)}</td>

                    <td>
                        <a class="btn btn-sm btn-outline-danger"
                           href="/delete-confirm.html?id=${r.studentId}">
                            <i class="bi bi-trash3 me-1"></i>
                            Delete
                        </a>
                    </td>
                </tr>
            `).join('')
            : `
                <tr>
                    <td colspan="6" class="text-center text-secondary py-4">
                        No student records available.
                    </td>
                </tr>
            `;

    } catch (e) {

        table.innerHTML = `
            <tr>
                <td colspan="6" class="text-danger text-center">
                    ${escapeHtml(e.message)}
                </td>
            </tr>
        `;
    }
}

loadDeleteList();
