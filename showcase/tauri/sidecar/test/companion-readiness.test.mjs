import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {parseHTML} from 'linkedom';
import {googleAccount} from '../desk-google.mjs';
import {companion} from '../companion.mjs';

// Exercise the actual loopback callback and consent handling. All provider
// traffic terminates in the in-memory fixture below, including token grants.
let record, scope, refreshes=0, sent=0, deny=false, calendarOnline=true;
const secrets = {
  get:async()=>record, set:async(k,v)=>{record=v;}, delete:async()=>{record=null;}
};
const open = async url=>{
  const params = new URL(url).searchParams;
  scope = params.get('scope');
  const redirect = new URL(params.get('redirect_uri'));
  assert.equal(redirect.hostname,'127.0.0.1');
  redirect.searchParams.set('state',params.get('state'));
  redirect.searchParams.set(deny?'error':'code',deny?'access_denied':'fake-code');
  assert.ok((await fetch(redirect)).ok);
};
const json = v=>new Response(JSON.stringify(v));
const account = googleAccount(secrets,open,async (url,opts)=>{
  assert.equal(opts.redirect,'error');
  if(url==='https://oauth2.googleapis.com/token'){
    if(opts.body.get('grant_type')==='authorization_code'){
      assert.equal(opts.body.get('code'),'fake-code');
      return json({refresh_token:'fixture',scope});
    }
    assert.equal(opts.body.get('refresh_token'),'fixture');
    assert.equal(opts.body.has('allowSend'),false);
    refreshes++;
    return json({access_token:'short',expires_in:3600});
  }
  assert.equal(opts.headers.Authorization,'Bearer short');
  if(url.endsWith('/profile?fields=historyId')) return json({historyId:'12'});
  if(url.endsWith('/calendars/primary?fields=kind'))
    return calendarOnline ? json({kind:'calendar#calendar'}) : new Response('',{status:403});
  if(url.endsWith('/messages/send')) { sent++;return json({id:'fixture'}); }
  throw Error('Unexpected provider call');
});
const connect = allow=>account.connect('fixture.apps.googleusercontent.com','example',allow);
await connect(false);
assert.doesNotMatch(scope,/gmail.send/);
assert.deepEqual(await account.check(),{gmail:true,calendar:true});
assert.equal(refreshes,1);
calendarOnline=false;
assert.deepEqual(await account.check(),{gmail:true,calendar:false});
const draft={to:'test@example.com',subject:'Test',body:'Sample'};
await assert.rejects(account.send(draft),/Read-only/);
assert.equal(sent,0);
await account.disconnect();
assert.equal(record,null);
deny=true;
await assert.rejects(connect(false),/declined/);
deny=false;
await connect(true);
assert.match(scope,/gmail.send/);
await account.send(draft);
assert.equal(sent,1);
assert.equal(refreshes,2);
await account.disconnect();
await assert.rejects(account.send(draft),/No Google/);

const updates=[];
const helper=companion({config:{companion:{google:true,allowSend:false}},account,save:async()=>{},
  update:v=>updates.push(v)});
await helper.handle({action:'review',draft});
assert.match(updates.at(-1).status,/Read-only/);
assert.ok(!updates.some(v=>v.confirm));

const {document,window}=parseHTML('<body></body>');
const ctx=vm.createContext({document,window});
vm.runInContext(readFileSync(new URL('../../../panel/companion.js',import.meta.url),'utf8'),ctx);
let calls=0, last;
const panel=ctx.companionPage(m=>{last=m;},false,()=>{},async()=>{calls++;return 'signal';});
const $=s=>panel.querySelector(s);
panel.configure({mode:'local',google:true,allowSend:false});
assert.equal($('#compose form button').disabled,true);
assert.equal(calls,0);
await $('#checkInput').onclick();
assert.equal(calls,1);
assert.match($('#inputResult').textContent,/Sound detected/);
$('#googleCheck').onclick();
assert.equal(last.action,'googleCheck');
panel.reply({googleCheck:{gmail:true,calendar:false}});
assert.match($('#googleResult').textContent,/Calendar unavailable/);
assert.equal($('#googleCheck').disabled,false);
panel.configure({mode:'local',google:true,allowSend:true});
assert.equal($('#compose form button').disabled,false);
console.log('Google loopback, permissions, access checks and input UI passed');
