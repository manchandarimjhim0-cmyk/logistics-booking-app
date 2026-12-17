/**
 * Google Apps Script — Logistics Booking Web App
 *
 * Setup steps:
 * 1. Create a new Google Sheet.
 * 2. Open Extensions -> Apps Script.
 * 3. Replace the default Code.gs contents with this file.
 * 4. Click Deploy -> New deployment -> Web app.
 * 5. Set "Execute as" to "Me" and "Who has access" to "Anyone".
 * 6. Copy the generated Web App URL into your .env file as VITE_GOOGLE_SCRIPT_URL.
 */

const SHEET_NAME = 'Bookings';

function getOrCreateSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp', 'Source Location', 'Destination Location', 'Mobile Number']);
    const headerRange = sheet.getRange(1, 1, 1, 4);
    headerRange.setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function parsePayload(e) {
  if (e && e.postData && e.postData.contents) {
    const raw = e.postData.contents;
    try {
      return JSON.parse(raw);
    } catch (_) {
      // Fallback if submitted as application/x-www-form-urlencoded
      return e.parameter || {};
    }
  }
  return (e && e.parameter) || {};
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doPost(e) {
  try {
    const data = parsePayload(e);
    const source = String(data.source || '').trim();
    const destination = String(data.destination || '').trim();
    const mobile = String(data.mobile || data.phone || '').trim();
    const timestamp = String(data.timestamp || new Date().toISOString()).trim();

    if (!source || !destination || !mobile) {
      return jsonResponse({
        status: 'error',
        message: 'Missing required fields: source, destination, or mobile.',
      });
    }

    const sheet = getOrCreateSheet();
    sheet.appendRow([timestamp, source, destination, mobile]);

    return jsonResponse({
      status: 'success',
      message: 'Booking recorded successfully.',
      timestamp: timestamp,
    });
  } catch (err) {
    return jsonResponse({
      status: 'error',
      message: err && err.message ? err.message : 'Unable to save booking.',
    });
  }
}

function doGet() {
  return jsonResponse({
    status: 'ok',
    service: 'Logistics Booking Google Sheets Endpoint',
  });
}
