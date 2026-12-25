import {createServer} from 'node:http';
import {once} from 'node:events';
import {randomBytes} from 'node:crypto';
import {localAnswer} from './desk-model.mjs';

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jarvis · Local chat</title><style>
body{background:#0e1424;color:#f6f4ef;font:16px/1.55 system-ui;margin:auto;max-width:660px;padding:7vh 22px}
b{color:#ffd59a} h1{letter-spacing:-1.5px;font-size:36px} .orb{display:inline-block;width:44px;height:44px;border-radius:100%;vertical-align:middle;margin-right:16px;background:radial-gradient(at 40% 30%,#ffd2ad,#f74646 40%,#6f182e);box-shadow:0 0 36px #e7464670}
textarea,button{font:inherit;color:inherit;border-radius:12px;border:1px solid #414f66;padding:12px;background:#1d2940}textarea{width:100%;box-sizing:border-box;resize:vertical}
button{cursor:pointer}button:first-of-type{background:#ffd59a;color:#111829}output{display:block;white-space:pre-wrap;overflow-wrap:anywhere;padding:20px 0}
small{color:#b7c3de}</style><h1><span class="orb"></span>Jarvis Study Desk</h1>
<b>Local chat · Ollama</b><p>Messages stay on this computer. Desktop controls and email are unavailable here.</p>
<form><textarea required maxlength="4000" rows="4" placeholder="Ask a study question" aria-label="Question"></textarea>
<button>Ask Jarvis</button> <button type="button" id="mic">Talk</button> <label><input type="checkbox" id="voice"> Local voice</label></form>
<output role="status"></output><small>Keep Study Desk running. This link is private and expires when the session ends.</small>
<script src="/client.js"></script></html>`;

function client() {
  const $ = s => document.querySelector(s);
  const out = $('output');
  const token = location.hash.slice(1);
  history.replaceState(null,'','/');
  const speech = window.speechSynthesis;
  speech?.getVoices();
  $('form').onsubmit = async e => {
    e.preventDefault();
    $('button').disabled = true;
    out.textContent = 'Thinking locally…';
    try {
      const r = await fetch('/ask',{method:'POST',headers:{Authorization:'Bearer '+token},body:$('textarea').value});
      if (!r.ok) throw Error();
      out.textContent = await r.text();
      if ($('#voice').checked) {
        const voice = speech?.getVoices().find(v => v.localService && v.lang.startsWith('en'));
        if (voice) { const u = new SpeechSynthesisUtterance(out.textContent); u.voice = voice; speech.speak(u); }
        else out.textContent += '\nNo local English voice installed.';
      }
    } catch { out.textContent = 'Check Ollama and reopen this page from Companion.'; }
    finally { $('button').disabled = false; }
  };
  $('#mic').onclick = () => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition || !('processLocally' in Recognition.prototype)) {
      out.textContent = 'This browser lacks on-device recognition. Type a question or use the desktop microphone.'; return;
    }
    const r = new Recognition();
    r.processLocally = true; r.lang = 'en-US';
    r.onresult = e => { $('textarea').value = e.results[0][0].transcript; $('form').requestSubmit(); };
    r.onerror = () => { out.textContent = 'Check your microphone and installed English speech pack.'; };
    r.start();
  };
}

export async function browserSession(model, answer = localAnswer) {
  const token = randomBytes(32).toString('hex');
  let active = false, origin = '';
  const server = createServer(async (req,res) => {
    res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    function reply(status,data,type='text/plain') {
      res.writeHead(status,{'Content-Type':type+'; charset=utf-8'});res.end(data);
    }
    if ('http://'+req.headers.host !== origin) return reply(403,'');
    if (req.method === 'GET' && req.url === '/') return reply(200,html,'text/html');
    if (req.method === 'GET' && req.url === '/client.js') return reply(200,'('+client.toString()+')();','text/javascript');
    if (req.url !== '/ask' || req.method !== 'POST' || req.headers.origin !== origin || req.headers.authorization !== 'Bearer '+token)
      return reply(403,'');
    if (active) return reply(429,'');
    active = true;
    try {
      let text = '';
      req.setEncoding('utf8');
      for await (const chunk of req) {
        text += chunk;
        if (text.length > 4000) return reply(413,'');
      }
      if (!text.trim()) return reply(400,'');
      reply(200,await answer(model,text));
    } catch { reply(503,''); }
    finally { active = false; }
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  origin = 'http://127.0.0.1:'+server.address().port;
  const close = () => { clearTimeout(timer); server.close(); server.closeAllConnections(); };
  const timer = setTimeout(close,3600000); timer.unref();
  return {url:origin+'/#'+token, close};
}
