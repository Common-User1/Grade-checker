// Records script: shared helpers for saving and loading grade records

// The name used to save all records in the browser
const RECORDS_KEY = "gradeRecords";

// Make a unique ID for a new record, for example "rec_mhx2k3f9a2b1"
function createId() {
  return "rec_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Get the current date and time as text, for example "2026-11-04T11:30:00.000Z"
function nowIso() {
  return new Date().toISOString();
}

// Load all records from the browser.
// Gives an error if the saved data is damaged, so the page can show a warning.
function loadRecords() {
  let saved = localStorage.getItem(RECORDS_KEY);

  if (saved === null) {
    return [];
  }

  let data = JSON.parse(saved);

  if (!Array.isArray(data)) {
    throw new Error("Saved data is not a list");
  }

  return data;
}

// Save all records in the browser
function saveRecords(records) {
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

// Find the position of a record in a list using its ID. Gives -1 if it is not found.
function findRecordIndex(records, id) {
  for (let i = 0; i < records.length; i++) {
    if (records[i].id === id) {
      return i;
    }
  }

  return -1;
}

// Names of the old places where students were saved, and a note that the move was done
const OLD_HIGH_SCHOOL_KEY = "students_hs";
const OLD_COLLEGE_KEY = "students";
const MIGRATED_KEY = "gradeRecordsMigrated";

// Read an old list from the browser. Gives an empty list if it is missing or damaged.
function readOldList(key) {
  let saved = localStorage.getItem(key);

  if (saved === null) {
    return [];
  }

  try {
    let data = JSON.parse(saved);

    if (Array.isArray(data)) {
      return data;
    }
  } catch (error) {
    // The old data is damaged, so we skip it
  }

  return [];
}

// Make one list from the records already in the new list plus the old High School
// and College lists. This only builds the list. It does not save anything.
function buildMergedRecords() {
  let merged = loadRecords();
  let now = nowIso();

  let groups = [
    { list: readOldList(OLD_HIGH_SCHOOL_KEY), level: "highschool" },
    { list: readOldList(OLD_COLLEGE_KEY), level: "college" }
  ];

  for (let g = 0; g < groups.length; g++) {
    for (let i = 0; i < groups[g].list.length; i++) {
      let record = groups[g].list[i];

      if (!record.id) {
        record.id = createId();
      }

      if (!record.createdAt) {
        record.createdAt = now;
      }

      if (!record.updatedAt) {
        record.updatedAt = record.createdAt;
      }

      record.level = groups[g].level;

      if (findRecordIndex(merged, record.id) === -1) {
        merged.push(record);
      }
    }
  }

  return merged;
}

// Move the old saved students into the new list. The old data stays in the browser
// as a backup. This runs only once.
function migrateOldRecords() {
  if (localStorage.getItem(MIGRATED_KEY) === "yes") {
    return;
  }

  let merged = buildMergedRecords();
  saveRecords(merged);
  localStorage.setItem(MIGRATED_KEY, "yes");
}