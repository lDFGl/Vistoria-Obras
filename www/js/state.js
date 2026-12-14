/* state.js
   Estado da aplicação (S), persistência no localStorage e cálculo de notas. */
let S,cur=0,tab='chk',arm=0;

// Estado inicial: metadados padrão e lista vazia para evitar misturar demonstrações com auditorias reais.
const seed=()=>({m:JSON.parse(JSON.stringify(SEED_META)),c:[],p:{}});
function initState(){
  let stored=Reliability.readStorage(localStorage,LS_KEY,CR.length);
  if(!stored.state&&!stored.error){
    const previous=Reliability.readStorage(localStorage,PREVIOUS_LS_KEY,10);
    const legacy=previous.state?previous:Reliability.readStorage(localStorage,LEGACY_LS_KEY,10);
    if(legacy.state){stored={state:Reliability.normalizeState(legacy.state,CR.length),error:null};const migrated=Reliability.writeStorage(localStorage,LS_KEY,stored.state);if(migrated.ok)toast('Dados anteriores migrados para a estrutura de sete critérios. O item de valores de medição foi marcado como não avaliado para nova validação.');}
  }
  S=stored.state||seed();
  if(stored.error)toast('Não foi possível carregar os dados salvos. A aplicação iniciou um relatório vazio; recupere um backup antes de continuar.');
  S.m=Object.assign({sec4:'',sec5:'',sec6:'',lim:'',imgs:[],pa:[]},S.m||{});
  S.m.pa=Array.isArray(S.m.pa)?S.m.pa:[];
  S.m.pdfOrientation=S.m.pdfOrientation==='landscape'?'landscape':'portrait';
  S.m.rex=S.m.rex||'';S.m.concl=S.m.concl||'';S.m.imp=S.m.imp||'Alto';S.m.prb=S.m.prb||'Extremo';
  S.m.imgs=Array.isArray(S.m.imgs)?S.m.imgs:[];
  S.c=(S.c||[]).map(c=>Object.assign({o:{},ni:{},imgs:[]},c,{o:c.o||{},ni:c.ni&&typeof c.ni==='object'&&!Array.isArray(c.ni)?c.ni:{},imgs:Array.isArray(c.imgs)?c.imgs:[]}));
  S.p=S.p||{};normTI();normCR();
}
const save=()=>{const result=Reliability.writeStorage(localStorage,LS_KEY,S);if(!result.ok)toast('Não foi possível salvar os dados: memória do navegador cheia ou bloqueada. Exporte um backup e reduza as imagens.');return result.ok;};
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const R$=n=>'R$ '+(+n).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const pc=n=>(n*100).toFixed(2).replace('.',',')+'%';
function calc(c){return ReportModel.calcContract(c,CR)}
function tot(){const x=ReportModel.calcTotals(S.c,CR);return{r:x.results,q:x.q,n:x.n,pts:x.pts,idx:x.idx,tot:x.total,med:x.measured}}
function normCR(){S.c=(S.c||[]).map(c=>{c.s=Array.from({length:CR.length},(_,i)=>(c.s&&c.s[i])||'A');return c})}
function normTI(){const m=S.m;m.ti=Object.assign({sec4:[],sec5:[],sec6:[],lim:[],rex:[],concl:[]},m.ti||{});Object.keys(m.ti).forEach(k=>{m.ti[k]=Array.isArray(m.ti[k])?m.ti[k]:[]});if(Array.isArray(m.imgs)&&m.imgs.length){m.ti.sec4=m.ti.sec4.concat(m.imgs);m.imgs=[]}}
const hi=k=>((S.m.ti||{})[k]||[]).length>0;
// Ordem dos contratos permanece a ordem de cadastro; não depende do resultado.
const RK=c=>{const l=calc(c).lv;return l=='I'?0:l=='A'?1:l=='P'?2:3};
const ordIdx=()=>ReportModel.orderedIndices(S.c,CR);
const sortedC=()=>ReportModel.buildReportModel(S,CR).contracts;
const posOf=()=>ReportModel.buildReportModel(S,CR).positions;
const aff=i=>{const P=posOf();return S.c.map((c,j)=>[c,j]).filter(([c])=>['O','P','N'].includes(c.s[i])).map(([c,j])=>P[j]).sort((a,b)=>a-b).map(n=>'8.'+n)};
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),3500)}
