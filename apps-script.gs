// Backend do ranking do Expresso LGPD. Cole este código em uma planilha Google:
// Extensões > Apps Script. Depois: Implantar > Nova implantação > App da Web,
// Executar como: Eu, Quem pode acessar: Qualquer pessoa. Copie a URL para config.js.
const SHEET = 'scores';
function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(['email', 'nome', 'dados']); }
  return sh;
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const docs = rows.filter(r => r[0]).map(r => Object.assign({}, JSON.parse(r[2] || '{}'), {id: r[0], name: r[1]}));
  return json_({docs});
}
function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const id = String(body.id || '').toLowerCase().trim();
  if (!id) return json_({ok: false, error: 'invalid_argument'});
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const sh = sheet_(), vals = sh.getDataRange().getValues();
    const i = vals.findIndex((r, n) => n > 0 && r[0] === id);
    if (body.delete) { if (i > 0) sh.deleteRow(i + 1); return json_({ok: true}); }
    const prev = i > 0 ? JSON.parse(vals[i][2] || '{}') : {};
    const data = body.data || {};
    // Partidas de Competição usadas no mês nunca diminuem
    if (prev.oMonth && prev.oMonth === data.oMonth) data.oUsed = Math.max(prev.oUsed || 0, data.oUsed || 0);
    const row = [id, String(body.name || '').slice(0, 60), JSON.stringify(data)];
    if (i > 0) sh.getRange(i + 1, 1, 1, 3).setValues([row]); else sh.appendRow(row);
    return json_({ok: true});
  } finally { lock.releaseLock(); }
}
