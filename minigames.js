// Minigames do Expresso LGPD. Cada um: {id, name, render(container, onDone(success, metros))}.
// render devolve uma função de limpeza (para o cronômetro). Tempo-limite: TIME_LIMIT segundos.
export const TIME_LIMIT = 75;
export const PRIZE = 400;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const CSS=`.mg{background:#fff;border-radius:18px;padding:16px;max-width:460px;margin:8px auto;box-shadow:0 8px 24px rgba(26,35,64,.18);color:#1a2340;text-align:center;position:relative;z-index:5}
.mg h2{margin:0 0 4px;font-size:1.3rem}.mg .mg-sub{margin:0 0 10px;color:#5a6580;font-size:.92rem}.mg .mg-time{font-weight:800;color:#c8322a}
.mg-grid{display:grid;gap:6px;margin:8px auto;justify-content:center}.mg-cell{width:48px;height:48px;border-radius:8px;border:2px solid #d5deeb;background:#eef3f9;font:800 1.2rem system-ui;color:#1a2340;display:flex;align-items:center;justify-content:center;cursor:pointer}
.mg-cell.ok{background:#3f7d12;color:#fff;border-color:#3f7d12}.mg-cell.near{background:#c99a1e;color:#fff;border-color:#c99a1e}.mg-cell.no{background:#8a93a8;color:#fff;border-color:#8a93a8}
.mg-cell.on{background:#2a5bd7;color:#fff;border-color:#2a5bd7}.mg-cell.given{background:#d5deeb}.mg-cell.bad{border-color:#c8322a}
.mg-words{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.mg-word{padding:10px 4px;border-radius:8px;border:2px solid #d5deeb;background:#eef3f9;font-weight:700;font-size:.8rem;cursor:pointer;color:#1a2340}
.mg-word.sel{background:#1a2340;color:#fff}.mg-group{padding:8px;border-radius:8px;margin:4px 0;color:#fff;font-weight:700;font-size:.85rem}
.mg input{font:800 1.2rem system-ui;text-transform:uppercase;letter-spacing:.3em;width:10ch;text-align:center;padding:6px;border-radius:8px;border:2px solid #d5deeb}
.mg-row{display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap}.mg-learn{text-align:left;background:#eef3f9;border-radius:10px;padding:10px;font-size:.9rem;margin-top:10px}`;
function style() { if(!document.getElementById('mg-style')){const s=document.createElement('style');s.id='mg-style';s.textContent=CSS;document.head.append(s);} }

// Moldura comum: título, cronômetro e tela final com "Saiba mais"
function frame(container,{name,sub},onDone,build) {
  style();
  let left=TIME_LIMIT,finished=false;
  container.innerHTML=`<section class="mg" data-minigame><h2>${esc(name)}</h2><p class="mg-sub">${esc(sub)} <span class="mg-time" data-mg-time>${left} s</span></p><div data-mg-body></div></section>`;
  const body=container.querySelector('[data-mg-body]'),timeNode=container.querySelector('[data-mg-time]');
  const end=(success,learn)=>{
    if(finished)return;finished=true;clearInterval(timer);
    const gain=success?PRIZE:0;
    body.innerHTML=`<h3>${success?'Mandou bem!':'Não foi dessa vez.'}</h3><p>${success?`Você ganhou +${gain} m.`:'Sem perda de vagão. O trem segue.'}</p><div class="mg-learn"><b>Saiba mais.</b> ${learn}</div><div class="mg-row"><button type="button" class="primary" data-mg-continue>Seguir viagem</button></div>`;
    body.querySelector('[data-mg-continue]').onclick=()=>onDone(success,gain);
    body.querySelector('[data-mg-continue]').focus({preventScroll:true});
  };
  const timer=setInterval(()=>{left--;timeNode.textContent=`${Math.max(0,left)} s`;if(left<=0)api.timeout();},1000);
  const api=build(body,end);
  return ()=>{finished=true;clearInterval(timer);};
}

