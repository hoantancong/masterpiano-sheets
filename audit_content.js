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
        const mapped = active.fingerMap?.[String(n.finger)];
        if (mapped !== Number(n.midi)) {
          errors.push(`${id}: hand guide mismatch at beat ${nb} (${hand} f${n.finger}: guide=${mapped}, note=${n.midi})`);
        }
      }
    }
  }
}

// The public v4 pack provides a per-hand map even for fixed positions.
for (const key of Object.keys({...guides, ...allTheories})) {
  if (!ids.has(key)) errors.push('Orphan guide or theory: ' + key);
}
for (const item of allItems) {
  const {id, notes = [], pickupBeats = 0} = item;
  const fail = message => errors.push(id + ': ' + message);
  if (!notes.length || !(item.bpm > 0)) fail('empty notes or missing tempo');
  const bar = 4 * item.timeSignatureTop / item.timeSignatureBottom;
  if (!(bar > 0 && Number.isFinite(bar) && pickupBeats >= 0 && pickupBeats < bar)) fail('invalid meter or pickup');
  const end = Math.max(...notes.map(n => n.beat + n.dur));
  if ((pickupBeats || id.startsWith('lib_easy_')) && Math.abs((end - pickupBeats) / bar - Math.round((end - pickupBeats) / bar)) > 1e-6)
    fail('unexpected bar length after pickup');
  const handOf = n => n.hand || 'RIGHT';
  const cues = guides[id] || [];
  const hands = new Set(notes.map(handOf));
  for (const h of hands) {
    const track = cues.filter(c => handOf(c) === h);
    if (!track.length || track[0].beat !== 0) fail(h + ' missing initial guide');
    track.forEach((c,i) => {
      const values = [1,2,3,4,5].map(f => c.fingerMap?.[f]);
      if (values.some((v,j) => !Number.isInteger(v) || v < 21 || v > 108 ||
          (j > 0 && (v-values[j-1]) * (h === 'LEFT' ? -1 : 1) <= 0)))
        fail('invalid finger order at ' + c.beat);
      if (Math.min(...values) !== c.anchorMidi) fail('anchor mismatch at ' + c.beat);
      if (i > 0 && !(c.prepareBeat >= track[i-1].beat && c.prepareBeat < c.beat &&
          notes.some(n => handOf(n) === h && n.beat === c.beat))) fail('invalid transition at ' + c.beat);
    });
  }
  if (cues.some(c => !hands.has(handOf(c)))) fail('guide for inactive hand');
  const active = [];
  for (const n of notes) {
    if (!Number.isInteger(n.midi) || !Number.isInteger(n.finger) ||
        !Number.isFinite(n.beat) || n.beat < 0 || !Number.isFinite(n.dur) ||
        !['LEFT','RIGHT'].includes(handOf(n))) fail('invalid note fields');
    for (let i=active.length-1; i>=0; i--) {
      const p = active[i];
      if (p.beat+p.dur <= n.beat+1e-6) active.splice(i,1);
      else if (p.midi === n.midi || (handOf(p) === handOf(n) && p.finger === n.finger))
        fail('overlapping pitch or finger at ' + n.beat);
    }
    active.push(n);
  }
  const theory = allTheories[id];
  if (!theory) continue;
  const fields = [theory.badge, theory.title, theory.overview, theory.rhythmTip, theory.practiceGoal,
    ...theory.concepts.flatMap(c => [c.heading,c.body]), ...theory.fingerTips.map(t => t.tip)];
  for (const field of fields) {
    if (!field?.vi?.trim() || !field?.en?.trim()) fail('missing translation');
    if (/[ạ-ỹĐđơưƠƯ]/u.test(field?.en || '')) fail('check Vietnamese in English text: ' + field.en.slice(0,45));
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
