/**
 * Stash — Email-based License Verification (Google Apps Script Web App)
 * ---------------------------------------------------------------------------
 * Google Sheet me ek tab "Buyers" banao, row 1 me headers:
 *    A: email        B: devices        C: max_devices
 * Buyer emails column A me aate hain (Zapier/Pabbly se auto, ya manually).
 * "devices" aur "max_devices" khud manage ho jate hain (max_devices blank = 2).
 *
 * SECRET ko apna random string banao, aur extension (main.js) me bhi WAHI daalo.
 */

var SECRET = "CHANGE_ME_SECRET";   // <-- apna random secret (extension me same)
var SHEET_NAME = "Buyers";
var DEFAULT_MAX_DEVICES = 2;

function doGet(e)  { return handle(e); }
function doPost(e) { return handle(e); }

function handle(e) {
  var p = (e && e.parameter) || {};
  var out = { valid: false };

  if (SECRET && p.secret !== SECRET) { out.reason = "bad_secret"; return json(out); }

  var email = String(p.email || "").trim().toLowerCase();
  var deviceId = String(p.deviceId || "").trim();
  if (!email) { out.reason = "no_email"; return json(out); }

  var lock = LockService.getScriptLock();
  try { lock.tryLock(5000); } catch (err) {}

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];
    var rows = sh.getDataRange().getValues();

    for (var i = 0; i < rows.length; i++) {
      var rowEmail = String(rows[i][0] || "").trim().toLowerCase();
      if (!rowEmail || rowEmail !== email) continue;

      var devices = String(rows[i][1] || "").split(",")
        .map(function (s) { return s.trim(); })
        .filter(function (s) { return s.length; });
      var maxDev = parseInt(rows[i][2], 10);
      if (isNaN(maxDev) || maxDev < 1) maxDev = DEFAULT_MAX_DEVICES;

      // already-activated device → allow
      if (deviceId && devices.indexOf(deviceId) >= 0) { out.valid = true; out.reason = "known_device"; return json(out); }

      // room for a new device → activate
      if (devices.length < maxDev) {
        if (deviceId) { devices.push(deviceId); sh.getRange(i + 1, 2).setValue(devices.join(",")); }
        out.valid = true; out.reason = "activated"; return json(out);
      }

      out.reason = "device_limit"; return json(out);
    }

    out.reason = "not_found";
    return json(out);
  } catch (err) {
    out.reason = "error"; out.error = String(err);
    return json(out);
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
