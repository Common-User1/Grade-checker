// Grade Checker functions

// The grading rules in one place. Change these numbers if your school uses different rules.
const GRADING = {
  // A grade at or above this number is a pass
  passingGrade: 75,

  // Honors, from the highest to the lowest
  honors: [
    { name: "With Highest Honors", minimum: 98 },
    { name: "With High Honors", minimum: 95 },
    { name: "With Honors", minimum: 90 }
  ],

  // The 1.0 to 5.0 equivalent of a percent grade, from the highest to the lowest
  equivalents: [
    { minimum: 97, value: 1.0 },
    { minimum: 94, value: 1.25 },
    { minimum: 91, value: 1.5 },
    { minimum: 88, value: 1.75 },
    { minimum: 85, value: 2.0 },
    { minimum: 82, value: 2.25 },
    { minimum: 79, value: 2.5 },
    { minimum: 76, value: 2.75 },
    { minimum: 75, value: 3.0 }
  ],

  // The equivalent of a grade that is lower than all of the above
  failingEquivalent: 5.0
};

// Compute the average of a list of grades
function computeAverage(list) {
  let total = 0;
  for (let i = 0; i < list.length; i++) {
    total = total + list[i];
  }
  return total / list.length;
}

// Get the remark based on the average
function getRemark(avg) {
  if (avg >= GRADING.passingGrade) {
    return "Passed";
  }
  return "Failed";
}

// Check if all grades are from 0 to 100
function isValid(list) {
  for (let i = 0; i < list.length; i++) {
    if (list[i] < 0 || list[i] > 100) {
      return false;
    }
  }
  return true;
}

// Get the highest grade in a list
function getHighest(list) {
  let highest = list[0];
  for (let i = 1; i < list.length; i++) {
    if (list[i] > highest) {
      highest = list[i];
    }
  }
  return highest;
}

// Compute the weighted average (GWA) using the units of each subject
function computeWeightedAverage(grades, units) {
  let totalPoints = 0;
  let totalUnits = 0;

  for (let i = 0; i < grades.length; i++) {
    totalPoints = totalPoints + grades[i] * units[i];
    totalUnits = totalUnits + units[i];
  }

  return totalPoints / totalUnits;
}

// Round a number to 2 decimal places
function roundTwo(value) {
  return Math.round(value * 100) / 100;
}

// Convert a percent grade to the 1.0 to 5.0 equivalent
function getEquivalent(grade) {
  for (let i = 0; i < GRADING.equivalents.length; i++) {
    if (grade >= GRADING.equivalents[i].minimum) {
      return GRADING.equivalents[i].value;
    }
  }

  return GRADING.failingEquivalent;
}

// Get the honors based on the general average
function getHonors(average, hasFailing) {
  if (hasFailing) {
    return "None";
  }

  for (let i = 0; i < GRADING.honors.length; i++) {
    if (average >= GRADING.honors[i].minimum) {
      return GRADING.honors[i].name;
    }
  }

  return "None";
}

// Check a school year like "2026-2027". The second year must be one more than the first.
function isValidSchoolYear(text) {
  let match = /^(\d{4})-(\d{4})$/.exec(text);

  if (match === null) {
    return false;
  }

  return Number(match[2]) === Number(match[1]) + 1;
}

// Make text safe to show inside HTML (tags like <b> are shown as plain text)
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}