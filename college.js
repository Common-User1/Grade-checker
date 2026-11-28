// College script: connects the page to the grade functions

// List of saved students
let students = [];

// Current sort column and direction
let sortColumn = "";
let sortDirection = "asc";

// ID of the student being edited (empty means not editing)
let editingId = "";

// Add a new subject row
function addSubjectRow() {
  let container = document.getElementById("subjects");

  let row = document.createElement("div");
  row.className = "subject-row";

  row.innerHTML =
    '<input type="text" class="subject-name" placeholder="Subject">' +
    '<input type="number" class="subject-units" placeholder="Units" value="3" min="1">' +
    '<input type="number" class="subject-midterm" placeholder="Midterm">' +
    '<input type="number" class="subject-final" placeholder="Final Term">' +
    '<button type="button" class="remove-btn">X</button>';

  row.querySelector(".remove-btn").addEventListener("click", function () {
    row.remove();
  });

  container.appendChild(row);
}

// Read the inputs and check the grades
function checkGrades() {
  let result = document.getElementById("result");

  let name = document.getElementById("studentName").value.trim();
  let nameBoxes = document.querySelectorAll(".subject-name");
  let unitBoxes = document.querySelectorAll(".subject-units");
  let midtermBoxes = document.querySelectorAll(".subject-midterm");
  let finalBoxes = document.querySelectorAll(".subject-final");

  let midterms = [];
  let finals = [];
  let units = [];
  let subjectList = [];
  let subjectData = [];
  let hasEmpty = name === "";

  for (let i = 0; i < midtermBoxes.length; i++) {
    if (midtermBoxes[i].value === "" || finalBoxes[i].value === "" || unitBoxes[i].value === "") {
      hasEmpty = true;
    }

    let midterm = Number(midtermBoxes[i].value);
    let finalTerm = Number(finalBoxes[i].value);
    let unit = Number(unitBoxes[i].value);

    midterms.push(midterm);
    finals.push(finalTerm);
    units.push(unit);

    let subjectName = nameBoxes[i].value.trim();
    if (subjectName === "") {
      subjectName = "Subject " + (i + 1);
    }

    subjectList.push(subjectName + " (" + unit + "u): MT " + midterm + ", FT " + finalTerm);
    subjectData.push({ name: subjectName, units: unit, midterm: midterm, finalTerm: finalTerm });
  }

  if (hasEmpty || midterms.length === 0) {
    result.innerHTML = "Error: please fill in all the boxes";
    result.className = "failed";
    return null;
  }

  if (!isValid(midterms) || !isValid(finals)) {
    result.innerHTML = "Error: grades must be from 0 to 100";
    result.className = "failed";
    return null;
  }

  for (let i = 0; i < units.length; i++) {
    if (units[i] <= 0) {
      result.innerHTML = "Error: units must be more than 0";
      result.className = "failed";
      return null;
    }
  }

  let midtermGwa = roundTwo(computeWeightedAverage(midterms, units));
  let finalGwa = roundTwo(computeWeightedAverage(finals, units));
  let overallGwa = roundTwo((midtermGwa + finalGwa) / 2);

  let midtermEq = getEquivalent(midtermGwa);
  let finalEq = getEquivalent(finalGwa);
  let overallEq = getEquivalent(overallGwa);

  let remark = getRemark(overallGwa);

  result.innerHTML =
    "Name: " + escapeHtml(name) + "<br>" +
    "Midterm GWA: " + midtermGwa.toFixed(2) + " (" + midtermEq.toFixed(2) + ")<br>" +
    "Final Term GWA: " + finalGwa.toFixed(2) + " (" + finalEq.toFixed(2) + ")<br>" +
    "Overall GWA: " + overallGwa.toFixed(2) + " (" + overallEq.toFixed(2) + ")<br>" +
    "Remark: " + remark;

  if (remark === "Passed") {
    result.className = "passed";
  } else {
    result.className = "failed";
  }

  return {
    name: name,
    subjects: subjectList.join("; "),
    subjectData: subjectData,
    midtermGwa: midtermGwa.toFixed(2),
    midtermEq: midtermEq.toFixed(2),
    finalGwa: finalGwa.toFixed(2),
    finalEq: finalEq.toFixed(2),
    average: overallGwa.toFixed(2),
    equivalent: overallEq.toFixed(2),
    remark: remark
  };
}

