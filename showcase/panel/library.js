'use strict';

function subjectLibrary(invoke) {
  const page = document.createElement('div');
  page.className = 'study library';
  page.innerHTML = `
    <header><h2>Library</h2><button class="px btn ghost mini" id="refreshLibrary">Refresh</button></header>
    <form id="newSubject">
      <label for="subjectTitle">Create a subject</label>
      <div><input id="subjectTitle" required maxlength="80" placeholder="RF Engineering">
      <button class="px btn primary">Create</button></div>
    </form>
    <output role="status"></output>
    <div class="shelves"></div>
    <section hidden>
      <header><h3></h3><button class="px btn ghost mini" id="subjectFolder">Open folder</button></header>
      <p>Files are copied to this subject on your computer.</p>
      <button class="px btn primary" id="addMaterials">Add files</button>
      <button class="px btn ghost" id="writeNote">New note</button>
      <form id="newNote" hidden>
        <label>Note title<input required maxlength="100" id="noteTitle"></label>
        <label>Note<textarea required rows="6" id="noteBody"></textarea></label>
        <button class="px btn primary">Save note</button>
        <button type="button" class="px btn ghost" id="cancelNote">Discard</button>
      </form>
      <input type="search" placeholder="Find a file or note by name" aria-label="Find a file or note">
      <div class="materials"></div>
    </section>`;
  const find = selector => page.querySelector(selector);
  const subjectForm = find('#newSubject');
  const note = find('#newNote');
  const status = find('output');
  const search = find('[type=search]');
  let subjects = [], selected = '', pending = false;
  const drafts = new Map();

  function drawFiles() {
    const list = find('.materials');
    list.replaceChildren();
    const current = subjects.find(item => item.name === selected);
    if (!current) return;
    const filter = search.value.trim().toLowerCase();
    for (const file of current.files) {
      if (!file.name.toLowerCase().includes(filter)) continue;
      const button = document.createElement('button');
      const type = document.createElement('b');
      type.textContent = file.name.split('.').pop().toUpperCase();
      const size = document.createElement('small');
      size.textContent = file.size >= 1048576 ? (file.size / 1048576).toFixed(1) + ' MB' : Math.ceil(file.size / 1024) + ' KB';
      button.append(type, document.createTextNode(file.name), size);
      button.onclick = () => run('open', file.name);
      list.append(button);
    }
    if (!list.childElementCount) list.textContent = filter ? 'No matching files.' : 'Add lecture slides, readings or a note.';
  }

  function select(subject) {
    if (subject !== selected) {
      if (!note.hidden) drafts.set(selected, [find('#noteTitle').value, find('#noteBody').value]);
      selected = subject;
      search.value = '';
      note.reset();
      note.hidden = !drafts.has(selected);
      if (!note.hidden) [find('#noteTitle').value, find('#noteBody').value] = drafts.get(selected);
    }
    find('section').hidden = !selected;
    find('h3').textContent = selected;
    const shelves = find('.shelves');
    shelves.replaceChildren();
    for (const item of subjects) {
      const button = document.createElement('button');
      button.textContent = item.name + ' · ' + item.files.length;
      button.setAttribute('aria-pressed', String(item.name === selected));
      button.onclick = () => { status.textContent = ''; select(item.name); };
      shelves.append(button);
    }
    if (!subjects.length) shelves.textContent = 'Create your first subject to start collecting study materials.';
    drawFiles();
  }

  function discard() {
    drafts.delete(selected);
    note.reset();
    note.hidden = true;
  }

  async function run(action, name = '', body = '', course = '') {
    if (pending) return;
    const title = find('#subjectTitle');
    const suggest = () => {
      if (!title.value) title.value = course.slice(0, title.maxLength);
      title.focus();
    };
    if (!invoke) {
      if (course) suggest();
      status.textContent = 'Open the installed desktop app to manage your files.';
      return;
    }
    pending = true;
    const subject = action === 'create' ? find('#subjectTitle').value.trim() : selected;
    page.inert = true;
    status.textContent = action === 'import' ? 'Choose files to copy…' : '';
    try {
      const result = await invoke('subject_library', {action, subject, name, body});
      const byName = (a,b) => a.name.localeCompare(b.name, undefined, {numeric:true});
      subjects = result.subjects.sort(byName);
      for (const item of subjects) item.files.sort(byName);
      if (action === 'create') subjectForm.reset();
      if (action === 'note') { discard(); status.textContent = 'Note saved.'; }
      if (action === 'import') {
        status.textContent = result.added + ' files added.';
        if (result.skipped.length) status.textContent += ' Skipped duplicate or unavailable files — ' + result.skipped.join(', ');
      }
      const match = course && subjects.find(s => s.name.toLowerCase() === course.toLowerCase());
      if (course && !match) {
        select('');
        suggest();
        status.textContent = 'No subject named “' + course + '”. Create one or choose a subject below.';
      } else {
        select(match ? match.name : subjects.some(s => s.name === subject) ? subject : subjects[0]?.name || '');
        if (match) { search.value = ''; drawFiles(); }
      }
    } catch (error) {
      status.textContent = String(error);
    } finally {
      page.inert = false;
      pending = false;
    }
  }

  subjectForm.onsubmit = event => { event.preventDefault(); run('create'); };
  note.onsubmit = event => { event.preventDefault(); run('note', find('#noteTitle').value.trim(), find('#noteBody').value); };
  find('#addMaterials').onclick = () => run('import');
  find('#subjectFolder').onclick = () => run('folder');
  find('#writeNote').onclick = () => { note.hidden = false; find('#noteTitle').focus(); };
  find('#cancelNote').onclick = discard;
  search.oninput = drawFiles;
  page.refresh = course => run('list', '', '', course);
  find('#refreshLibrary').onclick = () => page.refresh();
  return page;
}
