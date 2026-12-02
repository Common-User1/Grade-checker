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

// The most records to show in the Recent Grade Records table
const RECENT_LIMIT = 8;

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

// Show one message in the Recent Grade Records table
function showRecentMessage(text) {
  let body = document.getElementById("recentBody");
  body.innerHTML = "";

  let row = document.createElement("tr");
  let cell = document.createElement("td");

  cell.colSpan = 6;
  cell.className = "empty-message";
  cell.textContent = text;

  row.appendChild(cell);
  body.appendChild(row);
}

// Show the empty state (when there are no records) or the table
function showEmptyState(show) {
  document.getElementById("emptyState").hidden = !show;
  document.getElementById("recentTableWrap").hidden = show;
}

// Show the newest records in the Recent Grade Records table
function showRecent(records) {
  if (records.length === 0) {
    showEmptyState(true);
    return;
  }

  showEmptyState(false);

  let newest = records.slice().sort(function (a, b) {
    return timeOf(b) - timeOf(a);
  }).slice(0, RECENT_LIMIT);

  let body = document.getElementById("recentBody");
  body.innerHTML = "";

  for (let i = 0; i < newest.length; i++) {
    let record = newest[i];
    let row = document.createElement("tr");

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
    let link = document.createElement("a");

    if (record.level === "college") {
      link.href = "college.html";
    } else {
      link.href = "highschool.html";
    }

    link.textContent = "Open";
    actionCell.appendChild(link);
    row.appendChild(actionCell);

    body.appendChild(row);
  }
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
  showRecentMessage("Saved data could not be read.");
} else {
  document.getElementById("hsCount").textContent = savedText(countLevel(records, "highschool"));
  document.getElementById("collegeCount").textContent = savedText(countLevel(records, "college"));
  showStats(computeStats(records));
  showRecent(records);
}