// Waste collection bar and its weekly popup, evaluated inside a button-card template.
// Inputs: CFG {mode, items: [{entity, name, color}], lang}; each entity's state is the number of days left (0 = tonight).
// The optional attribute `dates` (list of YYYY-MM-DD) gives every evening, for types collected more than once a week.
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
if (CFG.mode === 'week') {
  if (!known.length) return `<div style="font-size:18px;opacity:.85;padding:20px">${T('Calendario rifiuti non disponibile', 'Waste calendar unavailable')}</div>`;
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const base = new Date(Date.now() - 72e5); // an evening lasts until 2 am
  const loc = en ? 'en-US' : 'it-IT';
  const today = (base.getDay() + 6) % 7; // Monday first
  const cols = [0, 1, 2, 3, 4, 5, 6].map((c) => {
    const n = c - today;
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + n);
    const list = known.filter((i) => {
      const dates = states[i.entity].attributes.dates;
      return Array.isArray(dates) ? dates.includes(key(d)) : i.days === n;
    });
    const top = d.toLocaleDateString(loc, {weekday: 'long'});
    return `<div style="border-radius:18px;padding:14px 4px;min-height:230px;box-sizing:border-box;text-align:center;border:${n ? '0.5px solid rgba(255,255,255,0.28)' : '2px solid #FFFFFF'};background:rgba(255,255,255,${n ? '0.10' : '0.26'});opacity:${n < 0 ? '0.55' : '1'}">
      <div style="font-size:15px;font-weight:600;text-transform:capitalize">${top}</div>
      <div style="font-size:14px;color:rgba(235,235,245,0.85);margin:2px 0 14px">${d.toLocaleDateString(loc, {day: 'numeric', month: 'short'})}</div>
      ${list.map((i) => `<div style="margin-bottom:12px"><ha-icon icon="mdi:trash-can" style="--mdc-icon-size:44px !important;width:44px;height:44px;margin:0 !important;color:${esc(i.color)}"></ha-icon>
        <div style="font-size:clamp(11px,1.6cqw,14px);font-weight:600;white-space:normal;overflow-wrap:anywhere;line-height:1.2">${esc(i.name)}</div></div>`).join('')
        || `<div style="font-size:15px;opacity:.75;padding-top:14px">${T('Niente', 'Nothing')}</div>`}</div>`;
  });
  return `<div style="container-type:inline-size;padding:4px 4px 8px"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px">${cols.join('')}</div></div>`
    + (missing ? `<div style="font-size:14px;opacity:.85;padding:4px 8px">${T('Dati incompleti', 'Incomplete data')}</div>` : '');
}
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
