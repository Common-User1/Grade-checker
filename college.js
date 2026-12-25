// College script: connects the page to the grade functions

// This page works with College records only
const LEVEL = "college";

// All saved records (High School and College)
let allRecords = [];

// The College records only (a part of allRecords), in the order shown on the page
let students = [];

// Current sort column and direction
let sortColumn = "";
let sortDirection = "asc";

// ID of the student being edited (empty means not editing)
let editingId = "";

// The warning that was already shown, so the second click on Save can save anyway
let shownWarning = "";

// Add a new subject row
function addSubjectRow() {
  let container = document.getElementById("subjects");

  let row = document.createElement("div");
  row.className = "subject-row";

  row.innerHTML =
    '<input type="text" class="subject-code" placeholder="Code" maxlength="20" aria-label="Subject code">' +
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

// Write a GWA with its 1.0 to 5.0 equivalent, for example "87.50 (2.00)". No equivalent gives only "1.75".
function gwaText(gwa, equivalent) {
  if (equivalent === null) {
    return gwa.toFixed(2);
  }

  return gwa.toFixed(2) + " (" + equivalent.toFixed(2) + ")";
}

// Make a number with two decimals as text. Gives null if there is no number.
function toTwoDecimals(value) {
  if (value === null) {
    return null;
  }

  return value.toFixed(2);
}

// Read the inputs and check the grades
function checkGrades() {
  let result = document.getElementById("result");

  clearFieldErrors();

  let studentId = document.getElementById("studentId").value.trim();
  let name = document.getElementById("studentName").value.trim();
  let course = document.getElementById("course").value.trim();
  let yearLevel = document.getElementById("yearLevel").value;
  let section = document.getElementById("section").value.trim();
  let schoolYear = document.getElementById("schoolYear").value.trim();
  let semester = document.getElementById("semester").value;
  let scaleKey = document.getElementById("gradingScale").value;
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

  if (course === "") {
    showFieldError("course", "Course / Program is required.");
    return null;
  }

  if (course.length > 50) {
    showFieldError("course", "Course / Program is too long. Use 50 letters at most.");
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

  let codeBoxes = document.querySelectorAll(".subject-code");
  let nameBoxes = document.querySelectorAll(".subject-name");
  let unitBoxes = document.querySelectorAll(".subject-units");
  let midtermBoxes = document.querySelectorAll(".subject-midterm");
  let finalBoxes = document.querySelectorAll(".subject-final");

  let midterms = [];
  let finals = [];
  let units = [];
  let subjectList = [];
  let subjectData = [];
  let hasEmpty = false;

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

    let subjectCode = codeBoxes[i].value.trim();

    if (subjectCode.length > 20) {
      result.innerHTML = "Error: subject code is too long. Use 20 letters or numbers at most.";
      result.className = "failed";
      return null;
    }

    let subjectLabel = subjectName;
    if (subjectCode !== "") {
      subjectLabel = subjectCode + " " + subjectName;
    }

    subjectList.push(subjectLabel + " (" + unit + "u): MT " + midterm + ", FT " + finalTerm);
    subjectData.push({ code: subjectCode, name: subjectName, units: unit, midterm: midterm, finalTerm: finalTerm });
  }

  if (hasEmpty || midterms.length === 0) {
    result.innerHTML = "Error: please fill in all the boxes";
    result.className = "failed";
    return null;
  }

  if (!isValidForScale(midterms, scaleKey) || !isValidForScale(finals, scaleKey)) {
    result.innerHTML = "Error: grades must be from " + describeRange(scaleKey);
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

    let totalUnits = 0;
  for (let i = 0; i < units.length; i++) {
    totalUnits = totalUnits + units[i];
  }

  let midtermGwa = roundTwo(computeWeightedAverage(midterms, units));
  let finalGwa = roundTwo(computeWeightedAverage(finals, units));
  let overallGwa = roundTwo((midtermGwa + finalGwa) / 2);

  let midtermEq = null;
  let finalEq = null;
  let overallEq = null;

  if (scaleKey === "percent") {
    midtermEq = getEquivalent(midtermGwa);
    finalEq = getEquivalent(finalGwa);
    overallEq = getEquivalent(overallGwa);
  }

  let remark = "Failed";
  if (isPassing(overallGwa, scaleKey)) {
    remark = "Passed";
  }

  let remarksLine = "";
  if (remarks !== "") {
    remarksLine = "<br><br>Remarks: " + escapeHtml(remarks).replace(/\n/g, "<br>");
  }

  result.innerHTML =
    "Name: " + escapeHtml(name) + " (" + escapeHtml(course) + ", " + yearLevel + ")<br>" +
    "Student ID: " + escapeHtml(studentId) + ", School year: " + escapeHtml(schoolYear) + ", " + semester + "<br>" +
    "Grading system: " + GRADING_SCALES[scaleKey].name + "<br><br>" +
    "Subjects: " + subjectData.length + "<br>" +
    "Total units: " + roundTwo(totalUnits) + "<br><br>" +
    "Midterm GWA: " + gwaText(midtermGwa, midtermEq) + "<br>" +
    "Final Term GWA: " + gwaText(finalGwa, finalEq) + "<br>" +
    "Overall GWA: " + gwaText(overallGwa, overallEq) + "<br>" +
    "Remark: " + remark + remarksLine;

  if (remark === "Passed") {
    result.className = "passed";
  } else {
    result.className = "failed";
  }

  return {
    studentId: studentId,
    name: name,
    course: course,
    yearLevel: yearLevel,
    section: section,
    schoolYear: schoolYear,
    semester: semester,
    remarks: remarks,
    subjects: subjectList.join("; "),
    subjectData: subjectData,
    gradingScale: scaleKey,
    midtermGwa: midtermGwa.toFixed(2),
    midtermEq: toTwoDecimals(midtermEq),
    finalGwa: finalGwa.toFixed(2),
    finalEq: toTwoDecimals(finalEq),
    average: overallGwa.toFixed(2),
    equivalent: toTwoDecimals(overallEq),
    remark: remark
  };
}

// Save the current student to the list
function saveStudent() {
  let student = checkGrades();

  if (student === null) {
    return;
  }

  let duplicate = findDuplicateRecord(allRecords, LEVEL, student.studentId, student.schoolYear, editingId, student.semester);

  if (duplicate !== null) {
    showFieldError("studentId", "A record for Student ID " + student.studentId + " in school year " + student.schoolYear + ", " + student.semester + " already exists. Use Edit to change it.");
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
  document.getElementById("course").value = "";
  document.getElementById("yearLevel").value = "1st Year";
  document.getElementById("section").value = "";
  document.getElementById("schoolYear").value = "";
  document.getElementById("semester").value = "1st Semester";
  document.getElementById("gradingScale").value = "percent";
  updateScaleHint();
  
  document.getElementById("remarks").value = "";

  document.getElementById("subjects").innerHTML = "";
  addSubjectRow();
  addSubjectRow();
  addSubjectRow();

  let result = document.getElementById("result");
  result.innerHTML = "";
  result.className = "";
}

// Show what the chosen grading system means
function updateScaleHint() {
  let scaleKey = document.getElementById("gradingScale").value;
  document.getElementById("scaleHint").textContent = describeScale(scaleKey);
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
      midtermText = s.midtermGwa;
      finalText = s.finalGwa;

      if (s.midtermEq) {
        midtermText = s.midtermGwa + " (" + s.midtermEq + ")";
        finalText = s.finalGwa + " (" + s.finalEq + ")";
      }
    }

    let overallText = s.average;
    if (s.equivalent) {
      overallText = s.average + " (" + s.equivalent + ")";
    }

    let courseParts = [];
    if (s.course) {
      courseParts.push(s.course);
      courseParts.push(s.yearLevel);

      if (s.section) {
        courseParts.push(s.section);
      }
    }

    let courseText = courseParts.join(", ");
    if (courseText === "") {
      courseText = "-";
    }

    let termText = "-";
    if (s.schoolYear) {
      termText = s.schoolYear + ", " + s.semester;
    }

    row.innerHTML =
      "<td>" + escapeHtml(s.studentId || "-") + "</td>" +
      "<td>" + escapeHtml(s.name) + "</td>" +
      "<td>" + escapeHtml(courseText) + "</td>" +
      "<td>" + escapeHtml(termText) + "</td>" +
      "<td>" + escapeHtml(s.subjects) + "</td>" +
      "<td>" + midtermText + "</td>" +
      "<td>" + finalText + "</td>" +
      "<td>" + overallText + "</td>" +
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
    let emptyRow = document.createElement("tr");
    emptyRow.innerHTML = '<td colspan="10" class="empty-message">No students found.</td>';
    body.appendChild(emptyRow);
  }

  showSummary();
}

// Check if a student matches the search and filter
function matchesFilter(student) {
  let search = document.getElementById("searchBox").value.trim().toLowerCase();
  let filter = document.getElementById("filterSelect").value;

  let studentId = String(student.studentId || "").toLowerCase();
  let nameMatches = student.name.toLowerCase().includes(search) || studentId.includes(search);
  let remarkMatches = filter === "all" || student.remark === filter;

  return nameMatches && remarkMatches;
}

// Save all records in the browser
function saveToStorage() {
  saveRecords(allRecords);
}

// Keep only the College records in the students list, in the current sort order
function refreshStudents() {
  students = allRecords.filter(function (record) {
    return record.level === LEVEL;
  });

  applySort();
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

// Show the class summary
function showSummary() {
  let total = students.length;
  let sum = 0;
  let passed = 0;
  let failed = 0;
  let scaleKeys = [];

  for (let i = 0; i < students.length; i++) {
    sum = sum + Number(students[i].average);

    if (students[i].remark === "Passed") {
      passed = passed + 1;
    } else {
      failed = failed + 1;
    }

    let key = scaleOf(students[i]);

    if (scaleKeys.indexOf(key) === -1) {
      scaleKeys.push(key);
    }
  }

  document.getElementById("totalStudents").textContent = total;
  document.getElementById("passedCount").textContent = passed;
  document.getElementById("failedCount").textContent = failed;

  if (total === 0) {
    document.getElementById("classAverage").textContent = "0";
    document.getElementById("topStudent").textContent = "-";
    return;
  }

  if (scaleKeys.length > 1) {
    document.getElementById("classAverage").textContent = "-";
    document.getElementById("topStudent").textContent = "-";
    return;
  }

  let scaleKey = scaleKeys[0];
  let classAverage = sum / total;
  let classText = classAverage.toFixed(2);

  if (scaleKey === "percent") {
    classText = classText + " (" + getEquivalent(classAverage).toFixed(2) + ")";
  }

  document.getElementById("classAverage").textContent = classText;

  let top = students[0];

  for (let i = 1; i < students.length; i++) {
    let average = Number(students[i].average);
    let topAverage = Number(top.average);
    let isBetter = average > topAverage;

    if (!GRADING_SCALES[scaleKey].higherIsBetter) {
      isBetter = average < topAverage;
    }

    if (isBetter) {
      top = students[i];
    }
  }

  document.getElementById("topStudent").textContent = top.name;
}

// Sort the students list by the current column and direction
function applySort() {
  if (sortColumn === "") {
    return;
  }

  students.sort(function (a, b) {
    let first = a[sortColumn];
    let second = b[sortColumn];

    if (sortColumn === "average" || sortColumn === "midtermGwa" || sortColumn === "finalGwa") {
      first = Number(first) || 0;
      second = Number(second) || 0;
    } else {
      first = String(first || "").toLowerCase();
      second = String(second || "").toLowerCase();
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
}

// Sort the students list by a column. Click the same column again to reverse the order.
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

  applySort();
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

// Add up the units of the subjects of a student. Gives "" if the units are not saved.
function totalUnitsOf(student) {
  if (!Array.isArray(student.subjectData)) {
    return "";
  }

  let total = 0;

  for (let i = 0; i < student.subjectData.length; i++) {
    if (student.subjectData[i].units === undefined) {
      return "";
    }

    total = total + Number(student.subjectData[i].units);
  }

  return roundTwo(total);
}

// Download all saved College students as a CSV file
function exportStudents() {
  if (students.length === 0) {
    showToast("There are no students to export.", "info");
    return;
  }

  let rows = [["Student ID", "Full Name", "Course / Program", "Year Level", "Section", "School Year", "Semester", "Grading System", "Subjects", "Total Units", "Midterm GWA", "Final Term GWA", "Overall GWA", "Equivalent (1.0 to 5.0)", "Remark", "Remarks", "Date Created", "Last Updated"]];

  for (let i = 0; i < students.length; i++) {
    let s = students[i];

    rows.push([s.studentId, s.name, s.course, s.yearLevel, s.section, s.schoolYear, s.semester, GRADING_SCALES[scaleOf(s)].name, s.subjects, totalUnitsOf(s), s.midtermGwa, s.finalGwa, s.average, s.equivalent, s.remark, s.remarks, s.createdAt, s.updatedAt]);
  }

  downloadCsv("college-records-" + todayText() + ".csv", rows);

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

  if (!s.subjectData || s.subjectData.length === 0 || s.subjectData[0].midterm === undefined) {
        showToast("This student was saved in an older version and cannot be edited. Please delete and add again.", "error");
    return;
  }

  editingId = id;

    clearFieldErrors();

  document.getElementById("studentId").value = s.studentId || "";
  document.getElementById("studentName").value = s.name;
  document.getElementById("course").value = s.course || "";
  document.getElementById("yearLevel").value = s.yearLevel || "1st Year";
  document.getElementById("section").value = s.section || "";
  document.getElementById("schoolYear").value = s.schoolYear || "";
  document.getElementById("semester").value = s.semester || "1st Semester";
  document.getElementById("subjects").innerHTML = "";
  document.getElementById("gradingScale").value = scaleOf(s);
  updateScaleHint();

  document.getElementById("remarks").value = s.remarks || "";

  for (let i = 0; i < s.subjectData.length; i++) {
    addSubjectRow();

    let rows = document.querySelectorAll(".subject-row");
    let row = rows[rows.length - 1];

    row.querySelector(".subject-code").value = s.subjectData[i].code || "";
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

// Ask first, then delete all saved College students (the other level is not touched)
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

  confirmDialog("Delete all " + count + " saved College " + word + "? This cannot be undone.", "Delete all", function () {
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

document.getElementById("gradingScale").addEventListener("change", updateScaleHint);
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
showStudents();
updateScaleHint();

document.getElementById("exportBtn").addEventListener("click", exportStudents);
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