'use strict';

function practicePage(send, record) {
  const page = document.createElement('div');
  page.hidden = true;
  page.className = 'practice';
  page.innerHTML = `
    <header><h3></h3><button class="px btn ghost mini">Close</button></header>
    <p>Each request sends up to 18,000 characters from this file to your selected model. Questions are sent with Ask. Check the original before relying on answers.</p>
    <form><label>Ask about this reading<input maxlength="500" required placeholder="Which assumptions does the author make?"></label>
      <button class="px btn primary">Ask</button>
      <button type="button" class="px btn ghost" data-mode="cards">Flashcards</button>
      <button type="button" class="px btn ghost" data-mode="quiz">Quiz me</button></form>
    <output role="status"></output>
    <div class="result" aria-live="polite"></div>`;
  const find = s => page.querySelector(s);
  const status = find('output'), result = find('.result'), form = find('form');
  let subject, name, mode, revision = 0, timer;
  function unlock() {
    clearTimeout(timer);
    for (const f of form.elements) f.disabled = false;
  }
  page.close = () => {
    revision++;
    unlock();
    page.hidden = true;
    result.replaceChildren();
    status.textContent = '';
    form.reset?.();
  };
  page.open = (course,file) => {
    page.close();
    subject = course;
    name = file;
    find('h3').textContent = file;
    if (!window.__TAURI__) {
      find('p').textContent = 'Sample reading · '+sampleText+' Practice uses example answers without contacting a model.';
      find('input').parentElement.hidden = find('form button').hidden = true;
      find('input').required = false;
    }
    page.hidden = false;
    find('input').focus();
    page.scrollIntoView({block:'nearest'});
  };
  find('header button').onclick = page.close;
  function request(kind) {
    mode = kind;
    for (const f of form.elements) f.disabled = true;
    result.replaceChildren();
    status.textContent = 'Preparing your reading…';
    const id = ++revision;
    timer = setTimeout(() => {
      if (revision !== id) return;
      revision++;
      unlock();
      status.textContent = 'Request timed out. Try a shorter reading.';
    },120000);
    send({type:'study',action:'practice',subject,name,mode,question:kind === 'ask' ? find('input').value.trim() : '',revision:id});
  }
  form.onsubmit = e => { e.preventDefault(); request('ask'); };
  for (const b of page.querySelectorAll('[data-mode]')) b.onclick = () => request(b.dataset.mode);
  function part(tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    result.append(el);
    return el;
  }
  function button(text, action) {
    const b = part('button',text);
    b.className = 'px btn ghost';
    b.onclick = action;
    return b;
  }
  page.reply = msg => {
    if (msg.revision !== revision || page.hidden) return;
    unlock();
    status.textContent = msg.message;
    if (!msg.ok) return;
    const rows = msg.result;
    let index = 0, score = 0;
    function show() {
      result.replaceChildren();
      const entry = rows[index];
      if (mode !== 'ask') {
        part('small',(index+1)+' of '+rows.length);
        part('h3',entry.question);
      }
      function answer(choice) {
        for (const b of result.querySelectorAll('button')) b.disabled = true;
        if (mode === 'quiz') {
          const right = choice === entry.correct;
          if (right) score++;
          part('strong',right ? 'Correct' : 'Answer · '+entry.choices[entry.correct]);
          record(subject,mode,right);
        }
        if (mode === 'cards') record(subject,mode,null);
        part('p',entry.answer);
        if (entry.source) {
          const details = part('details','');
          const label = document.createElement('summary');
          label.textContent = (/\.pdf$/i.test(name) ? 'Page ' : /\.pptx$/i.test(name) ? 'Slide file ' : 'Section ')+entry.source+' · excerpt';
          details.append(label,document.createTextNode(entry.excerpt));
        }
        if (index+1 < rows.length) button('Next',() => { index++; show(); });
        else if (mode === 'quiz') part('strong',score+' / '+rows.length+' correct · See Exam prep for results');
        result.scrollIntoView({block:'nearest'});
      }
      if (mode === 'ask') answer();
      if (mode === 'cards') button('Reveal answer',answer);
      if (mode === 'quiz') entry.choices.forEach((text,i) => button(text,() => answer(i)));
      result.scrollIntoView({block:'nearest'});
    }
    show();
  };
  return page;
}

// Browser demonstration only. No file access or inference.
const sampleText = 'A bandlimited signal needs a sampling rate above twice its highest frequency to avoid aliasing. A 4 kHz tone sampled at 6 kHz can appear as a 2 kHz tone.';
function examplePractice(msg) {
  const result = [
    {question:'Which sample rate avoids aliasing for a 4 kHz tone?', choices:['2 kHz','4 kHz','6 kHz','10 kHz'], correct:3,
      answer:'10 kHz. The sampling rate needs to exceed twice the highest frequency, which gives a threshold of 8 kHz.'},
    {question:'What can a 4 kHz tone sound like when sampled at 6 kHz?', choices:['2 kHz','4 kHz','8 kHz','12 kHz'], correct:0,
      answer:'2 kHz. The tone folds below half the sampling rate.'}
  ].map(v => ({...v,source:1,excerpt:sampleText}));
  return {...msg,result,ok:true,message:'Preview · Example answers'};
}
