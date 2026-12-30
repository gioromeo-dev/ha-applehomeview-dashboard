// Now Playing page and "live activity" pill, evaluated inside button-card templates.
// Inputs: CFG {mode, players, names, lang}, plus button-card's states, hass, html; `this` is the card.
const T = (it, en) => (CFG.lang === 'en' ? en : it);
const F = {PAUSE: 1, SEEK: 2, VOL: 4, PREV: 16, NEXT: 32, ON: 128, SHUFFLE: 32768, REPEAT: 262144, GROUP: 524288};
const card = this;
const G = window.__hvMusic = window.__hvMusic || {};
const now = Date.now();
const list = CFG.players.map((id) => states[id]).filter(Boolean);
const live = (s) => s.state === 'playing' || s.state === 'buffering';
const active = (s) => live(s) || s.state === 'paused';
const can = (s, f) => !!((s.attributes.supported_features || 0) & f);
const nameOf = (s) => CFG.names[s.entity_id] || s.attributes.friendly_name || s.entity_id;
const latest = (arr) => arr.slice().sort((a, b) => new Date(b.last_updated) - new Date(a.last_updated))[0];
const auto = latest(list.filter(live)) || latest(list.filter(active));
const call = (s, service, data) => hass.callService('media_player', service, Object.assign({entity_id: s.entity_id}, data || {}));
const stop = (e) => e.stopPropagation();
const redraw = () => { card._updateTimerMS = Date.now(); card.requestUpdate(); };
const art = (s) => s.attributes.entity_picture || '';
const playPause = (s) => call(s, live(s) ? 'media_pause' : (s.state === 'off' && can(s, F.ON) ? 'turn_on' : 'media_play'));
const btn = (icon, label, fn, cls, disabled) => html`<button class=${'b ' + (cls || '')} aria-label=${label} title=${label} ?disabled=${!!disabled}
  @click=${(e) => { stop(e); fn(); }} @touchstart=${stop} @touchend=${stop} @mousedown=${stop} @mouseup=${stop}><ha-icon .icon=${icon}></ha-icon></button>`;

if (CFG.mode === 'pill') {
  // Paused music stays reachable for ten minutes, then the pill goes away.
  const s = auto && (live(auto) || now - new Date(auto.last_changed) < 600000) ? auto : null;
  if (!s) return html``;
  const a = s.attributes;
  return html`<style>
  /* button-card sets --mdc-icon-size:100% on every ha-icon */
  ha-icon{--mdc-icon-size:var(--i,24px) !important;width:var(--i,24px);height:var(--i,24px);margin:0 !important;flex:none}
    .p{display:flex;align-items:center;gap:10px;height:44px;padding:0 6px 0 7px;color:#fff;text-align:left;max-width:min(400px,80vw);box-sizing:border-box}
    .p img,.p .ph{width:30px;height:30px;border-radius:7px;object-fit:cover;flex:none;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.16)}
    .p .tx{min-width:0;flex:1;line-height:1.2}
    .p .t{font-size:14px;font-weight:600}.p .s{font-size:12px;color:rgba(255,255,255,.7)}
    .p .t,.p .s{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .p .b{all:unset;box-sizing:border-box;cursor:pointer;width:40px;height:44px;display:flex;align-items:center;justify-content:center;flex:none;--i:24px}
    .p .b:focus-visible{outline:2px solid #fff;outline-offset:-4px;border-radius:12px}
  </style><div class="p">
    ${art(s) ? html`<img src=${art(s)} alt="">` : html`<span class="ph"><ha-icon .icon=${'mdi:music-note'}></ha-icon></span>`}
    <div class="tx"><div class="t">${a.media_title || nameOf(s)}</div><div class="s">${a.media_artist || nameOf(s)}</div></div>
    ${btn(live(s) ? 'mdi:pause' : 'mdi:play', live(s) ? T('Pausa', 'Pause') : T('Riproduci', 'Play'), () => playPause(s))}
    ${can(s, F.NEXT) ? btn('mdi:skip-next', T('Successivo', 'Next'), () => call(s, 'media_next_track')) : ''}
  </div>`;
}

