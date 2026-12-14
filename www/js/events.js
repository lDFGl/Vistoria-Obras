/* events.js
   Eventos de clique/alteração, importação/exportação de dados e download de arquivos. */
document.addEventListener('click',e=>{const rr=e.target.closest('[data-rmreportimg]');if(rr){const[k,i]=rr.dataset.rmreportimg.split(':');normTI();(S.m.ti[k]||[]).splice(+i,1);save();render();return}const ri=e.target.closest('[data-rmimg]');if(ri){const contract=S.c[cur];if(!contract)return;contract.imgs=contract.imgs||[];contract.imgs.splice(+ri.dataset.rmimg,1);save();render();return}const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,c=S.c[cur];
 if(a=='tab'){tab=b.dataset.v;arm=0}else if(a=='sel')cur=+b.dataset.v;else if(a=='st'){c.s[+b.dataset.i]=b.dataset.v}
 else if(a=='add'){S.c.push({f:'NOVO FORNECEDOR',ct:'',t:0,v:0,s:Array(CR.length).fill('A'),o:{},ni:{},imgs:[]});cur=S.c.length-1}
 else if(a=='del'){if(arm=='d'){S.c.splice(cur,1);cur=Math.max(0,cur-1);arm=0}else{arm='d';render();return}}
 else if(a=='clr'){if(arm=='c'){const stamp=new Date().toISOString().replace(/[:.]/g,'-');dl('backup-antes-de-novo-relatorio-'+stamp+'.json',Reliability.createBackup(S));S={m:JSON.parse(JSON.stringify(SEED_META)),c:[],p:{}};normTI();cur=0;arm=0}else{arm='c';render();return}}
 else if(a=='addpa'){S.m.pa.push({c:'',r:'',a:'',s:'',z:'',t:'Pendente',x:''})}else if(a=='delpa'){S.m.pa.splice(+b.dataset.v,1)}
 else if(a=='exp')return exp();else if(a=='doc')return word();else if(a=='pdf')return pdf();else return;
 arm=0;save();render()});
document.addEventListener('change',e=>{const t=e.target,c=S.c[cur];
 if('reportImg' in t.dataset){const files=[...t.files],key=t.dataset.reportImg;normTI();const arr=S.m.ti[key]=S.m.ti[key]||[];let done=0;files.forEach(file=>{const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const max=key=='sec4'?1400:1000,scale=Math.min(1,max/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=Math.round(im.width*scale);cv.height=Math.round(im.height*scale);const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(im,0,0,cv.width,cv.height);arr.push({name:file.name,data:cv.toDataURL('image/jpeg',.78),w:cv.width,h:cv.height});if(++done===files.length){save();render();toast(files.length+' imagem(ns) do relatório adicionada(s)')}};im.src=rd.result};rd.readAsDataURL(file)});t.value='';return}
 if('img' in t.dataset){const files=[...t.files];c.imgs=c.imgs||[];let done=0;files.forEach(file=>{const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const max=1100,scale=Math.min(1,max/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=Math.round(im.width*scale);cv.height=Math.round(im.height*scale);const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(im,0,0,cv.width,cv.height);c.imgs.push({name:file.name,data:cv.toDataURL('image/jpeg',.72),w:cv.width,h:cv.height});if(++done===files.length){save();render();toast(files.length+' imagem(ns) adicionada(s)')}};im.src=rd.result};rd.readAsDataURL(file)});t.value='';return}

 if(t.dataset.a=='impcontracts'){
  const file=t.files&&t.files[0];t.value='';
  if(!file){toast('Selecione um arquivo JSON de contratos');return}
  const r=new FileReader();
  r.onload=()=>{
    try{
      const imported=ContractImport.parse(r.result,CR.length);
      const existing=new Set(S.c.map(c=>String(c.ct??'').trim()).filter(Boolean));
      const seen=new Set();const fresh=[];
      imported.forEach(contract=>{
        const key=String(contract.ct).trim();
        if(existing.has(key)||seen.has(key))return;
        seen.add(key);fresh.push(contract);
      });
      if(!fresh.length){toast('Nenhum contrato novo: todos os números já estão cadastrados.');return}
      if(!confirm('Foram identificados '+fresh.length+' contrato(s) novo(s) e '+(imported.length-fresh.length)+' duplicado(s). Os novos serão adicionados ao final da lista, sem alterar os contratos existentes. Deseja continuar?'))return;
      const previous=S;
      S.c=S.c.concat(fresh);
      if(!save()){S=previous;return}
      cur=Math.max(0,S.c.length-fresh.length);tab='chk';arm=0;render();
      toast(fresh.length+' contrato(s) importado(s) com sucesso.');
    }catch(x){console.error(x);toast('Importação cancelada: '+(x.message||'JSON inválido')+'. Os dados atuais foram preservados.')}
  };
  r.onerror=()=>toast('Não foi possível ler o arquivo. Os dados atuais foram preservados.');
  r.readAsText(file);return
 }
 if(t.dataset.a=='imp'){
  const file=t.files&&t.files[0];t.value='';
  if(!file){toast('Selecione um arquivo JSON');return}
  if(!confirm('A importação substituirá todos os dados atuais. Antes de continuar, será baixado um backup do relatório aberto. Deseja prosseguir?'))return;
  const r=new FileReader();
  r.onload=()=>{
    const previous=S;
    try{
      const stamp=new Date().toISOString().replace(/[:.]/g,'-');
      dl('backup-automatico-antes-da-importacao-'+stamp+'.json',Reliability.createBackup(previous));
      const candidate=Reliability.parseBackup(r.result,CR.length);
      S=candidate;normTI();normCR();cur=0;if(!save()){S=previous;return}render();toast('Backup importado e validado');
    }catch(x){S=previous;toast('Importação cancelada: arquivo inválido ou incompatível. Os dados atuais foram preservados.')}
  };
  r.onerror=()=>toast('Não foi possível ler o arquivo. Os dados atuais foram preservados.');
  r.readAsText(file);return
}
 if(t.dataset.f){c[t.dataset.f]=['t','v'].includes(t.dataset.f)?+t.value||0:t.value;save();render();return}
 if(t.dataset.o){c.o[t.dataset.o]=t.value}
 else if(t.dataset.ni){c.ni=c.ni||{};if(t.value==='')delete c.ni[t.dataset.ni];else c.ni[t.dataset.ni]=t.value}
 else if(t.dataset.p){const[k,f]=t.dataset.p.split('.');(S.p[k]=S.p[k]||{})[f]=t.value}
 else if(t.dataset.xa){const[i,f]=t.dataset.xa.split('.');(S.m.pa[+i]=S.m.pa[+i]||{})[f]=t.value}else if(t.dataset.m){S.m[t.dataset.m]=t.value}else return;save()});

async function dl(name,data){
  try{const b=data instanceof Blob?data:new Blob([data],{type:/\.pdf$/.test(name)?'application/pdf':'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Download iniciado')}
  catch(e){toast('Não foi possível gerar o download neste ambiente')}}
const safeFilePart=value=>String(value||'backup').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w-]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
const exp=()=>dl('auditoria-'+safeFilePart(S.m.ai)+'.json',Reliability.createBackup(S));
