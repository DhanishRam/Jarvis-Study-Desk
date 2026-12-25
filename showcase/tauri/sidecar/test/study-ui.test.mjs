import {parseHTML} from 'linkedom';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const {document,window} = parseHTML('<body></body>');
window.HTMLElement.prototype.scrollIntoView = () => {};
const ctx = vm.createContext({document,window,setTimeout,clearTimeout,console});
for (const file of ['library','practice','review','planner']) {
  vm.runInContext(readFileSync(new URL('../../../panel/'+file+'.js',import.meta.url),'utf8'),ctx);
}
const review = ctx.reviewPage({preview:true,getWeek:() => []});
let sent;
const practice = ctx.practicePage(msg => {sent=msg;},review.record);
const library = ctx.subjectLibrary(async () => ({subjects:[]}),practice);
const input = library.querySelector('#subjectTitle');
await library.refresh('Physics');
assert.equal(input.value,'Physics');
await library.refresh('Signals / Systems');
assert.equal(input.value,'Signals Systems');
input.value = 'Lab';
input.oninput();
await library.refresh('Economics');
assert.equal(input.value,'Lab');
Object.defineProperty(practice.querySelector('form'),'elements',{value:[]});
practice.open('Physics','Sampling.txt');
practice.querySelector('[data-mode="quiz"]').onclick();
assert.equal(sent.mode,'quiz');
assert.equal(sent.subject,'Physics');
practice.reply(ctx.examplePractice(sent));
practice.querySelectorAll('.result button')[3].onclick();
assert.match(review.querySelector('.progressList').textContent,/1\/1 correct/);
practice.close();
practice.reply(ctx.examplePractice(sent));
assert.equal(practice.querySelector('.result').textContent,'');
console.log('Study panel integration passed');
