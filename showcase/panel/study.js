'use strict';

function parseWeek(text) {
  const names = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const days = names.map(name => name.slice(0,3));
  const rows = [];
  const time = value => {
    const match = /^(\d{1,2}):([0-5]\d)\s*(am|pm)?$/i.exec(value);
    if (!match) return '';
    let hour = Number(match[1]);
    if (match[3]) {
      if (hour < 1 || hour > 12) return '';
      hour = hour % 12 + (/pm/i.test(match[3]) ? 12 : 0);
    }
    return hour < 24 ? String(hour).padStart(2, '0') + ':' + match[2] : '';
  };
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const fields = [];
    let quoted = false, word = '';
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') {
        if (quoted && line[i+1] === '"') { word += '"'; i++; }
        else quoted = !quoted;
      } else if (!quoted && line[i] === ',') {
        fields.push(word.trim());
        word = '';
      } else word += line[i];
    }
    fields.push(word.trim());
    if (!rows.length && /^day$/i.test(fields[0])) continue;
    const [day, from, to, course, room = ''] = fields;
    const weekday = days.find((short, i) =>
      [short.toLowerCase(), names[i].toLowerCase()].includes(day.toLowerCase()));
    const start = time(from), end = time(to);
    if (quoted || fields.length > 5 || !course || !weekday || !start || !end || end <= start || course.length > 90 || room.length > 50)
      throw Error('Check row ' + (index + 1) + '. Use day, start, end, course, room. Put commas inside quotes.');
    rows.push([weekday, start, end, course, room]);
  }
  if (!rows.length || rows.length > 100) throw Error('Enter 1–100 classes.');
  return rows.sort((a,b) => days.indexOf(a[0]) - days.indexOf(b[0]) || a[1].localeCompare(b[1]));
}

function studyPage(send) {
  const page = document.createElement('div');
  page.className = 'study';
  page.innerHTML = `
    <div class="studyBanner"><h2>Study desk</h2><p></p></div>
    <div class="agenda"></div>
    <form><h3>Task check-in</h3>
      <label>One task per line<textarea required rows="2" maxlength="2000" placeholder="Finish the simulator&#10;Review lab notes"></textarea></label>
      <label>Ask me when<input type="datetime-local" required></label>
      <button class="px btn primary">Schedule check-in</button>
    </form>
    <details><summary>Import or edit timetable</summary>
      <p>CSV is parsed locally. Reading a picture sends it to your selected vision model. Saved classes are shared with your chat model as context.</p>
      <input type="file" aria-label="Timetable file" accept=".csv,image/png,image/jpeg,image/webp">
      <img hidden alt="Timetable preview">
      <button hidden class="px btn ghost" id="scan">Read picture with model</button>
      <label>Day, start, end, course, room<textarea rows="6" placeholder="Mon,09:00,10:00,Physics,B204"></textarea></label>
      <p>Review the rows. Saving replaces your weekly schedule.</p>
      <button class="px btn primary" id="saveWeek">Save week</button>
      <button class="px btn ghost" id="resetWeek">Discard edits</button>
    </details>
    <output role="status"></output>`;
  const find = selector => page.querySelector(selector);
  const editor = find('details textarea'), status = find('output'), image = find('img');
  const scan = find('#scan'), save = find('#saveWeek'), form = find('form');
  let saved = '', dirty = false, revision = 0;
  const report = text => { status.textContent = text; };
  editor.oninput = () => { dirty = true; revision++; };
  find('#resetWeek').onclick = () => { revision++; dirty = false; editor.value = saved; report(''); };
  find('[type=file]').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    const id = ++revision;
    scan.hidden = image.hidden = true;
    image.removeAttribute('src');
    try {
      if (/\.csv$/i.test(file.name)) {
        if (file.size > 100000) throw Error();
        const data = await file.text();
        if (id !== revision) return;
        editor.value = data;
        dirty = true;
        report('Review your CSV before saving.');
      } else {
        const url = URL.createObjectURL(file);
        const photo = new Image();
        photo.src = url;
        try { await photo.decode(); } finally { URL.revokeObjectURL(url); }
        if (id !== revision) return;
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 2000 / Math.max(photo.width, photo.height));
        canvas.width = photo.width * scale;
        canvas.height = photo.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = 'white';
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(photo,0,0,canvas.width,canvas.height);
        image.src = canvas.toDataURL('image/jpeg',0.92);
        scan.hidden = image.hidden = false;
        report('Read the picture or type the rows below it.');
      }
    } catch { report('Choose a readable picture or CSV under 100 KB.'); }
  };
  scan.onclick = () => {
    scan.disabled = true;
    report('Reading picture…');
    send({type:'study', action:'scan', revision, data:image.src.split(',')[1]});
  };
  save.onclick = () => {
    try {
      const rows = parseWeek(editor.value);
      save.disabled = true;
      send({type:'study', action:'week', rows, revision});
    } catch (error) { report(error.message); }
  };
  form.onsubmit = event => {
    event.preventDefault();
    const tasks = find('form textarea').value.split('\n').map(s => s.trim()).filter(Boolean);
    const due = new Date(find('form input').value).getTime();
    if (!(due > Date.now())) return report('Pick a future time.');
    if (!tasks.length || tasks.length > 20 || tasks.some(t => t.length > 200)) return report('Use 1–20 tasks, up to 200 characters each.');
    for (const field of form.elements) field.disabled = true;
    send({type:'study', action:'tasks', tasks, due});
  };
  page.reply = m => {
    if (m.action === 'scan') {
      scan.disabled = false;
      if (m.revision !== revision) return report('Your newer edits were kept.');
      if (m.csv) { editor.value = m.csv; dirty = true; }
    }
    if (m.action === 'week') {
      save.disabled = false;
      if (m.ok && revision === m.revision) dirty = false;
    }
    if (m.action === 'tasks') {
      for (const field of form.elements) field.disabled = false;
      if (m.ok) form.reset();
      else if (m.remaining) find('form textarea').value = m.remaining.join('\n');
    }
    report(m.message);
  };
  page.update = state => {
    const rows = state.week || [];
    saved = rows.map(row => row.map(v => /[",]/.test(v) ? '"' + v.replaceAll('"','""') + '"' : v).join(',')).join('\n');
    if (!dirty) editor.value = saved;
    const today = new Date().toLocaleDateString('en-US',{weekday:'short'});
    const classes = rows.filter(row => row[0] === today);
    find('.studyBanner p').textContent = today + '  ·  ' + classes.length + ' classes today  ·  ' + rows.length + ' this week';
    find('.agenda').replaceChildren(...classes.map(([,start,end,name,room]) => {
      const item = document.createElement('div');
      item.textContent = start + ' – ' + end + '    ' + name + (room ? '  ·  ' + room : '');
      return item;
    }));
  };
  return page;
}