// Save the current student to the list
function saveStudent() {
  let student = checkGrades();

  if (student === null) {
    return;
  }

  let now = nowIso();
  let message = "Student saved.";

  if (editingId === "") {
    student.id = createId();
    student.createdAt = now;
    student.updatedAt = now;
    students.push(student);
  } else {
    let index = findRecordIndex(students, editingId);

    if (index === -1) {
      let result = document.getElementById("result");
      result.innerHTML = "Error: this student could not be found. It may have been deleted.";
      result.className = "failed";
      return;
    }

    let old = students[index];
    student.id = old.id;
    student.createdAt = old.createdAt;
    student.updatedAt = now;
    students[index] = student;
    message = "Student updated.";
  }

  saveToStorage();
  clearAll();
  showStudents();

  let result = document.getElementById("result");
  result.innerHTML = message;
  result.className = "passed";
}

// Clear all inputs and the result
function clearAll() {
  stopEditing();

  document.getElementById("studentName").value = "";

  document.getElementById("subjects").innerHTML = "";
  addSubjectRow();
  addSubjectRow();
  addSubjectRow();

  let result = document.getElementById("result");
  result.innerHTML = "";
  result.className = "";
}

// Go back to normal mode (not editing)
function stopEditing() {
  editingId = "";
  document.getElementById("saveBtn").textContent = "Save Student";
  document.getElementById("cancelEditBtn").classList.add("hidden");
}

// Show all saved students in the table
function showStudents() {
  let body = document.getElementById("studentsBody");
  body.innerHTML = "";

  let shown = 0;

  for (let i = 0; i < students.length; i++) {
    let s = students[i];

    if (!matchesFilter(s)) {
      continue;
    }

    shown = shown + 1;

    let row = document.createElement("tr");

    let badgeClass = "badge-failed";
    if (s.remark === "Passed") {
      badgeClass = "badge-passed";
    }

    let midtermText = "-";
    let finalText = "-";
    if (s.midtermGwa) {
      midtermText = s.midtermGwa + " (" + s.midtermEq + ")";
      finalText = s.finalGwa + " (" + s.finalEq + ")";
    }

    let overallText = s.average;
    if (s.equivalent) {
      overallText = s.average + " (" + s.equivalent + ")";
    }

    row.innerHTML =
      "<td>" + escapeHtml(s.name) + "</td>" +
      "<td>" + escapeHtml(s.subjects) + "</td>" +
      "<td>" + midtermText + "</td>" +
      "<td>" + finalText + "</td>" +
      "<td>" + overallText + "</td>" +
      '<td><span class="badge ' + badgeClass + '">' + s.remark + "</span></td>" +
      '<td><button type="button" class="edit-btn">Edit</button> ' +
      '<button type="button" class="delete-btn">Delete</button></td>';

    row.querySelector(".edit-btn").addEventListener("click", function () {
      editStudent(s.id);
    });

    row.querySelector(".delete-btn").addEventListener("click", function () {
      deleteStudent(s.id);
    });

    body.appendChild(row);
  }

  if (shown === 0) {
    let emptyRow = document.createElement("tr");
    emptyRow.innerHTML = '<td colspan="7" class="empty-message">No students found.</td>';
    body.appendChild(emptyRow);
  }

  showSummary();
}

// Check if a student matches the search and filter
function matchesFilter(student) {
  let search = document.getElementById("searchBox").value.toLowerCase();
  let filter = document.getElementById("filterSelect").value;

  let nameMatches = student.name.toLowerCase().includes(search);
  let remarkMatches = filter === "all" || student.remark === filter;

  return nameMatches && remarkMatches;
}

// Save the students list in the browser
function saveToStorage() {
  localStorage.setItem("students", JSON.stringify(students));
}

// Load the saved students when the page opens
function loadFromStorage() {
  let saved = localStorage.getItem("students");

  if (saved === null) {
    return;
  }

  try {
    let data = JSON.parse(saved);

    if (!Array.isArray(data)) {
      throw new Error("Saved data is not a list");
    }

    students = data;
  } catch (error) {
    students = [];

    let result = document.getElementById("result");
    result.innerHTML = "Warning: the saved students could not be read, so the list starts empty.";
    result.className = "failed";
  }
}

// Give old records an ID and dates if they do not have them yet
function addMissingFields() {
  let changed = false;
  let now = nowIso();

  for (let i = 0; i < students.length; i++) {
    if (!students[i].id) {
      students[i].id = createId();
      changed = true;
    }

    if (!students[i].createdAt) {
      students[i].createdAt = now;
      changed = true;
    }

    if (!students[i].updatedAt) {
      students[i].updatedAt = students[i].createdAt;
      changed = true;
    }
  }

  if (changed) {
    saveToStorage();
  }
}

