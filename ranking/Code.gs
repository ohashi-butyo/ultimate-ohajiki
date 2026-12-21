/**
 * アルティメットおはじき：みんなの強さランキングの集計
 *
 * Googleスプレッドシートに付けて「ウェブアプリ」として公開するスクリプト。
 * ゲームから届いた「強い・普通・弱い」の票を、シート「votes」に
 * 1端末×1技につき1行で保存し、技ごとの合計を返す。
 *
 * 行の形：client（端末ごとのランダムなID）, skill（技のID）, rating（s/n/w）, updated（日時）
 * 名前などの個人情報は受け取らない。
 */
var SHEET_NAME = "votes";
var MAX_ROWS = 20000;        // いたずらで無限に増えないための上限
var CLIENT_RE = /^[0-9a-z_-]{8,64}$/i;
var SKILL_RE = /^[a-z0-9_]{1,32}$/;
var RATINGS = {s: true, n: true, w: true};

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(["client", "skill", "rating", "updated"]);
  }
  return sh;
}

function rows_(sh) {
  var last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, 3).getValues();
}

function summary_(rows) {
  var tallies = {}, voters = {};
  rows.forEach(function (r) {
    var client = String(r[0]), skill = String(r[1]), rating = String(r[2]);
    if (!client || !skill || !RATINGS[rating]) return;
    var t = tallies[skill] || (tallies[skill] = {s: 0, n: 0, w: 0});
    t[rating]++;
    voters[client] = true;
  });
  return {ok: true, tallies: tallies, voters: Object.keys(voters).length};
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  return json_(summary_(rows_(sheet_())));
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ok: false, error: "bad json"});
  }
  var client = String(body.client || ""), skill = String(body.skill || "");
  var rating = String(body.rating || "");
  if (body.action !== "vote" || !CLIENT_RE.test(client) || !SKILL_RE.test(skill) ||
      (rating && !RATINGS[rating])) {
    return json_({ok: false, error: "bad vote"});
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = sheet_();
    var rows = rows_(sh);
    var at = -1;
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][0]) === client && String(rows[i][1]) === skill) { at = i; break; }
    }
    if (at >= 0 && rating) {               // 評価を変えた
      sh.getRange(at + 2, 3, 1, 2).setValues([[rating, new Date()]]);
      rows[at][2] = rating;
    } else if (at >= 0) {                  // 取り消した
      sh.deleteRow(at + 2);
      rows.splice(at, 1);
    } else if (rating && rows.length < MAX_ROWS) { // 新しい票
      sh.appendRow([client, skill, rating, new Date()]);
      rows.push([client, skill, rating]);
    }
    return json_(summary_(rows));
  } finally {
    lock.releaseLock();
  }
}
