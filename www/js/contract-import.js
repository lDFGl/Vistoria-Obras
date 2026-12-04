/* contract-import.js
   Importação de listas de contratos exportadas do ERP, independente do formato de backup da aplicação. */
(function(root){
'use strict';
const text=value=>String(value??'').trim();
const number=(value,label,index)=>{
  if(typeof value==='number'&&Number.isFinite(value)&&value>=0)return value;
  const raw=text(value);
  if(!raw)throw new Error(label+' ausente no registro '+(index+1));
  // Aceita números JSON e valores monetários em formato brasileiro.
  const normalized=raw.includes(',')?raw.replace(/\./g,'').replace(',','.'):raw;
  const parsed=Number(normalized);
  if(!Number.isFinite(parsed)||parsed<0)throw new Error(label+' inválido no registro '+(index+1));
  return parsed;
};
const key=value=>text(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function parse(input,criteriaCount){
 let rows;try{rows=typeof input==='string'?JSON.parse(input):input}catch(e){throw new Error('O arquivo não contém um JSON válido')}
 if(!Array.isArray(rows)||!rows.length)throw new Error('O JSON deve conter uma lista não vazia de contratos');
 const count=Number.isInteger(criteriaCount)&&criteriaCount>=0?criteriaCount:0;
 return rows.map((row,index)=>{
  if(!row||typeof row!=='object'||Array.isArray(row))throw new Error('Registro inválido na posição '+(index+1));
  const fields={};Object.keys(row).forEach(k=>fields[key(k)]=row[k]);
  const contract=fields.contrato??fields.numerocontrato??fields.numero;
  const supplier=fields.fornecedor??fields.razaosocial;
  const total=fields.valorcontratado??fields.totalcontrato??fields.total;
  const measured=fields.valormedido??fields.valormedidoacumulado??fields.medido;
  if(contract==null||!text(contract))throw new Error('Número do contrato ausente no registro '+(index+1));
  if(supplier==null||!text(supplier))throw new Error('Fornecedor ausente no registro '+(index+1));
  return{ct:text(contract),f:text(supplier),t:number(total,'Valor contratado',index),v:number(measured,'Valor medido',index),s:Array(count).fill('A'),o:{},ac:{},imgs:[]};
 });
}
root.ContractImport={parse};
if(typeof module!=='undefined'&&module.exports)module.exports=root.ContractImport;
})(typeof globalThis!=='undefined'?globalThis:this);
