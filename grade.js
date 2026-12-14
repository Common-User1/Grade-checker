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

// The grading systems that can be chosen for a College record.
// "higherIsBetter" tells if a higher grade is a better grade.
const GRADING_SCALES = {
  percent: {
    name: "Percent (0 to 100)",
    minimum: 0,
    maximum: 100,
    decimals: 0,
    passingGrade: GRADING.passingGrade,
    higherIsBetter: true
  },
  numeric: {
    name: "1.00 to 5.00",
    minimum: 1,
    maximum: 5,
    decimals: 2,
    passingGrade: 3,
    higherIsBetter: false
  }
};

// Get the grading system of a record. Old records do not have one, so they use percent.
function scaleOf(record) {
  if (record.gradingScale && GRADING_SCALES[record.gradingScale]) {
    return record.gradingScale;
  }

  return "percent";
}

// Check if all grades are inside the range of a grading system
function isValidForScale(list, scaleKey) {
  let scale = GRADING_SCALES[scaleKey];

  for (let i = 0; i < list.length; i++) {
    if (list[i] < scale.minimum || list[i] > scale.maximum) {
      return false;
    }
  }

  return true;
}

// Check if a grade is a pass in a grading system
function isPassing(grade, scaleKey) {
  let scale = GRADING_SCALES[scaleKey];

  if (scale.higherIsBetter) {
    return grade >= scale.passingGrade;
  }

  return grade <= scale.passingGrade;
}

// Write the range of a grading system, for example "0 to 100" or "1.00 to 5.00"
function describeRange(scaleKey) {
  let scale = GRADING_SCALES[scaleKey];

  return scale.minimum.toFixed(scale.decimals) + " to " + scale.maximum.toFixed(scale.decimals);
}

// Write what a grading system means, for example "Grades from 0 to 100. 75 or higher passes."
function describeScale(scaleKey) {
  let scale = GRADING_SCALES[scaleKey];
  let passing = scale.passingGrade.toFixed(scale.decimals);
  let rule = passing + " or higher passes.";

  if (!scale.higherIsBetter) {
    rule = passing + " or lower passes (a lower grade is better).";
  }

  return "Grades from " + describeRange(scaleKey) + ". " + rule;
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