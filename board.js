// Ranking para GitHub Pages: uma planilha Google (via Apps Script) guarda um registro por colaborador.
// A pessoa se identifica uma vez com nome e e-mail corporativo (fica salvo no navegador).
import {API_URL,EMAIL_DOMAIN} from './config.js';
import {read,write} from './storage.js';
import {levelOf,isBoss} from './champions.js';
export const OFFICIAL_PER_MONTH = 3;
// Regras novas (30 afirmações, ranking por acertos, chefona) valem a partir deste mês. Antes: distância.
export const RULES_FROM = '2026-12';
export const newRules = () => monthKey() >= RULES_FROM;
const monthKey=()=>{
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit'}).formatToParts(new Date());
  return `${parts.find(p=>p.type==='year').value}-${parts.find(p=>p.type==='month').value}`;
};
export class Board {
  constructor() {
    this.docs=[];this.loaded=false;this.writable=true;this.events=new EventTarget();this.queue=Promise.resolve();
    this.profile=read('xl_profile',null);
    this.uid=this.profile?.email||null;
    this.db=API_URL?true:null;
    this.ready=this.init();
    if(API_URL)setInterval(()=>this.refresh(),30000);
  }
  get needsProfile() { return !!API_URL&&!this.uid; }
  setProfile(name,email) {
    email=String(email).trim().toLowerCase();name=String(name).trim();
    if(name.length<2)return 'Digite seu nome.';
    if(!/^[^@\s]+@[^@\s]+$/.test(email)||(EMAIL_DOMAIN&&!email.endsWith('@'+EMAIL_DOMAIN)))return `Use seu e-mail @${EMAIL_DOMAIN}.`;
    this.profile={name,email};this.uid=email;write('xl_profile',this.profile);
    this.events.dispatchEvent(new Event('change'));
    return '';
  }
  async init() {
    if(!API_URL)return false;
    await this.refresh();
    return this.loaded;
  }
  async refresh() {
    try {
      const res=await fetch(API_URL,{cache:'no-store'});
      const data=await res.json();
      this.docs=(data.docs||[]).map(d=>({...d}));this.loaded=true;
    } catch { if(!this.loaded)this.loaded=false; }
    this.events.dispatchEvent(new Event('change'));
  }
  get available() { return !!API_URL&&!!this.uid&&this.loaded&&this.writable; }
  mine() { return this.docs.find(d=>d.id===this.uid)||null; }
  officialLeft() {
    if(!this.available)return null;
    const doc=this.mine(),used=doc?.oMonth===monthKey()?(doc.oUsed||0):0;
    return Math.max(0,OFFICIAL_PER_MONTH-used);
  }
  officialUsed() { const left=this.officialLeft();return left==null?0:OFFICIAL_PER_MONTH-left; }
  rows(period='month') {
    const month=monthKey();
    const league=period==='month'&&month>=RULES_FROM;
    const list=this.docs.map(d=>period==='month'
      ?(!league)?(d.oMonth===month?{id:d.id,distance:d.oMonthBest||0,right:d.oMonthRight||0,photo:d.photo||''}:null)
      :(d.oMonth===month&&d.oMonthPts!=null?{id:d.id,pts:d.oMonthPts||0,tb:d.oMonthTb||0,distance:d.oMonthBest||0,right:d.oMonthRight||0,champ:levelOf(d.id)>0,boss:isBoss(d.id),photo:d.photo||''}:null)
      :period==='casual'
      ?(d.cMonth===month?{id:d.id,distance:d.cMonthBest||0,right:d.cMonthRight||0,photo:d.photo||''}:null)
      :{id:d.id,distance:d.oBest||0,right:d.oBestRight||0,photo:d.photo||''}).filter(r=>r&&(r.distance>0||r.pts>0));
    // A chefona é reconhecida pelo e-mail em qualquer aba (coroa e moldura dourada)
    list.forEach(r=>{r.boss=isBoss(r.id);});
    if(league)list.sort((a,b)=>b.pts-a.pts||b.tb-a.tb||b.distance-a.distance||a.id.localeCompare(b.id));
    else list.sort((a,b)=>b.distance-a.distance||b.right-a.right||a.id.localeCompare(b.id));
    // A chefona fica na posição dela, com coroa e sem número; quem está acima dela "derrotou a chefona"
    const bossAt=league?list.findIndex(r=>r.boss):-1;let n=0;
    return list.map((r,i)=>({...r,rank:r.boss&&league?null:++n,beat:!r.boss&&bossAt>=0&&i<bossAt,you:r.id===this.uid}));
  }
  rankOf(period='month') { return this.rows(period).find(r=>r.you)?.rank??null; }
  async names(ids) { const out={};for(const id of ids)out[id]=this.docs.find(d=>d.id===id)?.name||'';return out; }
  async post(body) {
    // text/plain evita a verificação prévia de CORS do navegador
    const res=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)});
    const data=await res.json().catch(()=>({}));
    if(!data.ok)throw Object.assign(Error(data.error||'unavailable'),{code:data.error||'unavailable'});
    return data;
  }
  write(build) {
    this.queue=this.queue.catch(()=>null).then(async()=>{
      if(!this.uid||!API_URL)throw Object.assign(Error('unavailable'),{code:'unavailable'});
      await this.refresh();
      const prev=(({id,name,photo,...rest})=>rest)(this.mine()||{});
      const next=build(prev,monthKey());
      if(!next)return null;
      const data={...prev,...next,updated:new Date().toISOString()};
      await this.post({id:this.uid,name:this.profile.name,data});
      const i=this.docs.findIndex(d=>d.id===this.uid);
      const doc={id:this.uid,name:this.profile.name,...data,photo:this.mine()?.photo||""};
      if(i>=0)this.docs[i]=doc;else this.docs.push(doc);
      this.events.dispatchEvent(new Event('change'));
      return next;
    });
    return this.queue;
  }
  startOfficial() {
    return this.write((prev,month)=>{
      const used=prev.oMonth===month?(prev.oUsed||0):0;
      if(used>=OFFICIAL_PER_MONTH)throw Object.assign(Error('no_attempts'),{code:'no_attempts'});
      const fresh=prev.oMonth!==month;
      const keep=(k,v=0)=>fresh?v:(prev[k]??v);
      return {oMonth:month,oUsed:used+1,oMonthBest:keep('oMonthBest'),oMonthRight:keep('oMonthRight'),oMonthPts:keep('oMonthPts',null),oMonthTb:keep('oMonthTb'),oDone:keep('oDone'),oText:keep('oText'),champ:levelOf(this.uid)>0};
    });
  }
  record(run) {
    return this.write((prev,month)=>{
      if(prev.oMonth!==month)return null;
      const out={};
      if(month<RULES_FROM){ // regra antiga: melhor distância
        if(run.distance>(prev.oMonthBest||0)){out.oMonthBest=run.distance;out.oMonthRight=run.right;}
        if(run.distance>(prev.oBest||0)){out.oBest=run.distance;out.oBestRight=run.right;}
        if(run.streak>(prev.oBestStreak||0))out.oBestStreak=run.streak;
        return Object.keys(out).length?out:null;
      }
      // Melhor partida do mês: mais acertos; empate → texto do mês + bônus; depois distância
      const better=prev.oMonthPts==null||run.pts>prev.oMonthPts||(run.pts===prev.oMonthPts&&(run.tb>(prev.oMonthTb||0)||(run.tb===(prev.oMonthTb||0)&&run.distance>(prev.oMonthBest||0))));
      if(better&&(run.pts>0||run.distance>0)){out.oMonthPts=run.pts;out.oMonthTb=run.tb;out.oMonthBest=run.distance;out.oMonthRight=run.right;}
      if((run.text||0)>(prev.oText||0))out.oText=run.text;
      if(run.done)out.oDone=Math.min(OFFICIAL_PER_MONTH,(prev.oDone||0)+1);
      if(run.distance>(prev.oBest||0)){out.oBest=run.distance;out.oBestRight=run.right;}
      if(run.streak>(prev.oBestStreak||0))out.oBestStreak=run.streak;
      return Object.keys(out).length?out:null;
    });
  }
  hasRead() { return this.mine()?.rMonth===monthKey(); }
  markRead() { return this.write((prev,month)=>prev.rMonth===month?null:{rMonth:month}); }
  recordCasual(run) {
    return this.write((prev,month)=>{
      if(run.distance<=0)return null;
      const fresh=prev.cMonth!==month;
      if(!fresh&&run.distance<=(prev.cMonthBest||0))return null;
      return {cMonth:month,cMonthBest:run.distance,cMonthRight:run.right};
    });
  }
  async remove() {
    if(!this.uid||!API_URL)return;
    // Mantém a contagem de tentativas do mês, para apagar os dados não liberar partidas novas
    const doc=this.mine(),month=monthKey();
    if(doc?.oMonth===month&&doc.oUsed)await this.post({id:this.uid,name:this.profile.name,data:{oMonth:month,oUsed:doc.oUsed}});
    else await this.post({id:this.uid,delete:true});
    await this.refresh();
  }
}
