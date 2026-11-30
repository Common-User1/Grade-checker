// Dashboard script: shows how many students are saved for each level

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
} else {
  document.getElementById("hsCount").textContent = savedText(countLevel(records, "highschool"));
  document.getElementById("collegeCount").textContent = savedText(countLevel(records, "college"));
}