// Weekly rows are stored as [weekday, start, end, course, room] in local time.
// The panel and the sidecar use the same validation and ordering rules.
const StudyPlan = (() => {
  'use strict';
  const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const days = names.map(name => name.slice(0, 3));
  const pad = n => String(n).padStart(2, '0');
  const clock = date => pad(date.getHours()) + ':' + pad(date.getMinutes());
  const dateKey = date => [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  const weekday = date => days[(date.getDay() + 6) % 7];
  const byTime = (a, b) => days.indexOf(a[0]) - days.indexOf(b[0]) || a[1].localeCompare(b[1]);
  const validTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  function validRow(row) {
    return Array.isArray(row) && row.length === 5 &&
      row.every(cell => typeof cell === 'string' && !/[\r\n]/.test(cell)) &&
      days.includes(row[0]) && validTime.test(row[1]) && validTime.test(row[2]) && row[1] < row[2] &&
      !!row[3].trim() && row[3].length <= 90 && row[4].length <= 50;
  }
  const validWeek = rows => Array.isArray(rows) && rows.length > 0 && rows.length <= 100 && rows.every(validRow);

  function normalizeTime(value) {
    const match = /^(\d{1,2}):([0-5]\d)\s*(am|pm)?$/i.exec(value);
    if (!match) return '';
    let hour = Number(match[1]);
    if (match[3]) {
      if (hour < 1 || hour > 12) return '';
      hour = hour % 12 + (/pm/i.test(match[3]) ? 12 : 0);
    }
    return pad(hour) + ':' + match[2];
  }

  function parseWeek(text) {
    const rows = [];
    for (const [index, line] of text.split(/\r?\n/).entries()) {
      if (!line.trim()) continue;
      // A field is either quoted (with doubled internal quotes) or plain.
      const field = /\s*(?:"((?:[^"]|"")*)"|([^",]*))\s*(?:,|$)/y;
      const cells = [];
      while (field.lastIndex < line.length) {
        const match = field.exec(line);
        if (!match) throw Error('Check quotation marks on row ' + (index + 1) + '.');
        cells.push((match[1] ?? match[2]).replaceAll('""', '"').trim());
      }
      if (line.endsWith(',')) cells.push('');
      if (!rows.length && /^day$/i.test(cells[0])) continue;
      const [day, from, to, course, room = ''] = cells;
      const short = days.find((d, i) => [d.toLowerCase(), names[i].toLowerCase()].includes(day.toLowerCase()));
      const row = [short, normalizeTime(from), normalizeTime(to), course, room];
      if (cells.length > 5 || !validRow(row))
        throw Error('Check row ' + (index + 1) + '. Use day, start, end, course, room. Put commas inside quotes.');
      rows.push(row);
    }
    if (!validWeek(rows)) throw Error('Enter 1–100 classes.');
    return rows.sort(byTime);
  }

  const toCSV = rows => rows.map(row => row.map(v =>
    /[",]/.test(v) ? '"' + v.replaceAll('"', '""') + '"' : v).join(',')).join('\n');

  // Use local calendar arithmetic so a clock change doesn't shift the selected day.
  function currentWeek(now) {
    const monday = now.getDate() - (now.getDay() + 6) % 7;
    return days.map((_, i) => new Date(now.getFullYear(), now.getMonth(), monday + i, 12));
  }

  function agenda(rows, tasks, date, now) {
    const key = dateKey(date);
    const today = dateKey(now);
    const classes = rows.filter(row => row[0] === weekday(date)).sort(byTime);
    const due = tasks.filter(task => task.due && dateKey(new Date(task.due)) === key)
      .sort((a, b) => a.due - b.due);
    const time = key === today ? clock(now) : key < today ? '24:00' : '00:00';
    return { classes, due, time };
  }

  // First 25-minute gap from 08:00 to 22:00, rounding up to five minutes.
  function studyWindow({ classes, time }) {
    const minutes = s => Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
    const label = n => pad(Math.floor(n / 60)) + ':' + pad(n % 60);
    let start = Math.max(480, Math.ceil(minutes(time) / 5) * 5);
    for (const [, from, to] of classes) {
      if (start + 25 <= minutes(from)) break;
      start = Math.max(start, Math.ceil(minutes(to) / 5) * 5);
    }
    return start + 25 <= 1320 ? { start: label(start), end: label(start + 25) } : null;
  }

  return { days, clock, dateKey, weekday, validWeek, parseWeek, toCSV, currentWeek, agenda, studyWindow };
})();
if (typeof module !== 'undefined') module.exports = StudyPlan;
