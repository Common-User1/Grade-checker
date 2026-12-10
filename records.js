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

// Names of the old places where students were saved
const OLD_KEYS = {
  highschool: "students_hs",
  college: "students"
};

// The note that says the old list of a level was already moved, for example "gradeRecordsMigrated_college"
function migratedKey(level) {
  return "gradeRecordsMigrated_" + level;
}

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

// Make one list from the records already in the new list plus the old list of one level
// ("highschool" or "college"). This only builds the list. It does not save anything.
function buildMergedRecords(level) {
  let merged = loadRecords();
  let oldList = readOldList(OLD_KEYS[level]);
  let now = nowIso();

  for (let i = 0; i < oldList.length; i++) {
    let record = oldList[i];

    if (!record.id) {
      record.id = createId();
    }

    if (!record.createdAt) {
      record.createdAt = now;
    }

    if (!record.updatedAt) {
      record.updatedAt = record.createdAt;
    }

    record.level = level;

    if (findRecordIndex(merged, record.id) === -1) {
      merged.push(record);
    }
  }

  return merged;
}

// Move the old saved students of one level into the new list. The old data stays in the
// browser as a backup. This runs only once for each level.
function migrateOldRecords(level) {
  if (localStorage.getItem(migratedKey(level)) === "yes") {
    return;
  }

  let merged = buildMergedRecords(level);
  saveRecords(merged);
  localStorage.setItem(migratedKey(level), "yes");
}

// Make a text that is the same even with other capital letters or extra spaces
function normalizeText(text) {
  return String(text || "").trim().toLowerCase().replace(/\s+/g, " ");
}

// Find another record of the same level with the same Student ID and school year.
// If a semester is given, the semester must be the same too (for College).
// Gives null if there is none. The record with the ID "ignoreId" is skipped.
function findDuplicateRecord(records, level, studentId, schoolYear, ignoreId, semester) {
  let id = normalizeText(studentId);
  let year = normalizeText(schoolYear);
  let term = normalizeText(semester);

  for (let i = 0; i < records.length; i++) {
    let other = records[i];

    if (other.id === ignoreId || other.level !== level) {
      continue;
    }

    if (normalizeText(other.studentId) !== id || normalizeText(other.schoolYear) !== year) {
      continue;
    }

    if (semester !== undefined && normalizeText(other.semester) !== term) {
      continue;
    }

    return other;
  }

  return null;
}

// Find another record of the same level with the same Student ID but a different name.
// Gives null if there is none, or if another record has the same ID and the same name.
// The record with the ID "ignoreId" is skipped.
function findSameIdOtherName(records, level, studentId, name, ignoreId) {
  let id = normalizeText(studentId);
  let fullName = normalizeText(name);
  let different = null;

  for (let i = 0; i < records.length; i++) {
    let other = records[i];

    if (other.id === ignoreId || other.level !== level) {
      continue;
    }

    if (normalizeText(other.studentId) !== id) {
      continue;
    }

    if (normalizeText(other.name) === fullName) {
      return null;
    }

    if (different === null) {
      different = other;
    }
  }

  return different;
}