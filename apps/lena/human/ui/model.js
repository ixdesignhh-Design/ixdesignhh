// "Save as 3D model": what the file holds, progress, then the finished file. This module and everything in src/export load when the menu entry is used.
import { h, modal } from './dom.js';
import { saveFile, downloads } from './photo.js';
import { exportModel, ofPhoto } from '../export/model.js';
let last = Promise.resolve(); // one at a time: a stopped job first puts everything back, only then may the next one look at the page
const slug = t => [...t.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')].slice(0, 60).join('').replace(/^-+|-+$/g, '') || 'person';
export function openModel({ engine: E, store: S, app }) {
  let ctl = null, blob = null, name = '', saved = false, asked = false; const lost = () => E.gl.isContextLost();
  const about = h('p', null, 'One file (.glb) with head, hands, clothes, hair, skeleton and face expressions, for 3D programs, game engines and viewers that read glTF 2.0.'), less = h('p.note', null, 'There is no skin under the clothes. Hair is simpler than here, and skin loses its inner glow.'), may = h('p.note', null, 'Made from a photo: share the model only if that person agrees.');
  const st = h('p.pstate', { role: 'status', 'aria-live': 'polite', hidden: true }), bar = h('div.bar', { role: 'progressbar', 'aria-label': 'Making the file', 'aria-valuemin': 0, 'aria-valuemax': 100, hidden: true }, h('i')), main = h('button.main', { onclick: () => blob ? save() : make() }, 'Make the file'), stop = h('button', { onclick: () => d.close() }, 'Cancel');
  const d = modal('Save as 3D model', [about, less, may, st, bar, h('div.btns', null, main, stop)], { onclose: () => ctl?.abort(), held: () => ctl || blob && !saved /* a stray click must not throw the work away */ }), move = f => { bar.firstChild.style.transform = `scaleX(${f})`; bar.setAttribute('aria-valuenow', Math.round(f * 100)); }; main.focus(); downloads();
  d.addEventListener('cancel', e => { if (blob && !saved && !asked) { e.preventDefault(); asked = true; st.textContent = 'Not saved yet. Press Close to leave without the file.'; } }); // Escape, or the back button of a phone
  const who = () => { name = `photohuman-${slug(E.people?.current?.name || '')}.glb`; may.hidden = !ofPhoto(E); }; who(); S.idle().then(who); // somebody may still be on their way in
  async function make() {
    if (ctl) return; const c = ctl = new AbortController(), before = last, api = E.acting, gone = () => c.signal.aborted; let was, held = false, done; last = new Promise(r => done = r); main.hidden = true; st.hidden = bar.hidden = false; st.textContent = 'Starting…'; move(0); stop.focus(); let step = -1;
    try {
      await before; if (gone()) return; await S.idle(); if (gone()) return; who(); held = true; was = app.paused; api?.pause?.(true); app.paused = true;
      blob = await exportModel(E, { signal: c.signal, onProgress: f => { move(f); const s = f < .02 ? -1 : f < .46 ? 0 : f < .66 ? 1 : f < .72 ? 2 : 3; if (s !== step) { step = s; st.textContent = ['Painting skin and eyes', 'Painting clothes', 'Cutting hair', 'Trying every expression'][s]; } } });
      const big = blob.size / 1e6; st.textContent = 'Ready.'; bar.hidden = less.hidden = true; main.textContent = `Save file (${big < 10 ? big.toFixed(1) : Math.round(big)} MB)`; stop.textContent = 'Close'; main.hidden = false; main.focus();
    } catch (e) {
      if (gone()) return; if (lost()) return d.close(); /* the page has a message of its own for this */ console.warn(e); bar.hidden = true; st.textContent = e.name === 'NetworkError' ? 'A part of the file could not be loaded. Check the connection and try again.' : e.name === 'InvalidStateError' ? 'Somebody else came on screen meanwhile. Please try again.' : 'The file could not be made. Close other programs or tabs and try again.'; main.textContent = 'Try again'; main.hidden = false; main.focus();
    } finally { if (held) { app.paused = was; api?.pause?.(false); } ctl = null; done(); }
  }
  async function save() { main.disabled = true; st.textContent = 'Saving…'; const r = await saveFile(blob, name); main.disabled = false; saved ||= r === 'saved' || r === 'started'; st.textContent = { saved: 'Saved.', started: 'The download has started.', unsure: 'If no download appears, open Photohuman in its own tab and try there.', declined: 'Not saved.', failed: 'Saving is not available here.' }[r]; }
  return d;
}
