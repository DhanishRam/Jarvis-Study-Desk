'use strict';

function companionPage(send, preview, listen, checkInput) {
  const page = document.createElement('div');
  page.className = 'study companion';
  page.innerHTML = `
    <header><h2>Companion</h2><button class="px btn ghost mini" id="micSetup">Microphone</button></header>
    <section class="compHead"><div class="orb"></div><div><h3>Jarvis</h3><p id="compMode"></p></div></section>
    <details id="inputTest"><summary>Test microphone</summary>
      <p>Speak for three seconds. This check measures the selected input locally and discards the audio. Pause wake listening or a Live call first.</p>
      <button class="px btn ghost" id="checkInput">Start 3-second check</button>
      <p id="inputResult" role="status"></p>
    </details>
    <div id="approval" hidden><h3></h3><pre></pre><button class="px btn primary"></button>
      <button class="px btn ghost">Cancel</button></div>
    <form id="quick"><label>Ask Jarvis<input maxlength="4000" required placeholder="Remind me to call Sam at five"></label>
      <button class="px btn primary">Ask</button>
      <button type="button" class="px btn ghost" id="screen">Describe screen locally</button>
      <div class="route"></div><pre class="answer"></pre></form>
    <output role="status"></output>
    <form id="routing">
      <h3>Where to answer</h3>
      <p>Applies to Classic voice and typed questions. Standard restores your regular assistant and tools.</p>
      <select id="localMode" aria-label="Answer mode"><option value="off">Standard assistant</option>
        <option value="local">On device · Ollama</option><option value="auto">Automatic · Cloud then Ollama</option></select>
      <p>Install and start Ollama first. Downloading a model requires internet and several GB of space.</p>
      <label>Local model<input id="localModel" required maxlength="100" value="gemma3:4b"></label>
      <button class="px btn ghost mini" type="button" id="checkLocal">Check model</button>
      <button class="px btn ghost mini" type="button" id="pullLocal">Download with Ollama</button>
      <div id="cloudSetup" hidden>
        <p>Automatic sends your question to the provider first. Screen images, document practice and inbox replies use local inference.</p>
        <select id="fastCloud" aria-label="Fast provider"><option value="nvidia">NVIDIA</option><option value="proxy">OmniRoute on port 20128</option></select>
        <label>Model ID or combo name<input id="fastModel" maxlength="150" placeholder="Copy from the NVIDIA model page"></label>
        <label>API key<input type="password" id="fastKey" autocomplete="off" maxlength="1000"></label>
        <button type="button" id="forgetFast" class="px btn ghost mini">Remove saved key</button>
      </div>
      <label class="inlineOption"><input type="checkbox" id="localSpeech">Speak Companion replies with a system voice</label>
      <label class="inlineOption"><input type="checkbox" id="redOrb">Red orb palette</label>
      <button class="px btn primary">Save preferences</button>
    </form>
    <details><summary>Google Calendar and Gmail</summary>
      <p>Connect to read Gmail and Calendar. Sending is optional. Use a Google desktop OAuth client. Never enter your Google password here.</p>
      <form id="googleConnect">
        <label>Desktop client ID<input required autocomplete="off" maxlength="300"></label>
        <label>Desktop client secret<input required type="password" autocomplete="off" maxlength="512"></label>
        <label class="inlineOption"><input id="allowSend" type="checkbox">Allow sending after I review each email</label>
        <button class="px btn primary">Sign in with Google</button>
      </form>
      <div id="googleReady" hidden>
        <p id="googleMode"></p>
        <button class="px btn ghost mini" id="googleCheck">Check Google access</button>
        <p id="googleResult" role="status"></p>
        <button class="px btn ghost" id="agendaToday">Today’s events</button>
        <button class="px btn ghost" id="unreadMail">Unread mail</button>
        <button class="px btn ghost mini" id="disconnect">Disconnect</button>
        <div id="mailList"></div>
      </div>
    </details>
    <details id="compose"><summary>Draft an email</summary>
      <form><label>To<input type="email" required maxlength="254"></label>
        <label>Subject<input required maxlength="140"></label>
        <label>Message<textarea rows="6" required maxlength="12000"></textarea></label>
        <button class="px btn primary">Review before sending</button></form>
    </details>
    <section><h3>Local browser chat</h3><p>Opens a private link on this computer for one hour. Uses the saved Ollama model without desktop tools.</p>
      <button class="px btn ghost" id="browserStart">Open in browser</button>
      <button class="px btn ghost" id="browserStop">End session</button></section>`;
  const $ = selector => page.querySelector(selector);
  const status = $('output'), mode = $('#localMode'), cloud = $('#fastCloud');
  const action = (name, options) => send({type:'companion',action:name,...options});
  const ask = text => action('ask',{text});
  const jump = element => element.scrollIntoView({block:'nearest'});
  let last = '', settings = {}, confirmation;
  const labels = {local:'On device · Ollama', auto:'Automatic fallback', off:'Standard · Choose a mode below to start'};
  function cloudFields() {
    $('#cloudSetup').hidden = mode.value !== 'auto';
    $('#fastKey').value = '';
    $('#fastKey').placeholder = settings[cloud.value] ? 'Saved · leave blank to keep' : 'Stored in your OS key store';
    $('#fastModel').value = cloud.value === settings.cloud ? settings.cloudModel || '' : cloud.value === 'proxy' ? 'ultron-free' : '';
  }
  page.configure = value => {
    const key = JSON.stringify(value || {});
    if (last === key) return;
    last = key; settings = value || {};
    for (const option of mode.options) option.selected = option.value === (settings.mode || 'off');
    $('#compMode').textContent = preview ? 'Preview · Use the desktop app to connect' : labels[mode.value];
    $('#localModel').value = settings.model || 'gemma3:4b';
    for (const option of cloud.options) option.selected = option.value === (settings.cloud || 'nvidia');
    $('#googleConnect').hidden = !!settings.google;
    $('#googleReady').hidden = !settings.google;
    $('#googleMode').textContent = settings.allowSend === false
      ? 'Read only · Reconnect to enable sending. You can still draft replies.'
      : 'Read and send · You must approve each email.';
    $('#compose form button').disabled = preview || (settings.google && settings.allowSend === false);
    if (!settings.google) {
      $('#googleResult').textContent = '';
      $('#googleCheck').disabled = preview;
    }
    $('#redOrb').checked = !!settings.red;
    $('#localSpeech').checked = !!settings.voice;
    $('.orb').classList.toggle('red',!!settings.red);
    cloudFields();
  };
  $('#micSetup').onclick = listen;
  $('#checkInput').onclick = async () => {
    const button = $('#checkInput'), result = $('#inputResult');
    if (preview || button.disabled) return;
    button.disabled = true;
    result.textContent = 'Speak now…';
    const tips = {
      signal:'Sound detected. The input is working.',
      quiet:'Input opened but was very quiet. Check mute, distance and input volume.',
      permission:'Allow microphone access in system settings, then try again.',
      missing:'Input missing. Choose an available microphone in Listening.',
      'no-data':'No audio frames received. Reconnect the device or choose another input.'
    };
    try {
      const outcome = await checkInput();
      result.textContent = tips[outcome === 'blocked' ? 'permission' : outcome]
        || 'Input unavailable. Close other audio apps and retry.';
    } catch {
      result.textContent = 'Could not start the test. Check the microphone and retry.';
    } finally { button.disabled = false; }
  };
  mode.onchange = () => { $('#cloudSetup').hidden = mode.value !== 'auto'; };
  cloud.onchange = cloudFields;
  $('#quick').onsubmit = event => { event.preventDefault(); ask($('#quick input').value); };
  $('#screen').onclick = () => ask('Describe my screen');
  $('#routing').onsubmit = event => {
    event.preventDefault();
    action('save',{mode:mode.value,model:$('#localModel').value,voice:$('#localSpeech').checked,red:$('#redOrb').checked,
      cloud:cloud.value,cloudModel:$('#fastModel').value,key:mode.value === 'auto' ? $('#fastKey').value : ''});
    $('#fastKey').value = '';
  };
  $('#checkLocal').onclick = () => action('check',{model:$('#localModel').value});
  $('#pullLocal').onclick = () => action('pull',{model:$('#localModel').value});
  $('#forgetFast').onclick = () => action('forgetKey',{cloud:cloud.value});
  $('#browserStart').onclick = () => action('browser');
  $('#browserStop').onclick = () => action('closeBrowser');
  $('#googleConnect').onsubmit = event => {
    event.preventDefault();
    const [id,secret] = event.target.elements;
    action('google',{clientId:id.value,clientSecret:secret.value,allowSend:$('#allowSend').checked});
    secret.value = '';
  };
  $('#googleCheck').onclick = () => {
    $('#googleCheck').disabled = true;
    $('#googleResult').textContent = 'Checking access without opening messages or events…';
    action('googleCheck');
  };
  $('#agendaToday').onclick = () => ask('Check my calendar');
  $('#unreadMail').onclick = () => ask('Read my unread mail');
  $('#disconnect').onclick = () => { action('disconnect'); $('#compose form').reset(); $('#googleConnect').reset(); };
  $('#compose form').onsubmit = event => {
    event.preventDefault();
    const [to,subject,body] = event.target.elements;
    action('review',{draft:{to:to.value,subject:subject.value,body:body.value}});
  };
  function drawMail(items) {
    const list = $('#mailList');
    list.replaceChildren();
    items.forEach((item,index)=>{
      const group = document.createElement('details'), title = document.createElement('summary');
      title.textContent = item.from+' · '+item.subject;
      const body = document.createElement('pre');
      body.textContent = item.body;
      const draft = document.createElement('button');
      draft.className = 'px btn ghost'; draft.textContent = 'Draft reply locally';
      draft.onclick = () => action('draft',{index});
      group.append(title,body,draft); list.append(group);
    });
  }
  page.reply = msg => {
    if (msg.settings) { last = ''; page.configure(msg.settings); }
    if ('route' in msg) $('.route').textContent = msg.route;
    if ('status' in msg) status.textContent = msg.status;
    if ('answer' in msg) { $('.answer').textContent = msg.answer; if (msg.answer) jump($('.answer')); }
    if (msg.inbox) drawMail(msg.inbox);
    if (msg.googleCheck && settings.google) {
      $('#googleCheck').disabled = false;
      const {gmail,calendar} = msg.googleCheck;
      $('#googleResult').textContent = 'Gmail '+(gmail?'connected':'unavailable')+' · Calendar '+
        (calendar?'connected':'unavailable')+(gmail && calendar?'':'. Check the network, API settings and permissions, then reconnect.');
    }
    if (msg.compose) {
      const [to,subject,body] = $('#compose form').elements;
      to.value = msg.compose.to; subject.value = msg.compose.subject; body.value = msg.compose.body;
      $('#compose').open = true; jump($('#compose'));
    }
    if ('confirm' in msg) {
      confirmation = msg.confirm;
      $('#approval').hidden = !confirmation;
      if (confirmation) {
        const {draft} = confirmation;
        $('#approval h3').textContent = draft ? 'Send this Gmail message?' : 'Shut down this computer?';
        $('#approval pre').textContent = draft ? draft.to+'\n'+draft.subject+'\n\n'+draft.body : 'Save your work first. Unsaved changes may be lost.';
        const [ok,cancel] = $('#approval').querySelectorAll('button');
        ok.textContent = draft ? 'Yes, send email' : 'Yes, shut down';
        ok.onclick = () => { ok.disabled = true; action('confirm',{id:confirmation.id}); };
        ok.disabled = false;
        cancel.onclick = () => action('cancel');
        cancel.focus(); jump($('#approval'));
      }
    }
    if (msg.status && !confirmation) jump(status);
  };
  if (preview) {
    page.querySelectorAll('input,textarea,button,select').forEach(node=>{node.disabled=true;});
    $('#micSetup').disabled = false;
  }
  return page;
}