// 1) Cifra: adivinhe a palavra de 5 letras em 5 tentativas
const WORDS=[
  {w:'DADOS',learn:'Dado pessoal é qualquer informação que identifica ou pode identificar uma pessoa (art. 5º, I).'},
  {w:'PRAZO',learn:'Quando você pede acesso aos seus dados, a resposta completa deve vir em até 15 dias (art. 19, II).'},
  {w:'SENHA',learn:'Quem trata dados precisa adotar medidas de segurança para protegê-los, e senha forte é uma delas (art. 46).'},
  {w:'RISCO',learn:'O relatório de impacto descreve os riscos do tratamento e as medidas para reduzi-los (art. 5º, XVII).'},
  {w:'MULTA',learn:'A multa simples pode chegar a 2% do faturamento, limitada a R$ 50 milhões por infração (art. 52, II).'}
];
function cifra(container,onDone,seed=0) {
  const {w,learn}=WORDS[seed%WORDS.length];
  return frame(container,{name:'Cifra',sub:'Descubra o termo de 5 letras. Você tem 5 tentativas.'},onDone,(body,end)=>{
    const rows=[];
    body.innerHTML=`<div class="mg-grid" style="grid-template-columns:repeat(5,48px)" data-cifra></div><div class="mg-row"><input maxlength="5" aria-label="Seu palpite" data-cifra-input autocomplete="off"><button type="button" class="primary" data-cifra-go>Testar</button></div><p class="mg-sub">Verde: letra no lugar certo. Amarelo: a letra existe em outro lugar.</p>`;
    const grid=body.querySelector('[data-cifra]'),input=body.querySelector('[data-cifra-input]');
    const draw=()=>{grid.innerHTML=Array.from({length:5},(_,r)=>Array.from({length:5},(_,c)=>{const g=rows[r];return `<span class="mg-cell ${g?g.marks[c]:''}">${g?g.word[c]:''}</span>`;}).join('')).join('');};
    const guess=()=>{
      const word=input.value.normalize('NFD').replace(/[^a-zA-Z]/g,'').toUpperCase();
      if(word.length!==5){input.focus();return;}
      const marks=Array(5).fill('no'),pool=[...w];
      [...word].forEach((ch,i)=>{if(w[i]===ch){marks[i]='ok';pool[i]=null;}});
      [...word].forEach((ch,i)=>{if(marks[i]!=='ok'){const k=pool.indexOf(ch);if(k>=0){marks[i]='near';pool[k]=null;}}});
      rows.push({word,marks});input.value='';draw();
      if(word===w)end(true,`A palavra é ${w}. ${learn}`);else if(rows.length>=5)end(false,`A palavra é ${w}. ${learn}`);else input.focus();
    };
    body.querySelector('[data-cifra-go]').onclick=guess;
    input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();guess();}});
    draw();setTimeout(()=>input.focus({preventScroll:true}),0);
    return {timeout:()=>end(false,`A palavra é ${w}. ${learn}`),answer:w};
  });
}

// 2) Quatro Pilares: 16 termos em 4 grupos, até 4 erros
const GROUPS=[
  {name:'Bases legais',color:'#2a5bd7',items:['Consentimento','Contrato','Obrigação legal','Legítimo interesse']},
  {name:'Direitos do titular',color:'#3f7d12',items:['Acesso','Correção','Portabilidade','Eliminação']},
  {name:'Agentes',color:'#c99a1e',items:['Controlador','Operador','Encarregado','ANPD']},
  {name:'Dados sensíveis',color:'#ba2980',items:['Biometria','Saúde','Religião','Origem racial']}
];
const PILLARS_LEARN='As bases legais estão no art. 7º. Os direitos do titular, no art. 18. Os agentes de tratamento são definidos no art. 5º. Os dados sensíveis aparecem no art. 5º, II, e pedem cuidado extra (art. 11).';
function pilares(container,onDone,seed=0) {
  return frame(container,{name:'Quatro Pilares',sub:'Junte os termos em 4 grupos de 4. Você pode errar 4 vezes.'},onDone,(body,end)=>{
    let rng=seed||1;const rand=()=>{rng=(rng*1103515245+12345)>>>0;return rng/2**32;};
    let left=GROUPS.flatMap(g=>g.items).map(v=>[rand(),v]).sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
    const solved=[],picked=new Set();let errors=0,note='';
    const draw=()=>{
      body.innerHTML=`${solved.map(g=>`<div class="mg-group" style="background:${g.color}">${esc(g.name)}: ${esc(g.items.join(', '))}</div>`).join('')}
        <div class="mg-words">${left.map(v=>`<button type="button" class="mg-word ${picked.has(v)?'sel':''}" data-word="${esc(v)}">${esc(v)}</button>`).join('')}</div>
        <p class="mg-sub">${esc(note)} Erros: ${errors} de 4</p><div class="mg-row"><button type="button" class="primary" data-pilar-go ${picked.size===4?'':'disabled'}>Conferir</button></div>`;
      body.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{const v=b.dataset.word;if(picked.has(v))picked.delete(v);else if(picked.size<4)picked.add(v);draw();});
      const go=body.querySelector('[data-pilar-go]');if(go)go.onclick=check;
    };
    const check=()=>{
      const g=GROUPS.find(g=>g.items.every(v=>picked.has(v)));
      if(g){solved.push(g);left=left.filter(v=>!picked.has(v));note='Grupo certo.';}
      else{errors++;note=GROUPS.some(g=>g.items.filter(v=>picked.has(v)).length===3)?'Quase: falta um.':'Esse grupo não fecha.';}
      picked.clear();
      if(solved.length===4)return end(true,PILLARS_LEARN);
      if(errors>=4)return end(false,PILLARS_LEARN);
      draw();
    };
    draw();
    return {timeout:()=>end(false,PILLARS_LEARN),groups:GROUPS};
  });
}

