// Details script: shows all the details of one saved record in a dialog.
// It needs grade.js for the names of the grading systems.

// Give "-" when a value is missing
function textOrDash(value) {
  if (value === undefined || value === null || value === "") {
    return "-";
  }

  return String(value);
}

// Make a date and time that people can read, for example "Nov 30, 2026, 9:15 AM". Gives "-" if it is not good.
function formatDateTime(text) {
  let date = new Date(text);

  if (isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

// Make a small heading for a part of the details
function makeDetailsHeading(text) {
  let heading = document.createElement("h3");
  heading.textContent = text;

  return heading;
}

// Make a list of "label: value" lines from a list of [label, value] pairs
function makeDetailsList(pairs) {
  let list = document.createElement("dl");
  list.className = "details-list";

  for (let i = 0; i < pairs.length; i++) {
    let term = document.createElement("dt");
    term.textContent = pairs[i][0];

    let value = document.createElement("dd");
    value.textContent = textOrDash(pairs[i][1]);

    list.appendChild(term);
    list.appendChild(value);
  }

  return list;
}

// Make a table from a list of column names and a list of rows (each row is a list of values)
function makeDetailsTable(columns, rows) {
  let wrap = document.createElement("div");
  wrap.className = "table-wrap";

  let table = document.createElement("table");
  let head = document.createElement("tr");

  for (let i = 0; i < columns.length; i++) {
    let cell = document.createElement("th");
    cell.textContent = columns[i];
    head.appendChild(cell);
  }

  let thead = document.createElement("thead");
  thead.appendChild(head);
  table.appendChild(thead);

  let body = document.createElement("tbody");

  for (let i = 0; i < rows.length; i++) {
    let row = document.createElement("tr");

    for (let j = 0; j < rows[i].length; j++) {
      let cell = document.createElement("td");
      cell.textContent = textOrDash(rows[i][j]);
      row.appendChild(cell);
    }

    body.appendChild(row);
  }

  table.appendChild(body);
  wrap.appendChild(table);

  return wrap;
}

// Check if a record has the subject details we need to show a table
function hasSubjectData(record) {
  return Array.isArray(record.subjectData) && record.subjectData.length > 0;
}

// Make the parts of the details for a High School record
function makeHighSchoolDetails(record) {
  let parts = [];

  parts.push(makeDetailsHeading("Student information"));
  parts.push(makeDetailsList([
    ["Student ID", record.studentId],
    ["Full name", record.name],
    ["Grade level", "Grade " + record.gradeLevel],
    ["Section", record.section],
    ["School year", record.schoolYear]
  ]));

  parts.push(makeDetailsHeading("Subjects"));

  let highest = null;
  let lowest = null;

  if (hasSubjectData(record) && record.subjectData[0].quarters) {
    let rows = [];

    for (let i = 0; i < record.subjectData.length; i++) {
      let subject = record.subjectData[i];
      let quarters = subject.quarters || [];

      rows.push([subject.name, quarters[0], quarters[1], quarters[2], quarters[3], Number(subject.finalGrade).toFixed(2)]);

      if (highest === null || subject.finalGrade > highest.finalGrade) {
        highest = subject;
      }

      if (lowest === null || subject.finalGrade < lowest.finalGrade) {
        lowest = subject;
      }
    }

    parts.push(makeDetailsTable(["Subject", "Q1", "Q2", "Q3", "Q4", "Final grade"], rows));
  } else {
    parts.push(makeDetailsList([["Subjects", record.subjects]]));
  }

  let count = "-";
  let highestText = "-";
  let lowestText = "-";

  if (highest !== null) {
    count = record.subjectData.length;
    highestText = Number(highest.finalGrade).toFixed(2) + " (" + highest.name + ")";
    lowestText = Number(lowest.finalGrade).toFixed(2) + " (" + lowest.name + ")";
  }

  parts.push(makeDetailsHeading("Result"));
  parts.push(makeDetailsList([
    ["Subjects", count],
    ["Highest grade", highestText],
    ["Lowest grade", lowestText],
    ["General average", record.average],
    ["Remark", record.remark],
    ["Honors", record.honors]
  ]));

  return parts;
}

// Write a GWA with its equivalent, for example "87.50 (2.00)". No equivalent gives only the GWA.
function gwaWithEquivalent(gwa, equivalent) {
  if (gwa === undefined || gwa === null || gwa === "") {
    return "-";
  }

  if (equivalent) {
    return gwa + " (" + equivalent + ")";
  }

  return String(gwa);
}

// Make the parts of the details for a College record
function makeCollegeDetails(record) {
  let parts = [];
  let scaleKey = scaleOf(record);

  parts.push(makeDetailsHeading("Student information"));
  parts.push(makeDetailsList([
    ["Student ID", record.studentId],
    ["Full name", record.name],
    ["Course / Program", record.course],
    ["Year level", record.yearLevel],
    ["Section", record.section],
    ["School year", record.schoolYear],
    ["Semester", record.semester],
    ["Grading system", GRADING_SCALES[scaleKey].name]
  ]));

  parts.push(makeDetailsHeading("Subjects"));

  let totalUnits = "-";
  let count = "-";

  if (hasSubjectData(record) && record.subjectData[0].midterm !== undefined) {
    let rows = [];
    let units = 0;

    for (let i = 0; i < record.subjectData.length; i++) {
      let subject = record.subjectData[i];

      rows.push([subject.code, subject.name, subject.units, subject.midterm, subject.finalTerm]);
      units = units + Number(subject.units);
    }

    count = record.subjectData.length;
    totalUnits = Math.round(units * 100) / 100;

    parts.push(makeDetailsTable(["Code", "Subject", "Units", "Midterm", "Final Term"], rows));
  } else {
    parts.push(makeDetailsList([["Subjects", record.subjects]]));
  }

  parts.push(makeDetailsHeading("Result"));
  parts.push(makeDetailsList([
    ["Subjects", count],
    ["Total units", totalUnits],
    ["Midterm GWA", gwaWithEquivalent(record.midtermGwa, record.midtermEq)],
    ["Final Term GWA", gwaWithEquivalent(record.finalGwa, record.finalEq)],
    ["Overall GWA", gwaWithEquivalent(record.average, record.equivalent)],
    ["Remark", record.remark]
  ]));

  return parts;
}

// Make all the parts of the details of a record: the title, the sections, and the record information
function makeRecordContent(record) {
  let content = [];

  let title = document.createElement("h2");
  title.className = "dialog-title";
  title.textContent = record.name;
  content.push(title);

  let level = document.createElement("p");
  level.className = "dialog-subtitle";

  if (record.level === "college") {
    level.textContent = "College record";
  } else {
    level.textContent = "High School record";
  }

  content.push(level);

  let parts = [];

  if (record.level === "college") {
    parts = makeCollegeDetails(record);
  } else {
    parts = makeHighSchoolDetails(record);
  }

  for (let i = 0; i < parts.length; i++) {
    content.push(parts[i]);
  }

  if (record.remarks) {
    content.push(makeDetailsHeading("Remarks"));

    let remarks = document.createElement("p");
    remarks.className = "details-remarks";
    remarks.textContent = record.remarks;
    content.push(remarks);
  }

  content.push(makeDetailsHeading("Record information"));
  content.push(makeDetailsList([
    ["Record ID", record.id],
    ["Created", formatDateTime(record.createdAt)],
    ["Last updated", formatDateTime(record.updatedAt)]
  ]));

  return content;
}

// Show all the details of a record in a dialog
function showRecordDetails(record) {
  let dialog = document.createElement("dialog");
  dialog.className = "dialog dialog-wide";
  dialog.setAttribute("aria-label", "Record details");

  let content = makeRecordContent(record);

  for (let i = 0; i < content.length; i++) {
    dialog.appendChild(content[i]);
  }

  let printBtn = document.createElement("button");
  printBtn.type = "button";
  printBtn.textContent = "Print";

  let closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.textContent = "Close";

  let actions = document.createElement("div");
  actions.className = "dialog-actions";
  actions.appendChild(printBtn);
  actions.appendChild(closeBtn);
  dialog.appendChild(actions);

  document.body.appendChild(dialog);

  dialog.addEventListener("close", function () {
    dialog.remove();
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) {
      dialog.close();
    }
  });

    printBtn.addEventListener("click", function () {
    printRecord(record);
  });

  closeBtn.addEventListener("click", function () {
    dialog.close();
  });

  dialog.showModal();
  closeBtn.focus();
}

// Print the details of a record. The record is put in a print area that only shows when printing.
function printRecord(record) {
  // Remove an old print area, if there is one
  let old = document.querySelector(".print-area");

  if (old !== null) {
    old.remove();
  }

  let area = document.createElement("div");
  area.className = "print-area";

  let heading = document.createElement("p");
  heading.className = "print-heading";
  heading.textContent = "Grade Checker - Grade Record";
  area.appendChild(heading);

  let content = makeRecordContent(record);

  for (let i = 0; i < content.length; i++) {
    area.appendChild(content[i]);
  }

  let footer = document.createElement("p");
  footer.className = "print-footer";
  footer.textContent = "Printed on " + formatDateTime(new Date().toISOString());
  area.appendChild(footer);

  document.body.appendChild(area);
  document.body.classList.add("printing");

  // When printing is done (or cancelled), go back to normal
  window.addEventListener("afterprint", function () {
    document.body.classList.remove("printing");
    area.remove();
  }, { once: true });

  window.print();
}