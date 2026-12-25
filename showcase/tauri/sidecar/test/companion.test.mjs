import assert from 'node:assert/strict';
import {routeQuestion, localAnswer, localModel} from '../desk-model.mjs';
import {browserSession} from '../desk-browser.mjs';
import {intent, deviceCommand} from '../desk-device.mjs';
import {emailBytes,googleAccount} from '../desk-google.mjs';
import {companion} from '../companion.mjs';

assert.deepEqual(intent('Hey Jarvis, open Spotify.'),{action:'launch',name:'Spotify'});
assert.equal(intent('turn the volume down').action,'down');
assert.equal(intent('Turn up the volume.').action,'up');
assert.equal(intent("What's on my screen?").action,'screen');
assert.equal(intent("What’s on my screen?").action,'screen');
assert.equal(intent("What's next today?").action,'calendar');
assert.equal(intent("don't shut down"),null);
assert.equal(intent('open ../../something'),null);
assert.equal(intent('Remind me to study in 2 hours',0).due,7200000);
assert.equal(intent('Remind me to call Sam at five',+new Date(2026,9,10,12)).due,+new Date(2026,9,10,17));
assert.equal(deviceCommand('down','linux')[0],'pactl');
assert.throws(()=>deviceCommand('arbitrary'));
assert.ok(!localModel('model:cloud'));
const json = data => new Response(JSON.stringify(data));
const urls = [];
const request = async (url,opts) => {
  urls.push(url);
  assert.equal(opts.redirect,'error');
  if (url.includes('nvidia.com')) throw Error('offline');
  if (url.endsWith('show')) return json({capabilities:['vision']});
  return json({message:{content:'Local answer'}});
};
const mode = {mode:'auto',cloudModel:'demo',model:'gemma3:4b'};
const opts = {request,key:async()=> 'fixture'};
const result = await routeQuestion(mode,'Test',opts);
assert.equal(result.route,'Offline fallback');
assert.equal(urls.length,3);
urls.length=0;
await routeQuestion(mode,'Describe my screen',{...opts,image:'data'});
assert.ok(urls.every(u=>u.startsWith('http://127.0.0.1:11434/')));
await assert.rejects(localAnswer(mode.model,'Question',{request:async()=>json({remote_host:'cloud'})}));
await localAnswer('qwen3.5:4b','Test',{format:{type:'object'},request:async (url,opts)=>{
  if (url.endsWith('show')) return json({capabilities:['thinking']});
  const body = JSON.parse(opts.body);
  assert.equal(body.think,false);
  assert.deepEqual(body.format,{type:'object'});
  return json({message:{content:'{}'}});
}});
const draft = {to:'friend@example.com',subject:'Study',body:'Ready?'};
assert.throws(()=>emailBytes({...draft,to:'x@example.com\r\nBcc: other@example.com'}));
assert.match(Buffer.from(emailBytes(draft),'base64url').toString(),/^To: friend@example.com/);
const calls = [], panels = [];
const helper = companion({
  config:{companion:{...mode,google:true}},save:async()=>{},show(){},notify(){},
  update:m=>panels.push(m), run:async value=>calls.push(value), account:{send:async value=>calls.push(value)},
  launch:async name=>calls.push(name), capture:async()=>'image',answer:async(options,text,parts)=>({answer:parts.image,route:'local'})
});
await helper.ask('Open Spotify');
assert.deepEqual(calls,['Spotify']);
await helper.ask('Shut down my PC');
const first = panels.find(m=>m.confirm).confirm;
assert.equal(first.action,'shutdown');
await helper.handle({action:'confirm',id:'unrelated'});
await helper.handle({action:'confirm',id:first.id});
assert.deepEqual(calls,['Spotify']);
await helper.handle({action:'review',draft});
const confirm = panels.filter(m=>m.confirm).at(-1).confirm;
assert.equal(calls.length,1);
await helper.handle({action:'confirm',id:confirm.id});
await helper.handle({action:'confirm',id:confirm.id});
assert.deepEqual(calls,['Spotify',draft]);
await helper.ask('Shut down');
const shutdown = panels.filter(m=>m.confirm).at(-1).confirm;
await helper.handle({action:'confirm',id:shutdown.id});
assert.deepEqual(calls,['Spotify',draft,'shutdown']);
const fakeGoogle = googleAccount({get:async()=>JSON.stringify({refresh_token:'fixture'})},null,async url=>{
  if (url.includes('oauth2')) return json({access_token:'fixture'});
  if (url.includes('calendar')) return json({items:[{summary:'Study',start:{date:'2026-12-20'}}]});
  if (url.includes('messages?')) return json({messages:[{id:'f1'}]});
  return json({payload:{headers:[{name:'From',value:'Sam <sam@example.com>'}],mimeType:'text/plain',body:{data:Buffer.from('Test').toString('base64url')}}});
});
assert.equal((await fakeGoogle.unread())[0].body,'Test');
assert.equal((await fakeGoogle.calendar())[0].title,'Study');
const session = await browserSession('test',async()=> 'OK');
try {
  const {origin,hash} = new URL(session.url);
  const post = headers => fetch(origin+'/ask',{method:'POST',headers,body:'Hello'});
  assert.equal((await post({origin})).status,403);
  assert.equal(await (await post({origin,authorization:'Bearer '+hash.slice(1)})).text(),'OK');
} finally { session.close(); }
console.log('Companion routing, local vision, device intents, Gmail review and loopback checks passed');
