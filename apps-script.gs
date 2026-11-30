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
  const photos = photos_(docs.map(d => d.id));
  docs.forEach(d => { if (photos[d.id]) d.photo = photos[d.id]; });
  // photoApi: indica se o serviço People API está ativo (ajuda a diagnosticar fotos que não aparecem)
  return json_({docs, photoApi: typeof People !== 'undefined', v: 2});
}
// Fotos do perfil Google (diretório da empresa). Precisa do serviço avançado "People API" ativado no Apps Script
// (Serviços > + > People API). Sem ele, o ranking funciona normalmente, só sem fotos.
// As fotos ficam guardadas por 6 horas para não consultar o Google a cada carregamento.
function photos_(emails) {
  const cache = CacheService.getScriptCache(), out = {};
  let saved = {};
  try { saved = JSON.parse(cache.get('photos') || '{}'); } catch (e) {}
  if (typeof People === 'undefined') return saved;
  let changed = false;
  emails.forEach(email => {
    if (email in saved) { out[email] = saved[email]; return; }
    let url = '';
    try {
      const res = People.People.searchDirectoryPeople({query: email, readMask: 'photos,emailAddresses', sources: ['DIRECTORY_SOURCE_TYPE_DOMAIN_PROFILE']});
      const person = (res.people || []).find(p => (p.emailAddresses || []).some(e => String(e.value).toLowerCase() === email)) || null;
      const photo = person && (person.photos || []).find(ph => !ph.default);
      if (photo) url = photo.url.replace(/=s\d+(-c)?$/, '=s96-c');
    } catch (e) { return; } // falhou: não guarda, tenta de novo na próxima
    saved[email] = out[email] = url; changed = true;
  });
  if (changed) cache.put('photos', JSON.stringify(saved), 21600);
  return out;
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

// Rode uma vez pelo editor (selecione limparFotos e clique em Executar) para apagar as fotos guardadas.
function limparFotos() { CacheService.getScriptCache().remove('photos'); }
// Teste: mostra no registro o que o diretório devolve para um e-mail.
function testeFoto() {
  const res = People.People.searchDirectoryPeople({query: 'ruan.paioli@dponet.com.br', readMask: 'photos,emailAddresses', sources: ['DIRECTORY_SOURCE_TYPE_DOMAIN_PROFILE']});
  Logger.log(JSON.stringify(res));
}
