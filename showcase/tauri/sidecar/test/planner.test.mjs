import assert from 'node:assert/strict';
import StudyPlan from '../../../panel/planner.js';

const { parseWeek, validWeek, toCSV, currentWeek, dateKey, agenda, studyWindow } = StudyPlan;
const rows = parseWeek(`Day,Start,End,Course,Room
Wednesday,12:00 pm,1:15 pm,"Signals, ""Lab""",B204
Monday,9:05 am,10:00,Physics,
Mon,12:15 am,01:00,Optics`);
assert.deepEqual(rows, [
  ['Mon', '00:15', '01:00', 'Optics', ''],
  ['Mon', '09:05', '10:00', 'Physics', ''],
  ['Wed', '12:00', '13:15', 'Signals, "Lab"', 'B204']
]);
assert.deepEqual(parseWeek(toCSV(rows)), rows);
for (const line of ['', 'Sun,24:00,25:00,Lab', 'Tue,9:30,9:30,Lab', 'Thu,8:30,9:00,"unfinished',
  'Mon,8:30,9:00,foo,bar,baz', 'Mon,9:00,10:00,', 'Sun,00:00 am,01:00,Quiz', 'Bad,1:00,2:00,Lab']) {
  assert.throws(() => parseWeek(line));
}
for (const value of [null, {}, [], [null], [['Mon','12:00','10:00','Lab','']], Array(101).fill(rows[0])])
  assert.equal(validWeek(value), false);
const sunday = new Date(2027, 0, 3, 21, 36);
const week = currentWeek(sunday);
assert.equal(dateKey(week[0]), '2026-12-28');
assert.equal(dateKey(week[6]), '2027-01-03');
const monday = new Date(2026, 11, 28, 8, 4);
const tasks = [sunday, new Date(2026, 11, 28, 17), monday].map(d => ({ due: d.getTime() }));
const plan = agenda(rows, [...tasks, { due: null }], monday, monday);
assert.deepEqual(plan.due, [tasks[2], tasks[1]]);
assert.equal(plan.classes.length, 2);
assert.deepEqual(studyWindow(plan), { start: '08:05', end: '08:30' });
const overlap = parseWeek('Mon,08:20,10:05,A\nMon,09:50,10:12,B\nMon,10:40,11:00,C');
assert.deepEqual(studyWindow(agenda(overlap, [], monday, monday)), { start: '10:15', end: '10:40' });
assert.equal(studyWindow(agenda(rows, [], monday, sunday)), null);
assert.equal(studyWindow(agenda(rows, [], sunday, sunday)), null);
assert.deepEqual(studyWindow(agenda(rows, [], sunday, monday)), { start: '08:00', end: '08:25' });
console.log('planner: CSV, date boundaries, check-ins and study windows passed');
