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

    if (current === undefined || (records[i].updatedAt || "") > (current.updatedAt || "")) {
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
} else {
  document.getElementById("hsCount").textContent = savedText(countLevel(records, "highschool"));
  document.getElementById("collegeCount").textContent = savedText(countLevel(records, "college"));
  showStats(computeStats(records));
}