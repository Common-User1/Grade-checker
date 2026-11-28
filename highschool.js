// High School script: connects the page to the grade functions

// List of saved students
let students = [];

// ID of the student being edited (empty means not editing)
let editingId = "";

// Add a new subject row (subject name + four quarters)
function addSubjectRow() {
  let container = document.getElementById("subjects");

  let row = document.createElement("div");
  row.className = "subject-row";

  row.innerHTML =
    '<input type="text" class="subject-name" placeholder="Subject">' +
    '<input type="number" class="quarter" placeholder="Q1">' +
    '<input type="number" class="quarter" placeholder="Q2">' +
    '<input type="number" class="quarter" placeholder="Q3">' +
    '<input type="number" class="quarter" placeholder="Q4">' +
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
  let gradeLevel = document.getElementById("gradeLevel").value;
  let rows = document.querySelectorAll(".subject-row");

  let finalGrades = [];
  let allQuarters = [];
  let subjectList = [];
  let subjectData = [];
  let hasEmpty = name === "";

  for (let i = 0; i < rows.length; i++) {
    let subjectName = rows[i].querySelector(".subject-name").value.trim();
    if (subjectName === "") {
      subjectName = "Subject " + (i + 1);
    }

    let quarterBoxes = rows[i].querySelectorAll(".quarter");
    let quarters = [];

    for (let j = 0; j < quarterBoxes.length; j++) {
      if (quarterBoxes[j].value === "") {
        hasEmpty = true;
      }
      quarters.push(Number(quarterBoxes[j].value));
    }

    allQuarters = allQuarters.concat(quarters);

    let finalGrade = roundTwo(computeAverage(quarters));
    finalGrades.push(finalGrade);

    subjectList.push(subjectName + ": " + finalGrade.toFixed(2));
    subjectData.push({ name: subjectName, quarters: quarters, finalGrade: finalGrade });
  }

  if (hasEmpty || rows.length === 0) {
    result.innerHTML = "Error: please fill in all the boxes";
    result.className = "failed";
    return null;
  }

  if (!isValid(allQuarters)) {
    result.innerHTML = "Error: grades must be from 0 to 100";
    result.className = "failed";
    return null;
  }

  let generalAverage = roundTwo(computeAverage(finalGrades));

  let hasFailing = false;
  for (let i = 0; i < finalGrades.length; i++) {
    if (finalGrades[i] < 75) {
      hasFailing = true;
    }
  }

  let remark = "Passed";
  if (hasFailing) {
    remark = "Failed";
  }

  let honors = getHonors(generalAverage, hasFailing);

  let subjectLines = "";
  for (let i = 0; i < subjectData.length; i++) {
    subjectLines = subjectLines + escapeHtml(subjectData[i].name) + ": " + subjectData[i].finalGrade.toFixed(2) + "<br>";
  }

  result.innerHTML =
    "Name: " + escapeHtml(name) + " (Grade " + gradeLevel + ")<br><br>" +
    "Final grades:<br>" + subjectLines + "<br>" +
    "General Average: " + generalAverage.toFixed(2) + "<br>" +
    "Remark: " + remark + "<br>" +
    "Honors: " + honors;

  if (remark === "Passed") {
    result.className = "passed";
  } else {
    result.className = "failed";
  }

  return {
    name: name,
    gradeLevel: gradeLevel,
    subjects: subjectList.join("; "),
    subjectData: subjectData,
    average: generalAverage.toFixed(2),
    remark: remark,
    honors: honors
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
  document.getElementById("gradeLevel").value = "7";

  document.getElementById("subjects").innerHTML = "";
  for (let i = 0; i < 5; i++) {
    addSubjectRow();
  }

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

    row.innerHTML =
      "<td>" + escapeHtml(s.name) + "</td>" +
      "<td>" + s.gradeLevel + "</td>" +
      "<td>" + escapeHtml(s.subjects) + "</td>" +
      "<td>" + s.average + "</td>" +
      "<td>" + s.honors + "</td>" +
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
    let message = "No students found.";
    if (students.length === 0) {
      message = "No students saved yet.";
    }

    let emptyRow = document.createElement("tr");
    emptyRow.innerHTML = '<td colspan="7" class="empty-message">' + message + "</td>";
    body.appendChild(emptyRow);
  }

  showSummary();
}

