import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import {mkdtempSync,readFileSync,rmSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import http from 'node:http';

// A test-only OpenAI-compatible endpoint. Neither the user's model accounts
// nor real study files are used. Run from the repository root after bundling.
const requests=[];
let mode='ask';
const srv=http.createServer(async(req,res)=>{
  const url=req.url;
  if(url.endsWith('/models')){
    res.setHeader('Content-Type','application/json');
    res.end(JSON.stringify({object:'list',data:[{id:'qwen3-vl:8b',object:'model',owned_by:'local',context_length:65536,capabilities:['tools','vision']}]}));
  } else if(url.endsWith('/chat/completions')){
    let body='';for await(const chunk of req)body+=chunk;
    requests.push(JSON.parse(body));
    const answer=mode==='ask'?{answer:'About sampling',source:1}:[{question:'What concept?',choices:['sampling','weight','light','mass'],correct:0,answer:'sampling',source:1}];
    res.writeHead(200,{'Content-Type':'text/event-stream'});
    for(const delta of [{role:'assistant'},{content:JSON.stringify(answer)},{}]){
      res.write('data: '+JSON.stringify({id:'mock',object:'chat.completion.chunk',created:1700000000,model:'qwen3-vl:8b',choices:[{index:0,delta,finish_reason:!Object.keys(delta).length?'stop':null}]})+'\n\n');
    }
    res.end('data: [DONE]\n\n');
  }else{res.writeHead(404);res.end('');}
});
srv.listen(0,'127.0.0.1');await once(srv,'listening');
const tmp=mkdtempSync(join(tmpdir(),'study-e2e-'));
const env={PATH:process.env.PATH,HOME:tmp,USERPROFILE:tmp,JARVIS_DATA_DIR:tmp};
for(const key of ['SystemRoot','TEMP','TMP','TMPDIR']) if(process.env[key]) env[key]=process.env[key];
const folder=join(tmp,'Jarvis','Library','Engineering');mkdirSync(folder,{recursive:true});
writeFileSync(join(folder,'one.txt'),'Sampling rate chosen_material');
writeFileSync(join(folder,'two.md'),'excluded_material');
writeFileSync(join(tmp,'sidekick.json'),JSON.stringify({voice:false,onboarded:true,setupVersion:2}));
const child=spawn(process.argv[3]||process.execPath,[process.argv[2]||'showcase/tauri/sidecar/dist/sidekick.mjs'],{env,stdio:['pipe','pipe','pipe']});
let err='';
child.stderr.on('data',d=>err+=d);
const responses=createInterface({input:child.stdout})[Symbol.asyncIterator]();
const send=m=>child.stdin.write(JSON.stringify(m)+'\n');
async function next(predicate){
 for(;;){
  const {value,done}=await responses.next();
  if(done)throw Error('ended early: '+err.slice(-300));
  const {msg}=JSON.parse(value);
  if(msg?.kind==='note')console.log('panel:',msg.text);
  if(msg&&predicate(msg))return msg;
 }
}
const timeout=setTimeout(()=>child.kill(),28000);
try{
 send({type:'panel_open'});await next(m=>m.kind==='state');
 send({type:'panel_local_add',label:'Fixture',baseUrl:'http://127.0.0.1:'+srv.address().port+'/v1',images:true});
 await next(m=>m.kind==='note');
 send({type:'panel_open'});
 const m=await next(m=>m.kind==='state');
 console.log('Test model',m.state.model?.id);
 for(mode of ['ask','quiz','cards']){
   send({type:'study',action:'practice',mode,subject:'Engineering',name:'one.txt',question:mode==='ask'?'Topic?':'',revision:5});
   const r=await next(m=>m.kind==='study');
   console.log(mode,r.message,r.result?.[0]?.answer,requests.length);
   assert.ok(r.ok);
   assert.equal(r.result[0].source,1);
   assert.match(JSON.stringify(requests.at(-1)),/chosen_material/);
   assert.doesNotMatch(JSON.stringify(requests.at(-1)),/excluded_material/);
   assert.ok(!requests.at(-1).tools?.length);
 }
 send({type:'study',action:'week',rows:[['Tue','08:00','09:00','Signals','']]});
 await next(m=>m.kind==='study'&&m.ok);
 await next(m=>m.kind==='state'&&m.state.week.length===1);
 send({type:'study',action:'clear'});
 await next(m=>m.kind==='study'&&m.ok);
 await next(m=>m.kind==='state'&&!m.state.week.length);
 assert.deepEqual(JSON.parse(readFileSync(join(tmp,'Jarvis','Data','weekly-classes.json'))),[]);
 console.log('End-to-end practice over loopback and persisted clear passed');
}finally{
 clearTimeout(timeout);
 if(child.exitCode===null&&!child.signalCode){const exit=once(child,'exit');child.kill();await exit;}
 srv.close();rmSync(tmp,{recursive:true,force:true});
}
