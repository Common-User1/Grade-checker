// High School script: connects the page to the grade functions

// This page works with High School records only
const LEVEL = "highschool";

// All saved records (High School and College)
let allRecords = [];

// The High School records only (a part of allRecords)
let students = [];

// ID of the student being edited (empty means not editing)
let editingId = "";

// The warning that was already shown, so the second click on Save can save anyway
let shownWarning = "";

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

  clearFieldErrors();

  let studentId = document.getElementById("studentId").value.trim();
  let name = document.getElementById("studentName").value.trim();
  let gradeLevel = document.getElementById("gradeLevel").value;
  let section = document.getElementById("section").value.trim();
  let schoolYear = document.getElementById("schoolYear").value.trim();
  let remarks = document.getElementById("remarks").value.trim();

  if (studentId === "") {
    showFieldError("studentId", "Student ID is required.");
    return null;
  }

  if (studentId.length > 30) {
    showFieldError("studentId", "Student ID is too long. Use 30 letters or numbers at most.");
    return null;
  }

  if (name === "") {
    showFieldError("studentName", "Full name is required.");
    return null;
  }

  if (section.length > 30) {
    showFieldError("section", "Section is too long. Use 30 letters or numbers at most.");
    return null;
  }

  if (remarks.length > 300) {
    showFieldError("remarks", "Remarks are too long. Use 300 characters at most.");
    return null;
  }

  if (schoolYear === "") {
    showFieldError("schoolYear", "School year is required.");
    return null;
  }

  if (!isValidSchoolYear(schoolYear)) {
    showFieldError("schoolYear", "School year must look like 2026-2027. The second year is one more than the first.");
    return null;
  }

  let rows = document.querySelectorAll(".subject-row");

  let finalGrades = [];
  let allQuarters = [];
  let subjectList = [];
  let subjectData = [];
  let hasEmpty = false;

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
    if (finalGrades[i] < GRADING.passingGrade) {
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

  let remarksLine = "";
  if (remarks !== "") {
    remarksLine = "<br><br>Remarks: " + escapeHtml(remarks).replace(/\n/g, "<br>");
  }

  let highest = getHighest(finalGrades);
  let lowest = getLowest(finalGrades);
  let highestName = subjectData[finalGrades.indexOf(highest)].name;
  let lowestName = subjectData[finalGrades.indexOf(lowest)].name;

  result.innerHTML =
    "Name: " + escapeHtml(name) + " (Grade " + gradeLevel + ")<br>" +
    "Student ID: " + escapeHtml(studentId) + ", School year: " + escapeHtml(schoolYear) + "<br><br>" +
    "Final grades:<br>" + subjectLines + "<br>" +
    "Subjects: " + subjectData.length + "<br>" +
    "Highest grade: " + highest.toFixed(2) + " (" + escapeHtml(highestName) + ")<br>" +
    "Lowest grade: " + lowest.toFixed(2) + " (" + escapeHtml(lowestName) + ")<br>" +
    "General Average: " + generalAverage.toFixed(2) + "<br>" +
    "Remark: " + remark + "<br>" +
    "Honors: " + honors + remarksLine;

  if (remark === "Passed") {
    result.className = "passed";
  } else {
    result.className = "failed";
  }

  return {
    studentId: studentId,
    name: name,
    gradeLevel: gradeLevel,
    section: section,
    schoolYear: schoolYear,
    remarks: remarks,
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

  let duplicate = findDuplicateRecord(allRecords, LEVEL, student.studentId, student.schoolYear, editingId);

  if (duplicate !== null) {
    showFieldError("studentId", "A record for Student ID " + student.studentId + " in school year " + student.schoolYear + " already exists. Use Edit to change it.");
    return;
  }

  let sameId = findSameIdOtherName(allRecords, LEVEL, student.studentId, student.name, editingId);

  if (sameId !== null) {
    let warning = normalizeText(student.studentId) + "|" + normalizeText(student.name);

    if (shownWarning !== warning) {
      shownWarning = warning;

      let result = document.getElementById("result");
      result.innerHTML = "Warning: Student ID " + escapeHtml(student.studentId) + " is already used by " + escapeHtml(sameId.name) + ". Check the ID. Click Save Student again to save anyway.";
      result.className = "warning";
      return;
    }
  }

  let now = nowIso();
  let message = "Student saved.";

  if (editingId === "") {
    student.id = createId();
    student.level = LEVEL;
    student.createdAt = now;
    student.updatedAt = now;
    allRecords.push(student);
  } else {
    let index = findRecordIndex(allRecords, editingId);

    if (index === -1) {
      let result = document.getElementById("result");
      result.innerHTML = "Error: this student could not be found. It may have been deleted.";
      result.className = "failed";
      return;
    }

    let old = allRecords[index];
    student.id = old.id;
    student.level = LEVEL;
    student.createdAt = old.createdAt;
    student.updatedAt = now;
    allRecords[index] = student;
    message = "Student updated.";
  }

  shownWarning = "";

  saveToStorage();
  refreshStudents();
  clearAll();
  showStudents();

  showToast(message, "success");
}

// Clear all inputs and the result
function clearAll() {
  stopEditing();
  clearFieldErrors();
  
  shownWarning = "";

  document.getElementById("studentId").value = "";
  document.getElementById("studentName").value = "";
  document.getElementById("gradeLevel").value = "7";
  document.getElementById("section").value = "";
  document.getElementById("schoolYear").value = "";
  document.getElementById("remarks").value = "";

  document.getElementById("subjects").innerHTML = "";
  for (let i = 0; i < 5; i++) {
    addSubjectRow();
  }

  let result = document.getElementById("result");
  result.innerHTML = "";
  result.className = "";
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

    let gradeAndSection = s.gradeLevel;
    if (s.section) {
      gradeAndSection = s.gradeLevel + " - " + s.section;
    }

    row.innerHTML =
      "<td>" + escapeHtml(s.studentId || "-") + "</td>" +
      "<td>" + escapeHtml(s.name) + "</td>" +
      "<td>" + escapeHtml(gradeAndSection) + "</td>" +
      "<td>" + escapeHtml(s.schoolYear || "-") + "</td>" +
      "<td>" + escapeHtml(s.subjects) + "</td>" +
      "<td>" + s.average + "</td>" +
      "<td>" + s.honors + "</td>" +
      '<td><span class="badge ' + badgeClass + '">' + s.remark + "</span></td>" +
      '<td><button type="button" class="view-btn">View</button> ' +
      '<button type="button" class="edit-btn">Edit</button> ' +
      '<button type="button" class="delete-btn">Delete</button></td>';

    row.querySelector(".view-btn").addEventListener("click", function () {
      showRecordDetails(s);
    });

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
    emptyRow.innerHTML = '<td colspan="9" class="empty-message">' + message + "</td>";
    body.appendChild(emptyRow);
  }

  showSummary();
}