// 3) Mapa do Dado: caminho único que passa por todas as casas e pelos pontos na ordem do ciclo de vida
const N=5;
// Solução pré-desenhada (índices da grade 5x5). Os pontos ficam nas posições 0, 6, 12, 18 e 24 do caminho.
const PATH=[0,1,2,3,4,9,8,7,6,5,10,15,20,21,16,11,12,13,14,19,18,17,22,23,24];
const STAGES=['Coleta','Uso','Armazenamento','Compartilhamento','Descarte'];
const MAP_LEARN='O ciclo de vida do dado vai da coleta ao descarte. Ao fim do tratamento, os dados devem ser eliminados, salvo nos casos do art. 16, como cumprir obrigação legal.';
function mapa(container,onDone) {
  const points=new Map([0,6,12,18,24].map((p,i)=>[PATH[p],i]));
  return frame(container,{name:'Mapa do Dado',sub:'Saia do 1 e passe por todas as casas, seguindo 1 a 5 em ordem.'},onDone,(body,end)=>{
    let path=[PATH[0]];
    const adj=(a,b)=>Math.abs(a%N-b%N)+Math.abs(Math.floor(a/N)-Math.floor(b/N))===1;
    const valid=p=>{let next=0;for(const c of p){if(points.has(c)){if(points.get(c)!==next)return false;next++;}}return true;};
    const draw=()=>{
      body.innerHTML=`<div class="mg-grid" style="grid-template-columns:repeat(${N},48px)">${Array.from({length:N*N},(_,i)=>{const k=path.indexOf(i);return `<button type="button" class="mg-cell ${k>=0?'on':''}" data-cell="${i}" aria-label="Casa ${i+1}${points.has(i)?`, ponto ${points.get(i)+1}, ${STAGES[points.get(i)]}`:''}">${points.has(i)?points.get(i)+1:''}</button>`;}).join('')}</div>
        <p class="mg-sub">${STAGES.map((s,i)=>`${i+1} ${s}`).join(' · ')}</p><div class="mg-row"><button type="button" class="secondary" data-map-undo>Desfazer</button></div>`;
      body.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>step(Number(b.dataset.cell)));
      body.querySelector('[data-map-undo]').onclick=()=>{if(path.length>1)path.pop();draw();};
    };
    const step=c=>{
      const k=path.indexOf(c);
      if(k>=0)path=path.slice(0,k+1);
      else if(adj(path.at(-1),c)&&valid([...path,c]))path.push(c);
      if(path.length===N*N)return end(true,MAP_LEARN);
      draw();
    };
    draw();
    return {timeout:()=>end(false,MAP_LEARN),solution:PATH,step};
  });
}

// 4) Sem Conflito: grade 4x4 com C (Controlador) e O (Operador); 2 de cada por linha e coluna, sem 3 iguais seguidos
const SOLUTION=['COCO','OCOC','COOC','OCCO'];
const GIVEN=new Set([0,5,10,15,3,8]);
const BALANCE_LEARN='Controlador decide sobre o tratamento. Operador trata os dados em nome do controlador (art. 5º, VI e VII). Os dois respondem pelos danos que causarem (art. 42).';
function semConflito(container,onDone) {
  return frame(container,{name:'Sem Conflito',sub:'Preencha com C e O: 2 de cada por linha e coluna, nunca 3 iguais seguidos.'},onDone,(body,end)=>{
    const cells=SOLUTION.join('').split('').map((v,i)=>GIVEN.has(i)?v:'');
    const lines=()=>{const L=[];for(let i=0;i<4;i++){L.push([0,1,2,3].map(j=>i*4+j));L.push([0,1,2,3].map(j=>j*4+i));}return L;};
    const broken=()=>{const bad=new Set();for(const line of lines()){const v=line.map(i=>cells[i]);
      for(const s of 'CO'){if(v.filter(x=>x===s).length>2)line.forEach(i=>bad.add(i));}
      for(let k=0;k<2;k++)if(v[k]&&v[k]===v[k+1]&&v[k]===v[k+2])[0,1,2].forEach(d=>bad.add(line[k+d]));}return bad;};
    const draw=()=>{
      const bad=broken();
      body.innerHTML=`<div class="mg-grid" style="grid-template-columns:repeat(4,48px)">${cells.map((v,i)=>`<button type="button" class="mg-cell ${GIVEN.has(i)?'given':''} ${bad.has(i)?'bad':''}" data-tile="${i}" ${GIVEN.has(i)?'disabled':''} aria-label="Casa ${i+1}: ${v||'vazia'}">${v}</button>`).join('')}</div><p class="mg-sub">Toque para alternar: vazio, C, O.</p>`;
      body.querySelectorAll('[data-tile]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.tile);cells[i]={'':'C',C:'O',O:''}[cells[i]];
        if(cells.every(Boolean)&&!broken().size)return end(true,BALANCE_LEARN);draw();});
    };
    draw();
    return {timeout:()=>end(false,BALANCE_LEARN),solution:SOLUTION};
  });
}

export const MINIGAMES=[
  {id:'cifra',name:'Cifra',render:cifra},
  {id:'pilares',name:'Quatro Pilares',render:pilares},
  {id:'mapa',name:'Mapa do Dado',render:mapa},
  {id:'conflito',name:'Sem Conflito',render:semConflito}
];
