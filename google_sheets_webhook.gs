const SHEET_NAME = "leads";
const SECRET_TOKEN = "troque-este-token";

const HEADERS = [
  "source_id",
  "created_at",
  "name",
  "email",
  "phone",
  "children_count",
  "children_between_age_tier",
  "device_type",
  "income_range",
  "origin",
  "school_type",
  "status",
  "classification",
  "dinx_status",
];

function doPost(e) {
  const payload = JSON.parse(e.postData.contents || "{}");
  if (SECRET_TOKEN && payload.token !== SECRET_TOKEN) {
    return jsonResponse({ ok: false, error: "unauthorized" }, 401);
  }

  const sheet = getSheet();
  ensureHeaders(sheet);
  upsertRow(sheet, payload);

  return jsonResponse({ ok: true });
}

function getSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  return spreadsheet.getSheetByName(SHEET_NAME) || spreadsheet.insertSheet(SHEET_NAME);
}

function ensureHeaders(sheet) {
  const current = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  const missing = HEADERS.some((header, index) => current[index] !== header);
  if (missing) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
}

function upsertRow(sheet, payload) {
  const sourceId = String(payload.source_id || "");
  const row = HEADERS.map((header) => payload[header] ?? "");
  const lastRow = sheet.getLastRow();

  if (sourceId && lastRow > 1) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues().flat();
    const index = ids.findIndex((id) => String(id) === sourceId);
    if (index >= 0) {
      sheet.getRange(index + 2, 1, 1, HEADERS.length).setValues([row]);
      return;
    }
  }

  sheet.appendRow(row);
}

function jsonResponse(body, status) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: status || 200, ...body }))
    .setMimeType(ContentService.MimeType.JSON);
}
