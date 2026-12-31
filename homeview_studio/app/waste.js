// Waste collection bar, evaluated inside a button-card template.
// Inputs: CFG {items: [{entity, name, color}], lang}; each entity's state is the number of days left (0 = tonight).
const en = CFG.lang === 'en';
const T = (it, e) => (en ? e : it);
const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const all = CFG.items.map((i) => {
  const s = states[i.entity];
  const n = s && s.state !== '' ? Number(s.state) : NaN;
  return Object.assign({days: Number.isInteger(n) && n >= 0 ? n : null}, i);
});
const known = all.filter((i) => i.days !== null);
const missing = known.length < all.length;
const min = known.length ? Math.min(...known.map((i) => i.days)) : null;
const due = known.filter((i) => i.days === min);
const when = (n) => {
  if (n === 0) return T('Stasera', 'Tonight');
  if (n === 1) return T('Domani', 'Tomorrow');
  const d = new Date(Date.now() + n * 864e5 - 72e5); // an evening lasts until 2 am
  const w = d.toLocaleDateString(en ? 'en-US' : 'it-IT', {weekday: 'long'});
  return w.charAt(0).toUpperCase() + w.slice(1);
};
const bin = (i) => `<div style="flex:1;display:flex;align-items:center;gap:10px;min-width:0;padding:6px 6px 6px 14px;border-left:0.5px solid rgba(255,255,255,0.3)">
  <ha-icon icon="mdi:trash-can" style="--mdc-icon-size:46px !important;width:46px;height:46px;margin:0 !important;flex:none;color:${esc(i.color)}"></ha-icon>
  <span style="font-size:18px;font-weight:600;min-width:0;text-align:left;line-height:1.15;overflow:hidden;text-overflow:ellipsis">${esc(i.name)}</span></div>`;
const msg = (t) => `<div style="font-size:17px;opacity:.85;padding-left:16px;text-align:left;white-space:normal">${t}</div>`;
let body;
if (!known.length) body = msg(T('Calendario rifiuti non disponibile', 'Waste calendar unavailable'));
else if (missing) body = due.map(bin).join('') + `<span style="font-size:13px;opacity:.8;white-space:normal;text-align:left;width:86px">${T('Dati incompleti', 'Incomplete data')}</span>`;
else body = due.map(bin).join('');
return `<div style="display:flex;align-items:center;gap:12px;width:100%;height:100%">
  <div style="display:flex;flex-direction:column;align-items:center;flex-shrink:0;width:78px;gap:2px">
    <ha-icon icon="mdi:recycle" style="--mdc-icon-size:30px"></ha-icon>
    <span style="font-size:14px;font-weight:600">${min === null ? T('Rifiuti', 'Waste') : when(min)}</span></div>
  ${body}
</div>`;
