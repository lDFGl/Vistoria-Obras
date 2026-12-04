const test=require('node:test');const assert=require('node:assert/strict');const Import=require('../www/js/contract-import.js');
test('importa a estrutura do JSON exportado pelo ERP e inicializa checklist como NA',()=>{
 const rows=[{Contrato:79,Fornecedor:'TJT REBAIXAMENTO DO SOLO','Valor Contratado':527895.34,'Valor Medido':10966.33}];
 const result=Import.parse(JSON.stringify(rows),4);
 assert.deepEqual(result,[{ct:'79',f:'TJT REBAIXAMENTO DO SOLO',t:527895.34,v:10966.33,s:['A','A','A','A'],o:{},ac:{},imgs:[]}]);
});
test('aceita cabeçalhos alternativos normalizados e valores monetários brasileiros',()=>{
 const result=Import.parse([{numero_contrato:'ABC-1',razao_social:'Fornecedor','total contrato':'1.234,56','valor medido':'234,56'}],1);
 assert.equal(result[0].ct,'ABC-1');assert.equal(result[0].t,1234.56);assert.equal(result[0].v,234.56);
});
test('rejeita JSON inválido, lista vazia e registros incompletos',()=>{
 assert.throws(()=>Import.parse('{',3),/JSON válido/);
 assert.throws(()=>Import.parse([],3),/lista não vazia/);
 assert.throws(()=>Import.parse([{Contrato:1,Fornecedor:'X','Valor Contratado':2}],3),/Valor medido/);
 assert.throws(()=>Import.parse([{Contrato:1,Fornecedor:'X','Valor Contratado':-2,'Valor Medido':0}],3),/Valor contratado inválido/);
});
