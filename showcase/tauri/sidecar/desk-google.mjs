// Desktop authorization uses the system browser, loopback, state and PKCE.
// No Google passwords, tokens or message bodies enter chat history.
import {createServer} from 'node:http';
import {randomBytes, createHash} from 'node:crypto';
import {once} from 'node:events';

const API = 'https://www.googleapis.com/';
const GMAIL = 'https://gmail.googleapis.com/gmail/v1/users/me/';
const TOKEN = 'https://oauth2.googleapis.com/token';
const scopesFor = allowSend => ['gmail.readonly','calendar.readonly',...(allowSend?['gmail.send']:[])]
  .map(s => API+'auth/'+s);
const secretName = 'desk-google';
const random = () => randomBytes(32).toString('base64url');

export async function authorize(clientId, clientSecret, openUrl, signal, allowSend = false, request = fetch) {
  const scopes = scopesFor(allowSend);
  signal.throwIfAborted();
  if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(clientId) || !clientSecret || clientSecret.length > 512)
    throw Error('Invalid desktop client.');
  const state = random(), verifier = random();
  const server = createServer();
  try {
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const host = '127.0.0.1:'+server.address().port;
    const redirect_uri = 'http://'+host+'/';
    const auth = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    auth.search = new URLSearchParams({
      client_id:clientId, redirect_uri, response_type:'code', scope:scopes.join(' '), state,
      access_type:'offline',prompt:'consent',code_challenge_method:'S256',
      code_challenge:createHash('sha256').update(verifier).digest('base64url')
    });
    const code = await new Promise((resolve,reject) => {
      signal.throwIfAborted();
      signal.addEventListener('abort',()=>reject(Error('Cancelled.')),{once:true});
      server.on('request',(req,res) => {
        res.setHeader('Content-Type','text/plain; charset=utf-8');
        res.setHeader('Cache-Control','no-store');
        const query = new URLSearchParams(req.url.split('?')[1]);
        if (req.headers.host !== host || !req.url.startsWith('/?') || req.method !== 'GET' || query.get('state') !== state) {
          res.writeHead(400); res.end('Invalid authorization response.'); return;
        }
        const value = query.get('code');
        res.end('Return to Jarvis Study Desk to check the connection.');
        if (value) resolve(value); else reject(Error('Access declined.'));
      });
      Promise.resolve(openUrl(auth.href)).catch(reject);
    });
    const response = await request(TOKEN,{method:'POST',redirect:'error',signal,
      body:new URLSearchParams({client_id:clientId,client_secret:clientSecret,code,code_verifier:verifier,redirect_uri,grant_type:'authorization_code'})});
    const result = await response.json();
    if (!response.ok || !result.refresh_token || !scopes.every(s => result.scope?.split(' ').includes(s)))
      throw Error('Permissions incomplete.');
    return JSON.stringify({client_id:clientId,client_secret:clientSecret,refresh_token:result.refresh_token,allowSend});
  } finally { server.close(); server.closeAllConnections(); }
}

const safeAddress = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
export function emailBytes({to,subject,body}) {
  if (!safeAddress.test(to) || to.length > 254 || !subject?.trim() || subject.length > 140 ||
      /[\r\n]/.test(subject) || !body?.trim() || body.length > 12000) throw Error('Invalid draft.');
  const encoded = value => Buffer.from(value).toString('base64');
  const title = Array.from(subject).reduce((parts,c) => {
    if (Buffer.byteLength(parts.at(-1)+c)>42) parts.push('');
    parts[parts.length-1]+=c; return parts;
  },['']).map(chunk => '=?UTF-8?B?'+encoded(chunk)+'?=').join('\r\n ');
  const raw = ['To: '+to,'Subject: '+title,'MIME-Version: 1.0','Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: base64','',encoded(body).match(/.{1,76}/g).join('\r\n')].join('\r\n');
  return Buffer.from(raw).toString('base64url');
}