// ---- which player is on screen: the one tapped, unless it went quiet and another one is playing
let cur = list.find((s) => s.entity_id === G.sel);
if (cur && !active(cur) && auto && now - G.selAt > 60000) { G.sel = null; cur = null; }
cur = cur || auto || list.find((s) => s.state !== 'unavailable') || list[0];
if (!cur) return html`<div style="color:#fff;padding:40px">${T('Nessun lettore multimediale trovato', 'No media players found')}</div>`;
const a = cur.attributes;
const on = active(cur);
const title = on ? (a.media_title || a.app_name || a.source || nameOf(cur)) : T('Nessuna riproduzione', 'Nothing playing');
const sub = on ? (a.media_artist || a.media_series_title || '') : T('Avvia la musica dal telefono o tocca play', 'Start music from your phone or tap play');
const album = on && a.media_album_name !== a.media_title ? (a.media_album_name || '') : '';
const pic = on ? art(cur) : '';

// ---- sliders keep the finger's value while dragging and until Home Assistant catches up
const held = card.__held = card.__held || {};
const slider = (key, value, max, label, commit, cls) => {
  const h = held[key];
  if (h && !h.drag && now - h.at > 2500) delete held[key];
  const v = held[key] ? held[key].v : value;
  const set = (e, drag) => { held[key] = {v: Number(e.target.value), drag, at: Date.now()}; };
  return html`<input type="range" class=${cls || ''} min="0" max=${max} step="any" aria-label=${label} .value=${String(v)}
    style=${'--p:' + (max ? Math.min(100, v / max * 100) : 0) + '%'}
    @input=${(e) => { set(e, true); redraw(); }} @change=${(e) => { set(e, false); commit(Number(e.target.value)); redraw(); }}
    @click=${stop} @touchstart=${stop} @touchend=${stop} @mousedown=${stop} @mouseup=${stop}>`;
};
const volume = (s) => slider('vol-' + s.entity_id, Math.round((s.attributes.volume_level || 0) * 100), 100, T('Volume', 'Volume') + ' ' + nameOf(s),
  (v) => call(s, 'volume_set', {volume_level: Math.round(v) / 100}), 'vol');
const hasVol = (s) => can(s, F.VOL) && s.attributes.volume_level != null;
const fmt = (x) => { x = Math.max(0, Math.floor(x)); const h = Math.floor(x / 3600), m = Math.floor(x / 60) % 60, c = String(x % 60).padStart(2, '0');
  return h ? h + ':' + String(m).padStart(2, '0') + ':' + c : m + ':' + c; };

const dur = on ? Number(a.media_duration) || 0 : 0;
let pos = Number(a.media_position) || 0;
if (live(cur) && a.media_position_updated_at) pos += (now - new Date(a.media_position_updated_at)) / 1000;
pos = Math.max(0, Math.min(pos, dur));
const seekKey = 'pos-' + cur.entity_id + '-' + (a.media_content_id || a.media_title || '');
const shown = held[seekKey] ? held[seekKey].v : pos;
const REP = {off: 'all', all: 'one', one: 'off'};
const stateText = (s) => live(s) ? (s.attributes.media_title || T('In riproduzione', 'Playing'))
  : ({paused: T('In pausa', 'Paused'), off: T('Spento', 'Off'), standby: T('Spento', 'Off'), unavailable: T('Non risponde', 'Not responding'), on: T('Acceso', 'On')}[s.state] || T('Inattivo', 'Idle'));
const group = a.group_members || [];
const open = !!G.open;