// Check if a student matches the search and filters
function matchesFilter(student) {
  let search = document.getElementById("searchBox").value.trim().toLowerCase();
  let level = document.getElementById("gradeFilter").value;
  let filter = document.getElementById("filterSelect").value;

  let studentId = String(student.studentId || "").toLowerCase();
  let nameMatches = student.name.toLowerCase().includes(search) || studentId.includes(search);
  let levelMatches = level === "all" || student.gradeLevel === level;

  let filterMatches = true;
  if (filter === "Passed" || filter === "Failed") {
    filterMatches = student.remark === filter;
  } else if (filter === "Honors") {
    filterMatches = student.honors !== "None";
  }

  return nameMatches && levelMatches && filterMatches;
}

// Save all records in the browser
function saveToStorage() {
  saveRecords(allRecords);
}

// Keep only the High School records in the students list
function refreshStudents() {
  students = allRecords.filter(function (record) {
    return record.level === LEVEL;
  });
}

// Load the saved records when the page opens
function loadFromStorage() {
  try {
    migrateOldRecords(LEVEL);
    allRecords = loadRecords();
  } catch (error) {
    allRecords = [];

    let result = document.getElementById("result");
    result.innerHTML = "Warning: the saved students could not be read, so the list starts empty.";
    result.className = "failed";
  }

  refreshStudents();
}

