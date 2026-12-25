'use strict';

// One focus block per day. Rebalance by urgency, recent errors and prior allocations.
function examPlan(exams, events, week, now, planner = StudyPlan) {
  const {agenda, dateKey, studyWindow} = planner;
  const result = [], counts = new Map();
  for (let d = 0; d < 7; d++) {
    const day = new Date(now.getFullYear(),now.getMonth(),now.getDate()+d,12);
    const date = dateKey(day);
    const gap = studyWindow(agenda(week, [], day, now));
    if (!gap) continue;
    const candidates = exams.filter(e => e.date > date).map(e => {
      const remaining = Math.max(1,Math.round((new Date(e.date+'T12:00') - day)/86400000));
      const attempts = events.filter(v => v.subject === e.subject && v.mode === 'quiz').slice(-10);
      const errors = attempts.length ? attempts.filter(v => !v.right).length / attempts.length : 0.5;
      const weight = (1 + errors * 2) / Math.sqrt(remaining) / (1 + (counts.get(e.subject) || 0));
      return {...e,weight};
    }).sort((a,b) => b.weight - a.weight);
    if (!candidates.length) break;
    const {subject} = candidates[0];
    result.push({subject,date,...gap});
    counts.set(subject,1 + (counts.get(subject) || 0));
  }
  return result;
}

function reviewPage({preview, plan, getWeek}) {
  const page = document.createElement('div');
  page.className = 'study review';
  page.innerHTML = `
    <header><h2>Exam prep</h2><span>Next 7 days</span></header>
    <form><label>Subject<input id="examSubject" list="enrolled" required maxlength="80" placeholder="Choose or type a subject"></label>
      <datalist id="enrolled"></datalist>
      <label>Exam date<input type="date" id="examDate" required></label>
      <button class="px btn primary">Add exam</button></form>
    <div class="exams"></div><output role="status"></output>
    <section><h3>Practice history</h3><div class="progressList"></div>
      <button class="px btn ghost mini" id="forget" hidden>Clear results</button></section>
    <section><h3>Suggested sessions</h3>
      <p>Earlier exams and recent quiz mistakes get priority. Each block fits around classes. Check your other commitments before scheduling.</p>
      <div class="blocks"></div></section>`;
  const find = selector => page.querySelector(selector);
  const key = 'study-desk.review.v1';
  let data = {events:[],exams:[]};
  if (!preview) {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved?.events) && Array.isArray(saved?.exams)) data = saved;
    } catch { find('output').textContent = 'Could not load local practice history.'; }
  }
  function save() {
    if (!preview) {
      try { localStorage.setItem(key,JSON.stringify(data)); }
      catch { find('output').textContent = 'Storage unavailable. Changes last for this session.'; }
    }
    page.refresh();
  }
  function row(parent, title, sub, label, action) {
    const item = document.createElement('div');
    item.className = 'reviewRow';
    const info = document.createElement('strong');
    info.textContent = title;
    const detail = document.createElement('small');
    detail.textContent = sub;
    info.append(detail);
    item.append(info);
    if (label) {
      const button = document.createElement('button');
      button.className = 'px btn ghost mini';
      button.textContent = label;
      button.onclick = action;
      item.append(button);
    }
    parent.append(item);
    return item;
  }
  const subject = find('#examSubject'), date = find('#examDate');
  find('form').onsubmit = e => {
    e.preventDefault();
    const title = subject.value.trim();
    if (!title || date.value <= StudyPlan.dateKey(new Date())) {
      find('output').textContent = 'Choose a subject and a future date.';
      return;
    }
    if (!data.exams.some(v => v.subject === title && v.date === date.value))
      data.exams.push({subject:title,date:date.value});
    find('output').textContent = '';
    find('form').reset();
    save();
  };
  find('#forget').onclick = e => {
    if (e.target.textContent !== 'Confirm clear') { e.target.textContent = 'Confirm clear'; return; }
    data.events = [];
    e.target.textContent = 'Clear results';
    save();
  };
  find('#forget').onblur = e => { e.target.textContent = 'Clear results'; };
  page.record = (subject, mode, right) => {
    data.events.push({subject,mode,right,day:StudyPlan.dateKey(new Date())});
    data.events = data.events.slice(-500);
    save();
  };
  page.refresh = () => {
    const now = new Date(), week = getWeek(), {events, exams} = data;
    const fmt = day => new Date(day+'T12:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
    const titles = new Set([...events.map(v => v.subject), ...week.map(r => r[3]), ...exams.map(e => e.subject)]);
    find('datalist').replaceChildren(...[...titles].map(t => {
      const option = document.createElement('option'); option.value = t; return option;
    }));
    date.min = StudyPlan.dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate()+1));
    for (const selector of ['.exams','.blocks','.progressList']) find(selector).replaceChildren();
    for (const exam of exams.sort((a,b) => a.date.localeCompare(b.date))) {
      row(find('.exams'),exam.subject,exam.date,'Remove',() => {
        data.exams = exams.filter(v => v !== exam);
        save();
      });
    }
    find('.exams').hidden = !exams.length;
    if (!events.length) find('.progressList').textContent = 'Study a reading in Library to track your cards and quiz scores.';
    find('#forget').hidden = !events.length;
    for (const title of new Set(events.map(v => v.subject))) {
      const history = events.filter(v => v.subject === title);
      const quiz = history.filter(v => v.mode === 'quiz');
      const correct = quiz.filter(v => v.right).length;
      const days = new Set(history.map(v => v.day)).size;
      const cards = history.length - quiz.length;
      const item = row(find('.progressList'),title,
        cards+' cards reviewed · '+days+' study day'+(days === 1 ? '' : 's')+
        (quiz.length ? ' · '+correct+'/'+quiz.length+' correct ('+Math.round(100*correct/quiz.length)+'%)' : ''));
      if (quiz.length) {
        const bar = document.createElement('progress');
        bar.max = quiz.length; bar.value = correct;
        bar.setAttribute('aria-label',title+' quiz accuracy');
        item.append(bar);
      }
    }
    const blocks = examPlan(exams,events,week,now);
    if (!blocks.length) find('.blocks').textContent = 'Add a future exam with a free 25 minute block before exam day.';
    for (const v of blocks) row(find('.blocks'),v.subject,fmt(v.date)+' · '+v.start+' – '+v.end,'Plan check-in',() => plan(v));
  };
  return page;
}
if (typeof module !== 'undefined') module.exports = {examPlan};