// Check if a student matches the search and filters
function matchesFilter(student) {
  let search = document.getElementById("searchBox").value.toLowerCase();
  let level = document.getElementById("gradeFilter").value;
  let filter = document.getElementById("filterSelect").value;

  let nameMatches = student.name.toLowerCase().includes(search);
  let levelMatches = level === "all" || student.gradeLevel === level;

  let filterMatches = true;
  if (filter === "Passed" || filter === "Failed") {
    filterMatches = student.remark === filter;
  } else if (filter === "Honors") {
    filterMatches = student.honors !== "None";
  }

  return nameMatches && levelMatches && filterMatches;
}

// Save the students list in the browser
function saveToStorage() {
  localStorage.setItem("students_hs", JSON.stringify(students));
}

// Load the saved students when the page opens
function loadFromStorage() {
  let saved = localStorage.getItem("students_hs");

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

// Load a saved student into the form so it can be edited
function editStudent(id) {
  let index = findRecordIndex(students, id);

  if (index === -1) {
    return;
  }

  let s = students[index];

  editingId = id;

  document.getElementById("studentName").value = s.name;
  document.getElementById("gradeLevel").value = s.gradeLevel;
  document.getElementById("subjects").innerHTML = "";

  for (let i = 0; i < s.subjectData.length; i++) {
    addSubjectRow();

    let rows = document.querySelectorAll(".subject-row");
    let row = rows[rows.length - 1];
    let quarterBoxes = row.querySelectorAll(".quarter");

    row.querySelector(".subject-name").value = s.subjectData[i].name;

    for (let j = 0; j < quarterBoxes.length; j++) {
      quarterBoxes[j].value = s.subjectData[i].quarters[j];
    }
  }

  document.getElementById("saveBtn").textContent = "Update Student";
  document.getElementById("cancelEditBtn").classList.remove("hidden");
  document.getElementById("result").innerHTML = "";
  document.getElementById("result").className = "";

  window.scrollTo({ top: 0, behavior: "smooth" });
}


// Show the class summary
function showSummary() {
  let total = students.length;
  let sum = 0;
  let passed = 0;
  let failed = 0;
  let honorsCount = 0;

  for (let i = 0; i < students.length; i++) {
    sum = sum + Number(students[i].average);

    if (students[i].remark === "Passed") {
      passed = passed + 1;
    } else {
      failed = failed + 1;
    }

    if (students[i].honors !== "None") {
      honorsCount = honorsCount + 1;
    }
  }

  document.getElementById("totalStudents").textContent = total;
  document.getElementById("passedCount").textContent = passed;
  document.getElementById("failedCount").textContent = failed;
  document.getElementById("honorsCount").textContent = honorsCount;

  if (total > 0) {
    document.getElementById("classAverage").textContent = (sum / total).toFixed(2);
  } else {
    document.getElementById("classAverage").textContent = "0";
  }
}

document.getElementById("addSubjectBtn").addEventListener("click", addSubjectRow);
document.getElementById("checkBtn").addEventListener("click", checkGrades);
document.getElementById("saveBtn").addEventListener("click", saveStudent);
document.getElementById("clearBtn").addEventListener("click", clearAll);
document.getElementById("clearStudentsBtn").addEventListener("click", clearStudents);
document.getElementById("cancelEditBtn").addEventListener("click", clearAll);
document.getElementById("searchBox").addEventListener("input", showStudents);
document.getElementById("gradeFilter").addEventListener("change", showStudents);
document.getElementById("filterSelect").addEventListener("change", showStudents);

// Start with 5 subject rows
for (let i = 0; i < 5; i++) {
  addSubjectRow();
}

// Load and show the saved students
loadFromStorage();
addMissingFields();
showStudents();