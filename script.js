
const form = document.getElementById("assignmentForm");
const assignmentList = document.getElementById("assignmentList");

const titleInput = document.getElementById("title");
const subjectInput = document.getElementById("subject");
const facultyInput = document.getElementById("faculty");
const dueDateInput = document.getElementById("dueDate");
const priorityInput = document.getElementById("priority");
const statusInput = document.getElementById("status");
const descriptionInput = document.getElementById("description");

let assignments = JSON.parse(
    localStorage.getItem("studentAssignments")
) || [];

let editingId = null;

// Save assignments in browser storage
function saveData() {
    localStorage.setItem(
        "studentAssignments",
        JSON.stringify(assignments)
    );
}

// Determine actual assignment status
function getStatus(assignment) {
    if (assignment.status === "Submitted") {
        return "Submitted";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadline = new Date(
        assignment.dueDate + "T00:00:00"
    );

    if (deadline < today) {
        return "Overdue";
    }

    return "Pending";
}

// Add or update assignment
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const assignment = {
        id: editingId || Date.now(),
        title: titleInput.value.trim(),
        subject: subjectInput.value,
        faculty: facultyInput.value.trim(),
        dueDate: dueDateInput.value,
        priority: priorityInput.value,
        status: statusInput.value,
        description: descriptionInput.value.trim()
    };

    if (!assignment.title || !assignment.subject ||
        !assignment.faculty || !assignment.dueDate) {
        alert("Please fill all required fields.");
        return;
    }

    if (editingId !== null) {
        assignments = assignments.map(item =>
            item.id === editingId ? assignment : item
        );

        alert("Assignment updated successfully!");
    } else {
        assignments.push(assignment);
        alert("Assignment added successfully!");
    }

    saveData();
    form.reset();
    resetEdit();
    renderAssignments();
});

// Display assignments
function renderAssignments() {
    assignmentList.innerHTML = "";

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const statusFilter = document.getElementById("filterStatus").value;
    const subjectFilter = document.getElementById("filterSubject").value;

    const filtered = assignments.filter(item => {
        const currentStatus = getStatus(item);

        const matchesSearch =
            item.title.toLowerCase().includes(search) ||
            item.subject.toLowerCase().includes(search) ||
            item.faculty.toLowerCase().includes(search);

        const matchesStatus =
            statusFilter === "All" || currentStatus === statusFilter;

        const matchesSubject =
            subjectFilter === "All" || item.subject === subjectFilter;

        return matchesSearch && matchesStatus && matchesSubject;
    });

    if (filtered.length === 0) {
        assignmentList.innerHTML =
            '<p class="empty-message">No matching assignments found.</p>';
    }

    filtered.forEach(item => {
        const currentStatus = getStatus(item);

        const card = document.createElement("div");
        card.className = "assignment-card";

        const heading = document.createElement("h3");
        heading.textContent = item.title;

        const subject = document.createElement("p");
        subject.textContent = "Subject: " + item.subject;

        const faculty = document.createElement("p");
        faculty.textContent = "Faculty: " + item.faculty;

        const date = document.createElement("p");
        date.textContent = "Due Date: " + item.dueDate;

        const description = document.createElement("p");
        description.textContent =
            "Description: " + (item.description || "Not provided");

        const statusBadge = document.createElement("span");
        statusBadge.className =
            "badge " + currentStatus.toLowerCase();
        statusBadge.textContent = currentStatus;

        const priorityBadge = document.createElement("span");
        priorityBadge.className = "badge priority";
        priorityBadge.textContent = item.priority + " Priority";

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editAssignment(item.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteAssignment(item.id));

        actions.append(editButton, deleteButton);

        if (item.status !== "Submitted") {
            const completeButton = document.createElement("button");
            completeButton.className = "complete-btn";
            completeButton.textContent = "Mark Submitted";
            completeButton.addEventListener(
                "click",
                () => markSubmitted(item.id)
            );
            actions.appendChild(completeButton);
        }

        card.append(
            heading,
            subject,
            faculty,
            date,
            description,
            statusBadge,
            priorityBadge,
            actions
        );

        assignmentList.appendChild(card);
    });

    updateDashboard();
}

// Edit assignment
function editAssignment(id) {
    const item = assignments.find(a => a.id === id);

    if (!item) return;

    editingId = id;

    titleInput.value = item.title;
    subjectInput.value = item.subject;
    facultyInput.value = item.faculty;
    dueDateInput.value = item.dueDate;
    priorityInput.value = item.priority;
    statusInput.value = item.status;
    descriptionInput.value = item.description;

    document.getElementById("formHeading").textContent =
        "Edit Assignment";

    document.getElementById("saveButton").textContent =
        "Update Assignment";

    document.getElementById("cancelEdit").hidden = false;

    document.getElementById("add-section").scrollIntoView({
        behavior: "smooth"
    });
}

// Cancel editing
function resetEdit() {
    editingId = null;

    document.getElementById("formHeading").textContent =
        "Add New Assignment";

    document.getElementById("saveButton").textContent =
        "Add Assignment";

    document.getElementById("cancelEdit").hidden = true;
}

document.getElementById("cancelEdit").addEventListener("click", () => {
    form.reset();
    resetEdit();
});

// Delete assignment
function deleteAssignment(id) {
    if (!confirm("Are you sure you want to delete this assignment?")) {
        return;
    }

    assignments = assignments.filter(item => item.id !== id);

    saveData();
    renderAssignments();

    alert("Assignment deleted successfully!");
}

// Mark assignment as submitted
function markSubmitted(id) {
    assignments = assignments.map(item => {
        if (item.id === id) {
            return {...item, status: "Submitted"};
        }
        return item;
    });

    saveData();
    renderAssignments();

    alert("Assignment marked as submitted!");
}

// Update dashboard statistics
function updateDashboard() {
    const total = assignments.length;

    const pending = assignments.filter(
        a => getStatus(a) === "Pending"
    ).length;

    const submitted = assignments.filter(
        a => getStatus(a) === "Submitted"
    ).length;

    const overdue = assignments.filter(
        a => getStatus(a) === "Overdue"
    ).length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("submittedCount").textContent = submitted;
    document.getElementById("overdueCount").textContent = overdue;

    const percentage = total === 0
        ? 0
        : Math.round((submitted / total) * 100);

    document.getElementById("progressText").textContent =
        percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";

    document.getElementById("progressMessage").textContent =
        total === 0
            ? "Start adding your assignments!"
            : percentage + "% of your assignments completed.";
}

// Search and filter events
document.getElementById("searchInput").addEventListener(
    "input", renderAssignments
);

document.getElementById("filterStatus").addEventListener(
    "change", renderAssignments
);

document.getElementById("filterSubject").addEventListener(
    "change", renderAssignments
);

// Initial display
renderAssignments();
