'use strict';

function studyPage(send, { openList, openCourse, complete }) {
  const { dateKey, weekday, currentWeek, clock, parseWeek, toCSV, agenda, studyWindow } = StudyPlan;
  const page = document.createElement('div');
  page.className = 'study planner';
  page.innerHTML = `
    <header class="horizon">
      <h2></h2><p></p>
      <button type="button" class="editWeek">Edit timetable</button>
    </header>
    <div class="week" role="group" aria-label="This week"></div>
    <section class="schedule">
      <div class="lectures">
        <header><h3>Classes</h3><span class="dayLabel"></span></header>
        <div class="agenda"></div>
      </div>
      <div class="checkins">
        <header><h3>Check-ins</h3><button class="addTask">+ Add</button></header>
        <div class="tasks"></div>
        <button class="allTasks">Show task list ↗</button>
      </div>
    </section>
    <button class="gap" hidden>
      <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="13" r="8"/><path d="M12 13V8m-3-6h6m2 5 3-3"/></svg>
      <span><strong>Study window</strong><small></small></span>
      <b>Plan check-in</b>
    </button>
    <form hidden><header><h3>Task check-in</h3><button type="button" class="closeForm">Close</button></header>
      <label>One task per line<textarea required rows="2" maxlength="4020" placeholder="Finish the simulator&#10;Review lab notes"></textarea></label>
      <label>Ask me when<input type="datetime-local" required></label>
      <button class="px btn primary">Schedule check-in</button>
    </form>
    <details><summary>Import or edit timetable</summary>
      <p>CSV stays on this device during import. Reading a picture sends it to your vision model. Jarvis includes saved classes in chat context.</p>
      <input type="file" aria-label="Timetable file" accept=".csv,image/png,image/jpeg,image/webp">
      <img hidden alt="Timetable preview">
      <button hidden class="px btn ghost" id="scan">Read picture with model</button>
      <label>Day, start, end, course, room<textarea rows="6" placeholder="Mon,09:00,10:00,Physics,B204"></textarea></label>
      <p>Review the rows. Saving replaces your weekly schedule.</p>
      <button class="px btn primary" id="saveWeek">Save week</button>
      <button class="px btn ghost" id="resetWeek">Discard edits</button>
      <button class="px btn ghost" id="clearWeek">Clear timetable</button>
      <div id="confirmClear" hidden>
        <p>Remove every class and discard timetable edits? Check-ins and Library files will stay.</p>
        <button class="px btn primary" id="removeClasses">Remove all classes</button>
        <button class="px btn ghost" id="keepClasses">Cancel</button>
      </div>
    </details>
    <output role="status"></output>`;

  const find = selector => page.querySelector(selector);
  const editor = find('details textarea'), status = find('output'), image = find('img');
  const scan = find('#scan'), save = find('#saveWeek'), form = find('form');
  const when = find('form input'), tasks = find('form textarea');
  let saved = '', dirty = false, revision = 0;
  let rows = [], reminders = [], selected, lastToday = '', gap, drawn;
  const report = text => { status.textContent = text; };

  function part(tag, text, className = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;
    return node;
  }

  const days = StudyPlan.days.map((day, index) => {
    const button = part('button', '');
    button.append(part('span', day), part('strong', ''), part('i', ''));
    button.onclick = () => {
      selected = currentWeek(new Date())[index];
      draw();
    };
    find('.week').append(button);
    return button;
  });

  function draw() {
    const now = new Date(), today = dateKey(now);
    if (today !== lastToday) selected = now;
    lastToday = today;
    const key = dateKey(selected);
    // Frequent model status updates shouldn't disturb keyboard focus or confirmation.
    const signature = JSON.stringify([rows, reminders, key, today, clock(now)]);
    if (signature === drawn) return;
    drawn = signature;
    currentWeek(now).forEach((date, index) => {
      const button = days[index];
      const count = rows.filter(row => row[0] === weekday(date)).length;
      button.querySelector('strong').textContent = date.getDate();
      button.classList.toggle('hasClass', count > 0);
      button.setAttribute('aria-pressed', String(dateKey(date) === key));
      button.setAttribute('aria-current', dateKey(date) === today ? 'date' : 'false');
      button.setAttribute('aria-label', date.toLocaleDateString('en-US', { dateStyle: 'full' }) + ', ' + count + (count === 1 ? ' class' : ' classes'));
    });

    const plan = agenda(rows, reminders, selected, now);
    const { classes, due, time } = plan;
    find('h2').textContent = selected.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    const label = (n, one, many) => n + ' ' + (n === 1 ? one : many);
    find('.horizon p').textContent = label(classes.length, 'class', 'classes') + '  ·  ' + label(due.length, 'check-in', 'check-ins');
    find('.editWeek').textContent = rows.length ? 'Edit timetable' : 'Add timetable';
    find('.dayLabel').textContent = key === today ? 'Today' : weekday(selected);
    const lessons = classes.map(([, start, end, name, room]) => {
      const item = part('button', '', 'lesson');
      item.title = 'Open ' + name + ' in Library';
      item.onclick = () => openCourse(name);
      const live = start <= time && time < end;
      item.append(part('strong', name), part('span', start + ' – ' + end + (room ? '  ·  ' + room : '')));
      if (live) item.append(part('b', 'Now'));
      if (end <= time) item.classList.add('past');
      return item;
    });
    const items = due.map(task => {
      const item = part('button', '', 'task');
      item.setAttribute('aria-label', 'Mark done: ' + task.text);
      item.title = 'Mark done';
      const confirm = part('b', 'Confirm');
      confirm.hidden = true;
      item.onclick = () => {
        if (confirm.hidden) {
          confirm.hidden = false;
          item.setAttribute('aria-label', 'Confirm completion: ' + task.text);
        } else {
          item.disabled = true;
          complete(task.id);
          setTimeout(() => { if (item.isConnected) item.disabled = false; }, 3000);
        }
      };
      item.onblur = () => {
        confirm.hidden = true;
        item.setAttribute('aria-label', 'Mark done: ' + task.text);
      };
      item.append(confirm);
      const late = task.due < now.getTime();
      item.append(part('strong', task.text), part('span', clock(new Date(task.due)) + (late ? ' · Overdue' : ''), late ? 'late' : ''));
      return item;
    });
    find('.agenda').replaceChildren(...(lessons.length ? lessons : [part('p', rows.length ? 'No classes on this day.' : 'Add your timetable to see classes here.')]));
    find('.tasks').replaceChildren(...(items.length ? items : [part('p', 'No check-ins scheduled.')]));
    gap = studyWindow(plan);
    find('.gap').hidden = !gap;
    if (gap) find('.gap small').textContent = gap.start + ' – ' + gap.end + ' · 25 min free of classes';
  }

  function openForm(end) {
    report('');
    form.hidden = false;
    if (end) when.value = dateKey(selected) + 'T' + end;
    else if (dateKey(selected) >= dateKey(new Date()) && !when.value.startsWith(dateKey(selected))) {
      when.value = dateKey(selected) === dateKey(new Date()) ? '' : dateKey(selected) + 'T09:00';
    }
    tasks.focus();
    form.scrollIntoView({ block: 'nearest' });
  }

  find('.addTask').onclick = () => openForm();
  find('.gap').onclick = () => openForm(gap.end);
  find('.closeForm').onclick = () => { form.hidden = true; find('.addTask').focus(); };
  find('.allTasks').onclick = openList;
  find('.editWeek').onclick = () => {
    find('details').open = true;
    editor.focus();
    find('details').scrollIntoView({ block: 'nearest' });
  };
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
  const clear = find('#clearWeek'), confirmClear = find('#confirmClear');
  clear.onclick = () => {
    confirmClear.hidden = false;
    find('#keepClasses').focus();
  };
  find('#keepClasses').onclick = () => { confirmClear.hidden = true; clear.focus(); };
  find('#removeClasses').onclick = () => {
    confirmClear.hidden = true;
    if (save.disabled) return;
    save.disabled = clear.disabled = true;
    send({type:'study', action:'clear', revision:++revision});
  };
  save.onclick = () => {
    confirmClear.hidden = true;
    try {
      const rows = parseWeek(editor.value);
      save.disabled = clear.disabled = true;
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
    if (m.action === 'week' || m.action === 'clear') {
      save.disabled = clear.disabled = false;
      if (m.ok && m.action === 'clear' && revision === m.revision) {
        saved = editor.value = find('[type=file]').value = '';
        image.hidden = scan.hidden = true;
        image.removeAttribute('src');
      }
      if (m.ok && revision === m.revision) { dirty = false; find('details').open = false; find('.editWeek').focus(); }
    }
    if (m.action === 'tasks') {
      for (const field of form.elements) field.disabled = false;
      if (m.ok) {
        const scheduled = new Date(when.value);
        if (currentWeek(new Date()).some(date => dateKey(date) === dateKey(scheduled))) selected = scheduled;
        form.reset();
        form.hidden = true;
        find('.addTask').focus();
      }
      else if (m.remaining) find('form textarea').value = m.remaining.join('\n');
    }
    report(m.message);
  };
  page.update = state => {
    rows = state.week || [];
    reminders = state.commitments || [];
    saved = toCSV(rows);
    if (!dirty && !save.disabled && editor.value !== saved) editor.value = saved;
    draw();
  };
  page.plan = (subject, date, end) => {
    if (!form.hidden && (tasks.value.trim() || when.value)) {
      report('Finish or close the current check-in before planning a new one.');
      return;
    }
    selected = new Date(date + 'T12:00');
    draw();
    tasks.value = 'Review ' + subject;
    openForm(end);
  };
  page.refresh = draw;
  return page;
}