return html`<style>
  /* button-card sets --mdc-icon-size:100% on every ha-icon */
  ha-icon{--mdc-icon-size:var(--i,24px) !important;width:var(--i,24px);height:var(--i,24px);margin:0 !important;flex:none}
  .m{position:relative;color:#fff;height:calc(100vh - var(--header-height,0px) - 28px);min-height:420px;box-sizing:border-box;padding:3vh 4vw;display:grid;
    grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:5vw;align-items:center;text-align:left;white-space:normal;max-width:1500px;margin:0 auto}
  .bg{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:#1c1c1e}
  .bg img{position:absolute;inset:-15%;width:130%;height:130%;object-fit:cover;filter:blur(70px) saturate(1.5)}
  .bg::after{content:'';position:absolute;inset:0;background:rgba(0,0,0,.45)}
  .art{justify-self:center;width:min(100%,72vh);aspect-ratio:1;border-radius:22px;overflow:hidden;display:flex;align-items:center;justify-content:center;
    background:rgba(255,255,255,.1);box-shadow:0 24px 60px rgba(0,0,0,.4);transition:transform .35s ease;--i:110px;color:rgba(255,255,255,.45)}
  .art img{width:100%;height:100%;object-fit:cover}.art.idle{transform:scale(.86)}
  .t{font-size:clamp(24px,3.2vw,42px);font-weight:700;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .s{font-size:clamp(17px,1.9vw,25px);color:rgba(255,255,255,.82);margin-top:8px}.al{font-size:16px;color:rgba(255,255,255,.62);margin-top:4px}
  .s,.al{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .prog{margin-top:3.5vh}.time{display:flex;justify-content:space-between;font-size:14px;color:rgba(255,255,255,.7);font-variant-numeric:tabular-nums}
  input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:36px;margin:0;background:transparent;cursor:pointer;display:block;touch-action:none}
  input[type=range]::-webkit-slider-runnable-track{height:8px;border-radius:4px;background:linear-gradient(to right,#fff var(--p),rgba(255,255,255,.26) var(--p))}
  input[type=range]::-moz-range-track{height:8px;border-radius:4px;background:linear-gradient(to right,#fff var(--p),rgba(255,255,255,.26) var(--p))}
  input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;margin-top:-6px;border-radius:50%;background:#fff;box-shadow:0 1px 5px rgba(0,0,0,.35)}
  input[type=range]::-moz-range-thumb{width:20px;height:20px;border:0;border-radius:50%;background:#fff}
  input[type=range]:focus-visible,.b:focus-visible,.dev:focus-visible{outline:2px solid #fff;outline-offset:2px;border-radius:14px}
  .ctl{display:flex;align-items:center;justify-content:space-between;margin:2vh 0}
  .b{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;color:#fff;--i:28px;-webkit-tap-highlight-color:transparent}
  .b:active{background:rgba(255,255,255,.16)}.b[disabled]{opacity:.28;pointer-events:none}
  .b.big{width:68px;height:68px;--i:46px}.b.main{width:84px;height:84px;--i:64px}.b.dim{color:rgba(255,255,255,.55)}.b.sel{background:rgba(255,255,255,.22)}
  .vr{display:flex;align-items:center;gap:14px;color:rgba(255,255,255,.7);--i:22px}.vr input{flex:1;min-width:0}
  .dev{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:10px;margin-top:2.5vh;height:48px;padding:0 20px;border-radius:24px;background:rgba(255,255,255,.16);font-size:16px;font-weight:600;max-width:100%;--i:22px}
  .scrim{position:fixed;inset:0;z-index:5;background:rgba(0,0,0,.35)}
  .sheet{position:fixed;z-index:6;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,90vw);max-height:80vh;overflow:auto;box-sizing:border-box;padding:20px;border-radius:28px;color:#fff;text-align:left;white-space:normal;
    background:rgba(44,44,46,.96);box-shadow:0 24px 70px rgba(0,0,0,.5)}
  .sh{display:flex;align-items:center;justify-content:space-between;font-size:21px;font-weight:700;padding-left:8px}
  .r{border-radius:18px;padding:8px 10px;margin-top:8px;background:rgba(255,255,255,.07)}.r.on{background:rgba(255,255,255,.2)}
  .r .top{display:flex;align-items:center;gap:12px;min-height:48px;cursor:pointer}.r .tx{flex:1;min-width:0}
  .r .n{font-size:17px;font-weight:600}.r .d{font-size:14px;color:rgba(255,255,255,.68)}.r .n,.r .d{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .r .b{width:44px;height:44px}
  @media (orientation:portrait){.m{grid-template-columns:minmax(0,1fr);height:auto;min-height:calc(100vh - var(--header-height,0px) - 28px);align-content:center;gap:4vh;padding:3vh 7vw}.art{width:min(100%,46vh)}}
  @media (max-width:600px){.b{width:44px;height:44px}.b.big{width:54px;height:54px}.b.main{width:68px;height:68px;--i:52px}}
  @media (prefers-reduced-motion:reduce){.art{transition:none}}
</style>
${pic ? html`<div class="bg"><img src=${pic} alt=""></div>` : ''}
<div class="m">
  <div class=${'art' + (live(cur) ? '' : ' idle')}>${pic ? html`<img src=${pic} alt="">` : html`<ha-icon .icon=${'mdi:music-note'}></ha-icon>`}</div>
  <div style="min-width:0">
    <div class="t">${title}</div><div class="s">${sub}</div>${album ? html`<div class="al">${album}</div>` : ''}
    ${dur ? html`<div class="prog">${can(cur, F.SEEK) ? slider(seekKey, pos, dur, T('Posizione', 'Position'), (v) => call(cur, 'media_seek', {seek_position: v}))
      : html`<input type="range" disabled min="0" max=${dur} step="any" .value=${String(pos)} style=${'--p:' + (pos / dur * 100) + '%'} aria-label=${T('Posizione', 'Position')}>`}
      <div class="time"><span>${fmt(shown)}</span><span>-${fmt(dur - shown)}</span></div></div>` : ''}
    <div class="ctl">
      ${btn('mdi:shuffle', T('Casuale', 'Shuffle'), () => call(cur, 'shuffle_set', {shuffle: !a.shuffle}), a.shuffle ? 'sel' : 'dim', !on || !can(cur, F.SHUFFLE))}
      ${btn('mdi:skip-previous', T('Precedente', 'Previous'), () => call(cur, 'media_previous_track'), 'big', !on || !can(cur, F.PREV))}
      ${btn(live(cur) ? 'mdi:pause' : 'mdi:play', live(cur) ? T('Pausa', 'Pause') : T('Riproduci', 'Play'), () => playPause(cur), 'main', cur.state === 'unavailable')}
      ${btn('mdi:skip-next', T('Successivo', 'Next'), () => call(cur, 'media_next_track'), 'big', !on || !can(cur, F.NEXT))}
      ${btn(a.repeat === 'one' ? 'mdi:repeat-once' : 'mdi:repeat', T('Ripeti', 'Repeat'), () => call(cur, 'repeat_set', {repeat: REP[a.repeat] || 'all'}), a.repeat && a.repeat !== 'off' ? 'sel' : 'dim', !on || !can(cur, F.REPEAT))}
    </div>
    ${hasVol(cur) ? html`<div class="vr"><ha-icon .icon=${'mdi:volume-low'}></ha-icon>${volume(cur)}<ha-icon .icon=${'mdi:volume-high'}></ha-icon></div>` : ''}
    <button class="dev" @click=${(e) => { stop(e); G.open = true; redraw(); }}><ha-icon .icon=${'mdi:speaker-multiple'}></ha-icon>
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nameOf(cur)}${group.length > 1 ? ' + ' + (group.length - 1) : ''}</span></button>
  </div>
</div>
${open ? html`<div class="scrim" @click=${(e) => { stop(e); G.open = false; redraw(); }}></div>
<div class="sheet" role="dialog" aria-label=${T('Altoparlanti e TV', 'Speakers & TV')}>
  <div class="sh"><span>${T('Altoparlanti e TV', 'Speakers & TV')}</span>${btn('mdi:close', T('Chiudi', 'Close'), () => { G.open = false; redraw(); })}</div>
  ${list.map((s) => { const me = s.entity_id === cur.entity_id, joined = group.includes(s.entity_id);
    return html`<div class=${'r' + (me ? ' on' : '')}>
      <div class="top" role="button" tabindex="0" @click=${(e) => { stop(e); G.sel = s.entity_id; G.selAt = Date.now(); redraw(); }}
        @keydown=${(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) e.currentTarget.click(); }}>
        <ha-icon .icon=${s.attributes.icon || (s.attributes.device_class === 'tv' ? 'mdi:television' : 'mdi:speaker')}></ha-icon>
        <div class="tx"><div class="n">${nameOf(s)}</div><div class="d">${stateText(s)}</div></div>
        ${!me && can(cur, F.GROUP) && can(s, F.GROUP) ? btn(joined ? 'mdi:link-off' : 'mdi:link-plus', joined ? T('Separa', 'Ungroup') : T('Riproduci anche qui', 'Play here too'),
          () => joined ? call(s, 'unjoin') : call(cur, 'join', {group_members: [s.entity_id]})) : ''}
        ${active(s) ? btn(live(s) ? 'mdi:pause' : 'mdi:play', live(s) ? T('Pausa', 'Pause') : T('Riproduci', 'Play'), () => playPause(s)) : ''}
      </div>${hasVol(s) ? volume(s) : ''}</div>`; })}
</div>` : ''}`;
