/**
 * Vitalis Wound Care LLC - Google Sheets Booking Receiver & Auto-Formatter
 *
 * FIRST-TIME SETUP:
 * 1. Create a Google Sheet (personal Gmail for testing, or Vitalis BAA Google Workspace
 *    before accepting real patients). Keep Share access set to "Restricted".
 * 2. Open Extensions -> Apps Script, replace everything with this file, and Save.
 * 3. Select `setupSheet` in the top toolbar and click Run once to create/format the
 *    `Bookings` sheet (columns, colors, status dropdowns) and authorize permissions.
 * 4. Click Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone.
 * 5. Paste the generated `/exec` URL into `BOOKING_ENDPOINT` inside `book.html`.
 *
 * UPDATING AFTER TESTING:
 * If you update this script later, run `setupSheet` once to refresh existing rows, then click
 * Deploy -> Manage deployments -> Edit (pencil) -> Version: "New version" -> Deploy
 * (keeping the exact same `/exec` URL!).
 */

var SHEET_NAME = 'Bookings';
var SEND_EMAIL_ALERT = true;
var ALSO_NOTIFY_SHEET_OWNER = true;
// Keep empty [] so only the Sheet owner (admin@vitaliswoundcare.com) receives alerts
var EXTRA_NOTIFY_EMAILS = [];

var STATUS_OPTIONS = ['New', 'Contacted', 'Scheduled', 'Completed', 'Cancelled'];

var COLUMNS = [
  { header: 'Submitted At', width: 165, align: 'left' },
  { header: 'Status', width: 120, align: 'center' },
  { header: 'Preferred Day', width: 135, align: 'left' },
  { header: 'Preferred Time', width: 115, align: 'center' },
  { header: 'Visit Reason', width: 195, align: 'left' },
  { header: 'Service State', width: 110, align: 'center' },
  { header: 'Patient Name', width: 170, align: 'left' },
  { header: 'Date of Birth', width: 115, align: 'center' },
  { header: 'Phone', width: 140, align: 'left' },
  { header: 'Email', width: 205, align: 'left' },
  { header: 'Home Address', width: 245, align: 'left' },
  { header: 'Referred by HH', width: 115, align: 'center' },
  { header: 'HH Agency Name', width: 190, align: 'left' },
  { header: 'HH Coordinator', width: 170, align: 'left' },
  { header: 'HH Phone / Fax', width: 140, align: 'left' },
  { header: 'HH Email', width: 195, align: 'left' },
  { header: 'HH Referral Notes', width: 225, align: 'left' },
  { header: 'Insurance Provider', width: 175, align: 'left' },
  { header: 'Insurance ID', width: 155, align: 'left' },
  { header: 'Patient Notes', width: 265, align: 'left' }
];

function setupSheet() {
  var sheet = getOrCreateSheet_();
  applySheetDesign_(sheet);
  var lastRow = sheet.getLastRow();
  for (var r = 2; r <= lastRow; r++) {
    styleDataRow_(sheet, r);
  }
}

function doGet() {
  return jsonResponse_({
    ok: true,
    service: 'Vitalis Wound Care Booking Endpoint'
  });
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: 'Missing request payload.' });
    }

    var data = JSON.parse(e.postData.contents);
    if (!data || !data.name || !data.phone) {
      return jsonResponse_({ ok: false, error: 'Missing required patient name or phone.' });
    }

    var sheet = getOrCreateSheet_();
    var timestamp = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || 'America/Chicago',
      'yyyy-MM-dd hh:mm a z'
    );

    var rowValues = [
      timestamp,
      'New',
      safeCell_(data.preferredDay),
      safeCell_(data.preferredTime),
      safeCell_(data.visitType),
      safeCell_(data.state),
      safeCell_(data.name),
      safeCell_(data.dob),
      safeCell_(data.phone),
      safeCell_(data.email || 'Not provided'),
      safeCell_(data.address),
      data.isHHReferral ? 'Yes' : 'No',
      safeCell_(data.isHHReferral ? data.hhAgency : ''),
      safeCell_(data.isHHReferral ? data.hhContact : ''),
      safeCell_(data.isHHReferral ? data.hhPhone : ''),
      safeCell_(data.isHHReferral ? (data.hhEmail || 'Not provided') : ''),
      safeCell_(data.isHHReferral ? (data.hhNotes || 'None') : ''),
      safeCell_(data.insurance),
      safeCell_(data.insuranceID),
      safeCell_(data.notes || 'None')
    ];

    sheet.appendRow(rowValues);
    var rowNum = sheet.getLastRow();
    styleDataRow_(sheet, rowNum);

    if (SEND_EMAIL_ALERT) {
      sendDeidentifiedAlert_(data, rowNum);
    }

    return jsonResponse_({ ok: true, row: rowNum });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : 'Unable to save booking.'
    });
  }
}

function getOrCreateSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    var headers = COLUMNS.map(function (c) { return c.header; });
    sheet.appendRow(headers);
    applySheetDesign_(sheet);
  }
  return sheet;
}

function applySheetDesign_(sheet) {
  var colCount = COLUMNS.length;
  var headerRange = sheet.getRange(1, 1, 1, colCount);
  headerRange
    .setFontFamily('Inter')
    .setFontSize(10)
    .setFontWeight('bold')
    .setBackground('#0B1B6B')
    .setFontColor('#FFFFFF')
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('left')
    .setWrap(true);

  sheet.setRowHeight(1, 38);
  sheet.setFrozenRows(1);

  for (var i = 0; i < colCount; i++) {
    sheet.setColumnWidth(i + 1, COLUMNS[i].width);
    if (COLUMNS[i].align === 'center') {
      sheet.getRange(1, i + 1).setHorizontalAlignment('center');
    }
  }

  applyStatusConditionalFormatting_(sheet);
}

function styleDataRow_(sheet, rowNum) {
  var colCount = COLUMNS.length;
  var rowRange = sheet.getRange(rowNum, 1, 1, colCount);
  var rowBg = rowNum % 2 === 0 ? '#FFFFFF' : '#F4F7FC';

  rowRange
    .setFontFamily('Inter')
    .setFontSize(10)
    .setFontWeight('normal')
    .setFontColor('#1B2350')
    .setBackground(rowBg)
    .setVerticalAlignment('middle')
    .setWrap(true)
    .setBorder(true, false, true, false, false, false, '#E2E8F4', SpreadsheetApp.BorderStyle.SOLID);

  for (var i = 0; i < colCount; i++) {
    sheet.getRange(rowNum, i + 1).setHorizontalAlignment(COLUMNS[i].align);
  }

  // Highlight Patient Name (Col 7) and Status cell (Col 2) dropdown
  sheet.getRange(rowNum, 7).setFontWeight('bold').setFontColor('#0B1B6B');

  var statusCell = sheet.getRange(rowNum, 2);
  var statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(STATUS_OPTIONS, true)
    .setAllowInvalid(false)
    .build();
  statusCell.setDataValidation(statusRule).setFontWeight('bold');
}

function applyStatusConditionalFormatting_(sheet) {
  var statusColRange = sheet.getRange('B2:B2000');
  var palette = [
    { text: 'New', bg: '#DBEAFE', fg: '#1E40AF' },
    { text: 'Contacted', bg: '#FEF3C7', fg: '#92400E' },
    { text: 'Scheduled', bg: '#E0E7FF', fg: '#3730A3' },
    { text: 'Completed', bg: '#DCFCE7', fg: '#166534' },
    { text: 'Cancelled', bg: '#FEE2E2', fg: '#991B1B' }
  ];

  var rules = palette.map(function (item) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(item.text)
      .setBackground(item.bg)
      .setFontColor(item.fg)
      .setBold(true)
      .setRanges([statusColRange])
      .build();
  });

  sheet.setConditionalFormatRules(rules);
}

// Neutralize leading spreadsheet formula characters to prevent formula injection.
function safeCell_(value) {
  var str = value === null || value === undefined ? '' : String(value).trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

// De-identified alert keeps patient PHI (name, DOB, address, member ID) out of email.
function sendDeidentifiedAlert_(data, rowNum) {
  var candidates = EXTRA_NOTIFY_EMAILS.slice();
  if (ALSO_NOTIFY_SHEET_OWNER) {
    var ownerEmail = Session.getEffectiveUser().getEmail();
    if (ownerEmail) candidates.push(ownerEmail);
  }

  var seen = {};
  var recipients = [];
  for (var i = 0; i < candidates.length; i++) {
    var email = String(candidates[i] || '').trim();
    var key = email.toLowerCase();
    if (email && !seen[key]) {
      seen[key] = true;
      recipients.push(email);
    }
  }
  if (!recipients.length) return;

  var stateLabel = data.state || 'Unknown state';
  var referralLabel = data.isHHReferral ? 'Home Health (HH) Referral' : 'Patient / Family';
  var subject = 'Vitalis: New Booking Request (' + stateLabel + ' - Row #' + rowNum + ')';
  var body =
    'A new home visit request has been logged in the Vitalis Bookings sheet.\n\n' +
    'Sheet Row: #' + rowNum + '\n' +
    'Service State: ' + stateLabel + '\n' +
    'Preferred Slot: ' + (data.preferredDay || '') + ' at ' + (data.preferredTime || '') + '\n' +
    'Visit Reason: ' + (data.visitType || '') + '\n' +
    'Source: ' + referralLabel + '\n\n' +
    'Please open the Google Sheet to review patient contact and insurance details.';

  MailApp.sendEmail(recipients.join(','), subject, body);
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