// Show the class summary
function showSummary() {
  let total = students.length;
  let sum = 0;
  let passed = 0;
  let failed = 0;
  let topName = "-";
  let topAverage = -1;

  for (let i = 0; i < students.length; i++) {
    let average = Number(students[i].average);

    sum = sum + average;

    if (students[i].remark === "Passed") {
      passed = passed + 1;
    } else {
      failed = failed + 1;
    }

    if (average > topAverage) {
      topAverage = average;
      topName = students[i].name;
    }
  }

  let classAverage = 0;
  if (total > 0) {
    classAverage = sum / total;
  }

  document.getElementById("totalStudents").textContent = total;
  if (total > 0) {
    document.getElementById("classAverage").textContent =
      classAverage.toFixed(2) + " (" + getEquivalent(classAverage).toFixed(2) + ")";
  } else {
    document.getElementById("classAverage").textContent = "0";
  }
  document.getElementById("passedCount").textContent = passed;
  document.getElementById("failedCount").textContent = failed;
  document.getElementById("topStudent").textContent = topName;
}

// Sort the students list by a column
function sortStudents(column) {
  if (editingId !== "") {
    clearAll();
  }

  if (sortColumn === column) {
    if (sortDirection === "asc") {
      sortDirection = "desc";
    } else {
      sortDirection = "asc";
    }
  } else {
    sortColumn = column;
    sortDirection = "asc";
  }

  students.sort(function (a, b) {
    let first = a[column];
    let second = b[column];

    if (column === "average" || column === "midtermGwa" || column === "finalGwa") {
      first = Number(first) || 0;
      second = Number(second) || 0;
    } else {
      first = String(first).toLowerCase();
      second = String(second).toLowerCase();
    }

    let order = 0;
    if (first < second) {
      order = -1;
    } else if (first > second) {
      order = 1;
    }

    if (sortDirection === "desc") {
      order = -order;
    }

    return order;
  });

  showStudents();
  showArrows();
}

// Show the sort arrow on the active column
function showArrows() {
  let headings = document.querySelectorAll("th.sortable");

  for (let i = 0; i < headings.length; i++) {
    let arrow = headings[i].querySelector(".arrow");

    if (headings[i].dataset.column === sortColumn) {
      if (sortDirection === "asc") {
        arrow.textContent = "\u25B2";
      } else {
        arrow.textContent = "\u25BC";
      }
    } else {
      arrow.textContent = "";
    }
  }
}

// Delete one student from the list
function deleteStudent(id) {
  if (editingId !== "") {
    clearAll();
  }

  let index = findRecordIndex(students, id);

  if (index === -1) {
    return;
  }

  students.splice(index, 1);
  saveToStorage();
  showStudents();
}

// Load a saved student into the form so it can be edited
function editStudent(id) {
  let index = findRecordIndex(students, id);

  if (index === -1) {
    return;
  }

  let s = students[index];

  if (!s.subjectData || s.subjectData.length === 0 || s.subjectData[0].midterm === undefined) {
    alert("This student was saved in an older version and cannot be edited. Please delete and add again.");
    return;
  }

  editingId = id;

  document.getElementById("studentName").value = s.name;
  document.getElementById("subjects").innerHTML = "";

  for (let i = 0; i < s.subjectData.length; i++) {
    addSubjectRow();

    let rows = document.querySelectorAll(".subject-row");
    let row = rows[rows.length - 1];

    row.querySelector(".subject-name").value = s.subjectData[i].name;
    row.querySelector(".subject-units").value = s.subjectData[i].units;
    row.querySelector(".subject-midterm").value = s.subjectData[i].midterm;
    row.querySelector(".subject-final").value = s.subjectData[i].finalTerm;
  }

  document.getElementById("saveBtn").textContent = "Update Student";
  document.getElementById("cancelEditBtn").classList.remove("hidden");
  document.getElementById("result").innerHTML = "";
  document.getElementById("result").className = "";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Delete all saved students
function clearStudents() {
  if (confirm("Delete all saved students?")) {
    if (editingId !== "") {
      clearAll();
    }

    students = [];
    saveToStorage();
    showStudents();
  }
}

document.getElementById("checkBtn").addEventListener("click", checkGrades);
document.getElementById("clearBtn").addEventListener("click", clearAll);
document.getElementById("saveBtn").addEventListener("click", saveStudent);

document.getElementById("addSubjectBtn").addEventListener("click", addSubjectRow);

// Start with 3 subject rows
addSubjectRow();
addSubjectRow();
addSubjectRow();

// Load and show the saved students
loadFromStorage();
addMissingFields();
showStudents();

document.getElementById("clearStudentsBtn").addEventListener("click", clearStudents);
document.getElementById("cancelEditBtn").addEventListener("click", clearAll);
document.getElementById("searchBox").addEventListener("input", showStudents);
document.getElementById("filterSelect").addEventListener("change", showStudents);

let sortHeadings = document.querySelectorAll("th.sortable");

for (let i = 0; i < sortHeadings.length; i++) {
  sortHeadings[i].addEventListener("click", function () {
    sortStudents(sortHeadings[i].dataset.column);
  });
}