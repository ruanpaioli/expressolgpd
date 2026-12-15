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
function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'getRoom') return json_(getRoom_(e.parameter.code));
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
  if (body.action) return json_(room_(body));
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

// Duelo ao vivo: salas no CacheService (rapidez) e gravadas na aba 'duelos' (histórico permanente).
// Ações: createRoom, joinRoom, updateRoom (POST) e getRoom (GET ?action=getRoom&code=XXXX).
function roomKey_(code) { return 'room_' + String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); }
function getRoom_(code) {
  const raw = CacheService.getScriptCache().get(roomKey_(code)) || roomRow_(code).json;
  return raw ? {ok: true, room: JSON.parse(raw)} : {ok: false, error: 'not_found'};
}
function room_(body) {
  const cache = CacheService.getScriptCache();
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    const save = room => { cache.put(roomKey_(room.code), JSON.stringify(room), 21600); saveRoomRow_(room); return {ok: true, code: room.code, seed: room.seed, room: room}; };
    if (body.action === 'createRoom') {
      const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      do { code = ''; for (let i = 0; i < 4; i++) code += letters[Math.floor(Math.random() * letters.length)]; } while (cache.get(roomKey_(code)) || roomRow_(code).json);
      return save({code: code, seed: Math.floor(Math.random() * 4294967296), p1: {name: String(body.name || '').slice(0, 60), distance: 0, over: false}, p2: null});
    }
    const found = getRoom_(body.code);
    if (!found.ok) return found;
    const room = found.room;
    if (body.action === 'joinRoom') {
      if (room.p2) return {ok: false, error: 'full'};
      room.p2 = {name: String(body.name || '').slice(0, 60), distance: 0, over: false};
      return save(room);
    }
    if (body.action === 'updateRoom') {
      const key = Number(body.player) === 2 ? 'p2' : 'p1';
      const prev = room[key] || {};
      room[key] = Object.assign({}, prev, {distance: Math.max(prev.distance || 0, Number(body.distance) || 0), over: !!body.over || !!prev.over});
      return save(room);
    }
    return {ok: false, error: 'invalid_argument'};
  } finally { lock.releaseLock(); }
}

function duelSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName('duelos');
  if (!sh) { sh = ss.insertSheet('duelos'); sh.appendRow(['codigo', 'atualizado', 'jogador1', 'metros1', 'jogador2', 'metros2', 'json']); }
  return sh;
}
function roomRow_(code) {
  const key = roomKey_(code).slice(5), sh = duelSheet_(), last = sh.getLastRow();
  if (!key || last < 2) return {row: 0, json: null};
  const codes = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = codes.length - 1; i >= 0; i--) if (String(codes[i][0]) === key) return {row: i + 2, json: sh.getRange(i + 2, 7).getValue() || null};
  return {row: 0, json: null};
}
function saveRoomRow_(room) {
  const sh = duelSheet_(), p1 = room.p1 || {}, p2 = room.p2 || {};
  const values = [[room.code, new Date(), p1.name || '', p1.distance || 0, p2.name || '', p2.distance || 0, JSON.stringify(room)]];
  const found = roomRow_(room.code);
  if (found.row) sh.getRange(found.row, 1, 1, 7).setValues(values); else sh.appendRow(values[0]);
}
