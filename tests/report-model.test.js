const test=require('node:test');const assert=require('node:assert/strict');const M=require('../www/js/report-model.js');
const criteria=[['c1','Critério 1',1],['c2','Critério 2',1],['c3','Critério 3',1],['c4','Critério 4',1],['c5','Critério 5',1]];
const c=(id,status)=>({f:id,ct:id,t:100,v:50,s:status,o:{},imgs:[]});
test('seção 8: ✔, N/A, ⚠, X; OM permanece código distinto',()=>{const x=c('A',['N','P','A','O','I']);assert.deepEqual(M.sortCriteriaForContract(x,criteria).map(v=>v.i),[3,4,2,1,0]);assert.deepEqual(M.sortCriteriaForContract(x,criteria).map(v=>M.STATUS_SYMBOL[x.s[v.i]]),['✔','✔','N/A','⚠','X'])});
test('ordem dos contratos preserva a sequência de cadastro, sem recalcular pela classificação',()=>{const a=[c('ni',['N','N','N','N','N']),c('na',['A','A','A','A','A']),c('im',['I','I','I','I','I']),c('pi',['P','P','P','P','P']),c('im2',['O','I','I','I','I'])];assert.deepEqual(M.orderedIndices(a,criteria),[0,1,2,3,4])});
test('cálculo preserva peso, exclui NA e atribui metade ao PI',()=>{const r=M.calcContract(c('x',['I','O','A','P','N']),criteria);assert.equal(r.p,.625);assert.equal(r.lv,'P')});
test('modelo não altera array original nem códigos legados',()=>{const a=[c('ni',['N','N','N','N','N']),c('im',['I','I','I','I','I'])],before=JSON.stringify(a),m=M.buildReportModel({m:{},c:a},criteria);assert.equal(JSON.stringify(a),before);assert.deepEqual(m.contracts.map(x=>x.f),['ni','im']);assert.deepEqual(m.contracts[1].s,['I','I','I','I','I'])});
test('totais consolidados permanecem coerentes',()=>{const a=[c('im',['I','I','I','I','I']),c('pi',['P','P','P','P','P']),c('ni',['N','N','N','N','N']),c('na',['A','A','A','A','A'])],t=M.calcTotals(a,criteria);assert.deepEqual(t.q,{I:1,P:1,N:1,A:1});assert.equal(t.n,3);assert.equal(t.pts,1.65);assert.equal(t.idx,1.65/3)});

test('validação central aceita backup válido e rejeita estrutura/código inválido',()=>{const good={m:{},c:[c('ok',['I','O','A','P','N'])],p:{}};assert.equal(M.validateBackup(good).valid,true);assert.equal(M.validateBackup({...good,c:[c('bad',['I','Z','A','P','N'])]}).valid,false);assert.equal(M.validateBackup({}).valid,false);assert.equal(M.validateBackup({c:[{status:'IPNA'}]}).valid,true)});

test('critérios informativos com peso zero não alteram a nota do contrato',()=>{
 const weighted=[['base','Critério pontuado',1]];
 const withInformational=[...weighted,['fis','Análise fiscal',0],['trb','Documentação trabalhista SSELCOM',0],['hom','Homologação de fornecedores SSELCOM',0]];
 const contract=c('fornecedor',['I','N','P','A']);
 const before=M.calcContract(contract,weighted);
 const after=M.calcContract(contract,withInformational);
 assert.equal(after.p,before.p);
 assert.equal(after.lv,before.lv);
 assert.equal(withInformational[3][2],0);
});

test('descrição da constatação muda conforme o resultado, sem alterar o critério positivo',()=>{const k=['med','Planilhas de controle gerencial da medição coerentes',2,'Planilhas de controle gerencial da medição incoerentes.','Reconciliar os valores.'];assert.equal(M.criterionDescription(k,'I',''), 'Planilhas de controle gerencial da medição coerentes');assert.equal(M.criterionDescription(k,'N',''), 'Planilhas de controle gerencial da medição incoerentes.');assert.equal(M.criterionDescription(k,'P',''), 'Planilhas de controle gerencial da medição incoerentes.');assert.equal(M.criterionDescription(k,'N','Diferença de R$ 500'), 'Planilhas de controle gerencial da medição incoerentes. — Diferença de R$ 500')});
test('migração de dez critérios preserva os itens correspondentes e exige nova avaliação de valores',()=>{
 const R=require('../www/js/reliability.js');
 const old={m:{},c:[c('legado',['I','O','N','P','I','N','O','I','P','N'])],p:{}};
 const migrated=R.normalizeState(old,7);
 assert.deepEqual(migrated.c[0].s,['I','O','A','O','I','P','N']);
});
test('OM gera constatação de oportunidade, mas mantém pontuação integral',()=>{
 const k=['qdc','Quadro de Concorrência anexado e aprovado',1,'Quadro de Concorrência ausente ou incompleto.','Anexar QDC aprovado.'];
 assert.equal(M.criterionDescription(k,'O',''),k[3]);
 assert.equal(M.calcContract(c('om',['O']),[k]).p,1);
});
