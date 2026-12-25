// Dashboard script: shows the date, the statistics, and the saved students

// Count the records of one level
function countLevel(records, level) {
  let count = 0;

  for (let i = 0; i < records.length; i++) {
    if (records[i].level === level) {
      count = count + 1;
    }
  }

  return count;
}

// Make the text, for example "1 student saved"
function savedText(count) {
  if (count === 1) {
    return "1 student saved";
  }

  return count + " students saved";
}

// Show the counts, the statistics, and the Recent Grade Records
function showDashboard() {
  document.getElementById("hsCount").textContent = savedText(countLevel(records, "highschool"));
  document.getElementById("collegeCount").textContent = savedText(countLevel(records, "college"));
  showStats(computeStats(records));
  showRecent(records);
}

// Get the grade level or the course of a record, for the CSV file
function programText(record) {
  if (record.level === "college") {
    return record.course;
  }

  return "Grade " + record.gradeLevel;
}

// Download all saved records (High School and College) as one CSV file
function exportAllRecords() {
  if (records.length === 0) {
    showToast("There are no records to export.", "info");
    return;
  }

  let rows = [["Level", "Student ID", "Full Name", "Grade or Course", "Year Level", "Section", "School Year", "Semester", "Average or GWA", "Equivalent (1.0 to 5.0)", "Remark", "Honors", "Remarks", "Date Created", "Last Updated"]];

  for (let i = 0; i < records.length; i++) {
    let r = records[i];

    rows.push([levelName(r.level), r.studentId, r.name, programText(r), r.yearLevel, r.section, r.schoolYear, r.semester, r.average, r.equivalent, r.remark, r.honors, r.remarks, r.createdAt, r.updatedAt]);
  }

  downloadCsv("all-records-" + todayText() + ".csv", rows);

  let word = "records";
  if (records.length === 1) {
    word = "record";
  }

  showToast("Exported " + records.length + " " + word + ".", "success");
}

