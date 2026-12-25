import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, rm, symlink} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {practice,readMaterial,excerpts} from '../materials.mjs';
import {studyController} from '../study.mjs';
import {BLOCK, checkRead,checkWrite} from '../safety.mjs';
import planner from '../../../panel/planner.js';
import review from '../../../panel/review.js';

const root = await mkdtemp(path.join(os.tmpdir(),'study-desk-'));
const dir = path.join(root,'Library','Electronics');
try {
  await mkdir(dir,{recursive:true});
  const file = name => path.join(dir,name);
  await writeFile(file('lab.md'),'Resistance is measured in ohms.');
  const request = {subject:'Electronics',name:'lab.md',mode:'quiz'};
  const quiz = {question:'Unit?',answer:'Resistance uses ohms.',choices:['ohms','amps','volts','watts'],correct:0,source:1};
  const quizResult = await practice(root,request,async (_,parts) => {
    assert.equal(JSON.parse(parts[0].text).sources[0].body,'Resistance is measured in ohms.');
    return JSON.stringify([quiz]);
  });
  assert.equal(quizResult[0].correct,0);
  for (const invalid of [{correct:4},{source:2},{choices:['A']},{answer:''}])
    await assert.rejects(practice(root,request,async () => JSON.stringify([{...quiz,...invalid}])), /usable answers/);
  const cards = await practice(root,{...request,mode:'cards'}, async () => JSON.stringify([quiz]));
  assert.equal(cards[0].answer,quiz.answer);
  await assert.rejects(readMaterial(root,'../','lab.md'));
  await assert.rejects(readMaterial(root,'Electronics','../lab.md'));
  if (process.platform !== 'win32') {
    await symlink(file('lab.md'),file('link.md'));
    await assert.rejects(readMaterial(root,'Electronics','link.md'), /regular/);
  }
  // Two compressed XML slide entries deliberately stored in reverse order.
  await writeFile(file('week.pptx'),Buffer.from('UEsDBBQAAAAIAHi0mV37Kj7dQAAAAEkAAAAVAAAAcHB0L3NsaWRlcy9zbGlkZTIueG1ssymwKs5JUajIzckrtkq0VSpJLS5RgnILbJUKilKLU/NKEksy8/OU7GwSrUrsfFKTS0qLUhWMbPRBXBt9sAl2AFBLAwQUAAAACAB4tJldgkBDzEAAAABJAAAAFQAAAHBwdC9zbGlkZXMvc2xpZGUxLnhtbLMpsCrOSVGoyM3JK7ZKtFUqSS0uUYJyC2yVCopSi1PzShJLMvPzlOxsEq1K7HxSk0tKi1IVDG30QVwbfbAJdgBQSwECFAMUAAAACAB4tJld+yo+3UAAAABJAAAAFQAAAAAAAAAAAAAAgAEAAAAAcHB0L3NsaWRlcy9zbGlkZTIueG1sUEsBAhQDFAAAAAgAeLSZXYJAQ8xAAAAASQAAABUAAAAAAAAAAAAAAIABcwAAAHBwdC9zbGlkZXMvc2xpZGUxLnhtbFBLBQYAAAAAAgACAIYAAADmAAAAAAA=','base64'));
  assert.deepEqual((await readMaterial(root,'Electronics','week.pptx')).map(p => p.text),['Lecture 1','Lecture 2']);
  const pdf = ['%PDF-1.4','1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Contents 4 0 R /Resources << /Font << /F 5 0 R >> >> >> endobj',
    '4 0 obj << /Length 42 >> stream','BT /F 12 Tf 20 100 Td (Circuits) Tj ET','endstream','endobj',
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj','trailer << /Size 6 /Root 1 0 R >>','%%EOF'].join('\n');
  await writeFile(file('test.pdf'),pdf);
  const [{answer}] = await practice(root,{...request,name:'test.pdf',mode:'ask',question:'Topic?'},async (_,parts) => {
    assert.match(parts[0].text,/Circuits/);
    return JSON.stringify({answer:'Circuits',source:1});
  });
  assert.equal(answer,'Circuits');
  assert.equal(excerpts([{text:'x'.repeat(20000),number:1},{text:'circuit',number:2}],'circuit')[0].source,2);
  let saved,reply;
  const handle = studyController({saveWeek:async v => {saved=v;},panel(){},send:({msg}) => {reply=msg;}});
  const rows = [['Mon','08:00','10:00','Math','']];
  await handle({action:'week',rows});
  await handle({action:'week',rows:[]});
  assert.ok(!reply.ok);
  assert.deepEqual(saved,rows);
  await handle({action:'clear'});
  assert.ok(reply.ok);
  assert.deepEqual(saved,[]);
  const exams = ['Physics','Math'].map(subject => ({subject,date:'2027-01-07'}));
  const events = exams.map(e => ({...e,mode:'quiz',right:e.subject === 'Physics'}));
  const blocks = review.examPlan(exams,events,rows,new Date(2027,0,4,8),planner);
  assert.equal(blocks[0].subject,'Math');
  assert.equal(blocks[0].start,'10:00');
  assert.equal(blocks.length,3);
  assert.equal(checkRead('~/Jarvis Study Desk/Data/secrets.json',root).level,BLOCK);
  assert.equal(checkWrite('~/Jarvis Study Desk/Data/settings.json',root).level,BLOCK);
  console.log('Study Desk document, quiz, schedule, storage and exam tests passed');
} finally { await rm(root,{recursive:true,force:true}); }