export function googleAccount(secrets, openUrl, request = fetch) {
  let current = null;
  let lifetime = new AbortController();
  let cached;
  function reset() {
    lifetime.abort();
    lifetime = new AbortController();
    cached = undefined;
  }

  async function accessToken(signal, sending) {
    if (cached && cached.until > Date.now()) {
      if (sending && !cached.allowSend) throw Error('Read-only access.');
      return cached.access;
    }
    const saved = JSON.parse(await secrets.get(secretName) || 'null');
    if (!saved) throw Error('No Google connection.');
    // Existing authorizations requested Gmail send access before read-only mode was added.
    const {allowSend = true, ...credentials} = saved;
    if (sending && !allowSend) throw Error('Read-only access.');
    signal.throwIfAborted();
    const token = await request(TOKEN,{method:'POST',signal,redirect:'error',
      body:new URLSearchParams({...credentials,grant_type:'refresh_token'})});
    const {access_token:access,expires_in} = await token.json();
    if (!token.ok || !access) throw Error('Authorize Google again.');
    signal.throwIfAborted();
    cached = {access, allowSend, until: Date.now()+Math.max(0,Math.min(3600,Number(expires_in)||0)-60)*1000};
    return access;
  }
  async function api(url, body) {
    const signal = AbortSignal.any([lifetime.signal,AbortSignal.timeout(20000)]);
    const access = await accessToken(signal, !!body);
    signal.throwIfAborted();
    const res = await request(url,{signal,redirect:'error',
      headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},
      ...(body ? {method:'POST',body:JSON.stringify(body)} : {})});
    if (res.status === 401 && cached?.access === access) cached = undefined;
    if (!res.ok) throw Error('Google request failed.');
    const result = await res.json();
    signal.throwIfAborted();
    return result;
  }

  async function message(id) {
    if (!/^[\da-f]+$/i.test(id)) throw Error('Invalid message.');
    const data = await api(GMAIL+'messages/'+id+'?format=full');
    const header = s => data.payload.headers.find(h => h.name.toLowerCase() === s)?.value || '';
    const from = header('from');
    const address = from.match(/<([^<>]+)>$/)?.[1] || from;
    function plain(p) {
      if (!p.filename && p.mimeType === 'text/plain' && p.body?.data)
        return Buffer.from(p.body.data,'base64url').toString('utf8').slice(0,5000);
      return (p.parts || []).map(plain).find(Boolean);
    }
    return {from:from.slice(0,200),to:safeAddress.test(address) ? address : '',
      subject:header('subject').slice(0,135),body:plain(data.payload) || data.snippet || ''};
  }

  return {
    async connect(id, secret, allowSend = false) {
      current?.abort();
      const controller = current = new AbortController();
      const signal = AbortSignal.any([controller.signal,AbortSignal.timeout(180000)]);
      const value = await authorize(id,secret,openUrl,signal,allowSend,request);
      signal.throwIfAborted();
      reset();
      await secrets.set(secretName,value);
    },
    async disconnect() { current?.abort(); reset(); await secrets.delete(secretName); },
    async check() {
      // Restrict responses to metadata. No email address, subjects, dates or event titles.
      const signal = lifetime.signal;
      const gmail = await api(GMAIL+'profile?fields=historyId').catch(()=>null);
      signal.throwIfAborted();
      const calendar = await api(API+'calendar/v3/calendars/primary?fields=kind').catch(()=>null);
      signal.throwIfAborted();
      return {gmail:!!gmail?.historyId, calendar:calendar?.kind === 'calendar#calendar'};
    },
    async unread() {
      const {messages=[]} = await api(GMAIL+'messages?labelIds=INBOX&labelIds=UNREAD&maxResults=5');
      return Promise.all(messages.map(m => message(m.id)));
    },
    async calendar(now = new Date()) {
      const end = new Date(now); end.setHours(24,0,0,0);
      const query = new URLSearchParams({timeMin:now.toISOString(),timeMax:end.toISOString(),maxResults:20,
        singleEvents:'true',orderBy:'startTime'});
      const {items=[]} = await api(API+'calendar/v3/calendars/primary/events?'+query);
      return items.filter(e => e.status !== 'cancelled').map(e => ({
        title:String(e.summary || 'Busy').slice(0,250),
        time:e.start?.dateTime ? new Date(e.start.dateTime).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : 'All day'
      }));
    },
    async send(draft) { await api(GMAIL+'messages/send',{raw:emailBytes(draft)}); }
  };
}