// Remove one student from the list (called after the user confirmed)
function removeStudent(id) {
  if (editingId !== "") {
    clearAll();
  }

  let index = findRecordIndex(allRecords, id);

  if (index === -1) {
    return;
  }

  allRecords.splice(index, 1);
  saveToStorage();
  refreshStudents();
  showStudents();

  showToast("Student deleted.", "success");
}

// Ask first, then delete one student from the list
function deleteStudent(id) {
  let index = findRecordIndex(students, id);

  if (index === -1) {
    return;
  }

  let s = students[index];

  confirmDialog("Delete " + s.name + " (" + (s.studentId || "no Student ID") + ")? This cannot be undone.", "Delete", function () {
    removeStudent(id);
  });
}

// Ask first, then delete all saved High School students (the other level is not touched)
function clearStudents() {
  if (students.length === 0) {
    showToast("There are no students to delete.", "info");
    return;
  }

  let count = students.length;
  let word = "students";
  if (count === 1) {
    word = "student";
  }

  confirmDialog("Delete all " + count + " saved High School " + word + "? This cannot be undone.", "Delete all", function () {
    if (editingId !== "") {
      clearAll();
    }

    allRecords = allRecords.filter(function (record) {
      return record.level !== LEVEL;
    });

    saveToStorage();
    refreshStudents();
    showStudents();

    showToast(count + " " + word + " deleted.", "success");
  });
}

// Download all saved High School students as a CSV file
function exportStudents() {
  if (students.length === 0) {
    showToast("There are no students to export.", "info");
    return;
  }

  let rows = [["Student ID", "Full Name", "Grade Level", "Section", "School Year", "Subjects (final grade)", "General Average", "Remark", "Honors", "Remarks", "Date Created", "Last Updated"]];

  for (let i = 0; i < students.length; i++) {
    let s = students[i];

    rows.push([s.studentId, s.name, s.gradeLevel, s.section, s.schoolYear, s.subjects, s.average, s.remark, s.honors, s.remarks, s.createdAt, s.updatedAt]);
  }

  downloadCsv("highschool-records-" + todayText() + ".csv", rows);

  let word = "records";
  if (students.length === 1) {
    word = "record";
  }

  showToast("Exported " + students.length + " " + word + ".", "success");
}

// Load a saved student into the form so it can be edited
function editStudent(id) {
  let index = findRecordIndex(students, id);

  if (index === -1) {
    return;
  }

  let s = students[index];

  editingId = id;

  clearFieldErrors();

  document.getElementById("studentId").value = s.studentId || "";
  document.getElementById("studentName").value = s.name;
  document.getElementById("gradeLevel").value = s.gradeLevel;
  document.getElementById("section").value = s.section || "";
  document.getElementById("schoolYear").value = s.schoolYear || "";
  document.getElementById("remarks").value = s.remarks || "";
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

// Go back to normal mode (not editing)
function stopEditing() {
  editingId = "";
  document.getElementById("saveBtn").textContent = "Save Student";
  document.getElementById("cancelEditBtn").classList.add("hidden");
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
document.getElementById("exportBtn").addEventListener("click", exportStudents);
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
showStudents();

// Open a record for editing when the page is opened from the dashboard (the address ends with ?edit=ID)
function openEditFromAddress() {
  let id = new URLSearchParams(window.location.search).get("edit");

  if (id === null || id === "") {
    return;
  }

  // Remove ?edit=ID from the address, so refreshing the page does not open the record again
  window.history.replaceState({}, "", window.location.pathname);

  if (findRecordIndex(students, id) === -1) {
    showToast("That record could not be found. It may have been deleted.", "error");
    return;
  }

  editStudent(id);
}

openEditFromAddress();