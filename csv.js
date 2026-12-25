// CSV script: makes a CSV file from a list of rows and downloads it

// Make one value safe for a CSV file
function csvCell(value) {
  if (value === undefined || value === null) {
    return "";
  }

  if (typeof value === "number") {
    return String(value);
  }

  let text = String(value);

  // A text that starts with = + - @ (or a tab or a return) can run as a formula in Excel,
  // so we put a ' in front of it
  if (/^[=+\-@\t\r]/.test(text)) {
    text = "'" + text;
  }

  // Put quotes around the text when it has a comma, a quote, or a new line
  if (/[",\r\n]/.test(text)) {
    text = '"' + text.replace(/"/g, '""') + '"';
  }

  return text;
}

// Make the text of a CSV file from a list of rows (each row is a list of values)
function makeCsv(rows) {
  let lines = [];

  for (let i = 0; i < rows.length; i++) {
    let cells = [];

    for (let j = 0; j < rows[i].length; j++) {
      cells.push(csvCell(rows[i][j]));
    }

    lines.push(cells.join(","));
  }

  return lines.join("\r\n") + "\r\n";
}

// Get today's date as text, for example "2026-12-22" (the date on this computer)
function todayText() {
  let now = new Date();
  let month = String(now.getMonth() + 1).padStart(2, "0");
  let day = String(now.getDate()).padStart(2, "0");

  return now.getFullYear() + "-" + month + "-" + day;
}

// Download a CSV file. The file starts with a BOM, so Excel shows letters like "ñ" correctly.
function downloadCsv(filename, rows) {
  let blob = new Blob(["\uFEFF" + makeCsv(rows)], { type: "text/csv;charset=utf-8" });
  let url = URL.createObjectURL(blob);

  let link = document.createElement("a");
  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);
}