// Show today's date, for example "Monday, November 30, 2026"
function showToday() {
  let today = new Date();

  document.getElementById("today").textContent = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

// Get the time of a record as a number (the last time it was saved). A bad date counts as the oldest.
function timeOf(record) {
  let time = new Date(record.updatedAt).getTime();

  if (isNaN(time)) {
    return 0;
  }

  return time;
}

// Make a key to recognize the same student: the level and the name in small letters
function studentKey(record) {
  let name = String(record.name).trim().toLowerCase().replace(/\s+/g, " ");

  return record.level + "|" + name;
}

// Find the latest record of each student. Gives an object: key -> latest record.
function getLatestRecords(records) {
  let latest = {};

  for (let i = 0; i < records.length; i++) {
    let key = studentKey(records[i]);
    let current = latest[key];

    if (current === undefined || timeOf(records[i]) > timeOf(current)) {
      latest[key] = records[i];
    }
  }

  return latest;
}

// Count the students, the records, and the passed and failed students
function computeStats(records) {
  let latest = getLatestRecords(records);

  let studentCount = 0;
  let passed = 0;
  let failed = 0;

  for (let key in latest) {
    studentCount = studentCount + 1;

    if (latest[key].remark === "Passed") {
      passed = passed + 1;
    } else {
      failed = failed + 1;
    }
  }

  return {
    students: studentCount,
    records: records.length,
    passed: passed,
    failed: failed
  };
}

// Show the statistics in the four cards
function showStats(stats) {
  document.getElementById("statStudents").textContent = stats.students;
  document.getElementById("statRecords").textContent = stats.records;
  document.getElementById("statPassed").textContent = stats.passed;
  document.getElementById("statFailed").textContent = stats.failed;
}

// How many records to show at first, and how many more each time "Show more" is clicked
const RECENT_LIMIT = 8;

// How many records are shown now
let visibleCount = RECENT_LIMIT;

// Get the name of a level that people can read
function levelName(level) {
  if (level === "highschool") {
    return "High School";
  }

  if (level === "college") {
    return "College";
  }

  return String(level);
}

// Make a date that people can read, for example "Nov 30, 2026". Gives "-" if the date is not good.
function formatDate(text) {
  let date = new Date(text);

  if (isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

// Make the text of the average, for example "90.30" or "87.50 (2.25)"
function averageText(record) {
  if (record.equivalent) {
    return record.average + " (" + record.equivalent + ")";
  }

  return String(record.average);
}

// Make one table cell with plain text
function makeCell(text) {
  let cell = document.createElement("td");
  cell.textContent = text;

  return cell;
}

// Make a small button for the Action column
function makeActionButton(text, className, onClick) {
  let button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.addEventListener("click", onClick);

  return button;
}

// Open the page of a record with the record ready to edit
function editRecord(record) {
  let page = "highschool.html";

  if (record.level === "college") {
    page = "college.html";
  }

  window.location.href = page + "?edit=" + encodeURIComponent(record.id);
}

// Make one row of the Recent Grade Records table
function makeRecentRow(record) {
  let row = document.createElement("tr");

  row.appendChild(makeCell(record.studentId || "-"));
  row.appendChild(makeCell(record.name));
  row.appendChild(makeCell(levelName(record.level)));
  row.appendChild(makeCell(averageText(record)));

  let statusCell = document.createElement("td");
  let badge = document.createElement("span");

  if (record.remark === "Passed") {
    badge.className = "badge badge-passed";
  } else {
    badge.className = "badge badge-failed";
  }

  badge.textContent = record.remark;
  statusCell.appendChild(badge);
  row.appendChild(statusCell);

  row.appendChild(makeCell(formatDate(record.updatedAt)));

  let actionCell = document.createElement("td");

  actionCell.appendChild(makeActionButton("View", "view-btn", function () {
    showRecordDetails(record);
  }));
  actionCell.appendChild(document.createTextNode(" "));

  actionCell.appendChild(makeActionButton("Edit", "edit-btn", function () {
    editRecord(record);
  }));
  actionCell.appendChild(document.createTextNode(" "));

  actionCell.appendChild(makeActionButton("Delete", "delete-btn", function () {
    deleteRecord(record);
  }));

  row.appendChild(actionCell);

  return row;
}

// Ask first, then delete a record
function deleteRecord(record) {
  let message = "Delete " + record.name + " (" + (record.studentId || "no Student ID") + ")? This cannot be undone.";

  confirmDialog(message, "Delete", function () {
    let saved = [];

    try {
      saved = loadRecords();
    } catch (error) {
      showToast("Saved data could not be read.", "error");
      return;
    }

    let index = findRecordIndex(saved, record.id);

    records = saved;

    if (index === -1) {
      showDashboard();
      showToast("This record could not be found. It may have been deleted already.", "error");
      return;
    }

    saved.splice(index, 1);
    saveRecords(saved);

    showDashboard();
    showToast("Record deleted.", "success");
  });
}

// Show one message in the Recent Grade Records table
function showRecentMessage(text) {
  let body = document.getElementById("recentBody");
  body.innerHTML = "";

  let row = document.createElement("tr");
  let cell = document.createElement("td");

  cell.colSpan = 7;
  cell.className = "empty-message";
  cell.textContent = text;

  row.appendChild(cell);
  body.appendChild(row);
}

// Show the empty state (when there are no records) or the table with its controls
function showEmptyState(show) {
  document.getElementById("emptyState").hidden = !show;
  document.getElementById("recentContent").hidden = show;
}

// Compare two records by name, for sorting from A to Z
function compareNames(a, b) {
  return String(a.name).toLowerCase().localeCompare(String(b.name).toLowerCase());
}

// Get the records that match the search and the filters, in the order that was chosen
function getMatchingRecords(records) {
  let search = document.getElementById("recentSearch").value.trim().toLowerCase();
  let level = document.getElementById("recentLevel").value;
  let status = document.getElementById("recentStatus").value;
  let sort = document.getElementById("recentSort").value;

  let matches = records.filter(function (record) {
    let studentId = String(record.studentId || "").toLowerCase();
    let searchMatches = String(record.name).toLowerCase().includes(search) || studentId.includes(search);
    let levelMatches = level === "all" || record.level === level;
    let statusMatches = status === "all" || record.remark === status;

    return searchMatches && levelMatches && statusMatches;
  });

  matches.sort(function (a, b) {
    if (sort === "oldest") {
      return timeOf(a) - timeOf(b);
    }

    if (sort === "name-az") {
      return compareNames(a, b);
    }

    if (sort === "name-za") {
      return compareNames(b, a);
    }

    return timeOf(b) - timeOf(a);
  });

  return matches;
}

// Show the records in the Recent Grade Records table
function showRecent(records) {
  if (records.length === 0) {
    showEmptyState(true);
    return;
  }

  showEmptyState(false);

  let matches = getMatchingRecords(records);
  let shown = Math.min(visibleCount, matches.length);

  if (matches.length === 0) {
    showRecentMessage("No records match your search.");
  } else {
    let body = document.getElementById("recentBody");
    body.innerHTML = "";

    for (let i = 0; i < shown; i++) {
      body.appendChild(makeRecentRow(matches[i]));
    }
  }

  let word = "records";
  if (matches.length === 1) {
    word = "record";
  }

  if (matches.length === 0) {
    document.getElementById("recentCount").textContent = "";
  } else {
    document.getElementById("recentCount").textContent = "Showing " + shown + " of " + matches.length + " " + word;
  }

  document.getElementById("showMoreBtn").hidden = shown >= matches.length;
}

// Start again from the first records and show the table
function updateRecent() {
  visibleCount = RECENT_LIMIT;
  showRecent(records);
}

// Show the next records when "Show more" is clicked
function showMore() {
  visibleCount = visibleCount + RECENT_LIMIT;
  showRecent(records);
}

// Hide the controls and show a message when the saved data cannot be read
function showRecentError(text) {
  document.getElementById("recentFilters").hidden = true;
  document.getElementById("recentFooter").hidden = true;
  showRecentMessage(text);
}

showToday();

let records = [];
let damaged = false;

try {
  migrateOldRecords("highschool");
  migrateOldRecords("college");
  records = loadRecords();
} catch (error) {
  damaged = true;
}

if (damaged) {
  document.getElementById("hsCount").textContent = "Saved data could not be read";
  document.getElementById("collegeCount").textContent = "Saved data could not be read";
  showStats({ students: "-", records: "-", passed: "-", failed: "-" });
  showRecentError("Saved data could not be read.");
} else {
  showDashboard();
}

document.getElementById("recentSearch").addEventListener("input", updateRecent);
document.getElementById("recentLevel").addEventListener("change", updateRecent);
document.getElementById("recentStatus").addEventListener("change", updateRecent);
document.getElementById("recentSort").addEventListener("change", updateRecent);
document.getElementById("showMoreBtn").addEventListener("click", showMore);
document.getElementById("exportAllBtn").addEventListener("click", exportAllRecords);