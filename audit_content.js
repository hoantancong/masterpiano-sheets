#!/usr/bin/env node
/**
 * Master Piano Cloud Content Automated Auditor
 * Run before every GitHub push: `node audit_content.js`
 */
const fs = require('fs');
const path = require('path');

const v1Dir = path.join(__dirname, 'v1');
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(v1Dir, f), 'utf8'));

const manifest = readJson('manifest.json');
const s1 = readJson('lessons_stage1.json');
const s47 = readJson('lessons_stages_4_to_7.json');
const lib1 = readJson('songs_library.json');
const lib2 = readJson('songs_library_extended.json');
const t1 = readJson('lesson_theory.json').theories;
const t2 = readJson('lesson_theory_stages_4_to_7.json').theories;
const guides = readJson('hand_guides.json').guides;

const allTheories = { ...t1, ...t2 };
const allItems = [];

for (const day of s1.days) {
  allItems.push(day.drill, day.song);
}
for (const st of s47.stages) {
  for (const m of st.milestones) {
    for (const les of m.lessons) allItems.push(les);
  }
}
for (const s of lib1.songs) allItems.push(s);
for (const s of lib2.songs) allItems.push(s);

const errors = [];
const ids = new Set();

for (const item of allItems) {
  const id = item.id;
  if (ids.has(id)) errors.push(`Duplicate ID: ${id}`);
  ids.add(id);

  const notes = item.notes || [];
  let prevBeat = -1;
  const seenKeys = new Set();
  const actualMidis = new Set();

  for (const n of notes) {
    const midi = Number(n.midi);
    const beat = Number(n.beat);
    const dur = Number(n.dur);
    const finger = Number(n.finger);

    if (midi < 21 || midi > 108) errors.push(`${id}: invalid MIDI ${midi}`);
    if (finger < 1 || finger > 5) errors.push(`${id}: invalid finger ${finger}`);
    if (!(dur > 0)) errors.push(`${id}: non-positive dur ${dur} at beat ${beat}`);
    if (beat + 1e-6 < prevBeat) errors.push(`${id}: decreasing beat ${beat} < ${prevBeat}`);
    prevBeat = beat;

    const k = `${beat.toFixed(4)}:${midi}`;
    if (seenKeys.has(k)) errors.push(`${id}: simultaneous key collision at beat ${beat}, MIDI ${midi}`);
    seenKeys.add(k);
    actualMidis.add(midi);
  }

  const sortedActual = [...actualMidis].sort((a, b) => a - b);
  const focus = (item.focusNotes || []).map(Number);
  if (JSON.stringify(focus) !== JSON.stringify(sortedActual)) {
    errors.push(`${id}: focusNotes mismatch`);
  }

  if (!allTheories[id]) {
    errors.push(`${id}: missing theory entry`);
  } else {
    const tips = allTheories[id].fingerTips || [];
    for (const tip of tips) {
      const ok = notes.some((n) => Number(n.midi) === Number(tip.midi) && Number(n.finger) === Number(tip.finger));
      if (!ok) errors.push(`${id}: fingerTip (${tip.midi}, f${tip.finger}) not present in notes`);
    }
  }

  if (guides[id]) {
    const cues = [...guides[id]].sort((a, b) => Number(a.beat) - Number(b.beat));
    for (const c of cues) {
      if (c.prepareBeat !== undefined && Number(c.prepareBeat) > Number(c.beat)) {
        errors.push(`${id}: prepareBeat ${c.prepareBeat} > beat ${c.beat}`);
      }
    }
    for (const n of notes) {
      const hand = n.hand || 'RIGHT';
      const nb = Number(n.beat);
      let active = null;
      for (const c of cues) {
        if ((c.hand || 'RIGHT') === hand && Number(c.beat) <= nb + 1e-6) active = c;
      }
      if (active) {
        const mapped = active.fingerMap[String(n.finger)];
        if (mapped !== Number(n.midi)) {
          errors.push(`${id}: hand guide mismatch at beat ${nb} (${hand} f${n.finger}: guide=${mapped}, note=${n.midi})`);
        }
      }
    }
  }
}

console.log(`Master Piano Content Audit (contentVersion=${manifest.contentVersion})`);
console.log(`- Total lessons & songs: ${allItems.length}`);
console.log(`- Theory coverage: ${allItems.filter((i) => allTheories[i.id]).length}/${allItems.length}`);
console.log(`- Explicit hand guides: ${Object.keys(guides).length} items`);
console.log(`- Total errors: ${errors.length}`);
if (errors.length > 0) {
  for (const e of errors) console.error('  [ERROR]', e);
  process.exit(1);
}
console.log('ALL CHECKS PASSED!');
