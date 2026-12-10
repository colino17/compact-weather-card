/*
 * Compact Weather Card for Home Assistant
 * Current conditions with optional custom temperature, feels-like and
 * precipitation sensors, plus a daily / hourly forecast (strip or list).
 * Single file, no build step, no dependencies.
 */
const CARD_VERSION = '1.0.1';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => (v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? null : Number(v));

// [label, icon, color]
const COND = {
  'clear-night': ['Clear', 'moon', '#818cf8'],
  cloudy: ['Cloudy', 'cloud', '#94a3b8'],
  exceptional: ['Exceptional', 'storm', '#a78bfa'],
  fog: ['Foggy', 'fog', '#9ca3af'],
  hail: ['Hail', 'snow', '#a5d8f3'],
  lightning: ['Lightning', 'storm', '#a78bfa'],
  'lightning-rainy': ['Thunderstorm', 'storm', '#a78bfa'],
  partlycloudy: ['Partly Cloudy', 'part', '#f6b94a'],
  pouring: ['Pouring', 'rain', '#38bdf8'],
  rainy: ['Rainy', 'rain', '#38bdf8'],
  snowy: ['Snowy', 'snow', '#a5d8f3'],
  'snowy-rainy': ['Sleet', 'snow', '#a5d8f3'],
  sunny: ['Sunny', 'sun', '#fbbf24'],
  windy: ['Windy', 'cloud', '#2dd4bf'],
  'windy-variant': ['Windy', 'part', '#2dd4bf'],
};
const cond = (s) => COND[s] || ['Unavailable', 'cloud', '#9ca3af'];

const SUN = '<g stroke="#FFC107" stroke-width="4" stroke-linecap="round"><path d="M32 5v7M32 52v7M5 32h7M52 32h7M12.9 12.9l5 5M46.1 46.1l5 5M12.9 51.1l5-5M46.1 17.9l5-5"/></g><circle cx="32" cy="32" r="13" fill="#FFC107"/>';
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="cp" d="M20 48a10 10 0 0 1-1.5-19.9A14 14 0 0 1 45.8 25 11.5 11.5 0 0 1 46 48z"/></defs>
<symbol id="i-sun" viewBox="0 0 64 64">${SUN}</symbol>
<symbol id="i-part" viewBox="0 0 64 64"><g transform="translate(-1 -1) scale(.62)">${SUN}</g><use href="#cp" fill="#B0BEC5" transform="translate(6 6) scale(.92)"/></symbol>
<symbol id="i-cloud" viewBox="0 0 64 64"><use href="#cp" fill="#78909C" transform="translate(14 -8) scale(.78)"/><use href="#cp" fill="#B0BEC5" transform="translate(-3 4)"/></symbol>
<symbol id="i-rain" viewBox="0 0 64 64"><use href="#cp" fill="#78909C" transform="translate(0 -6)"/><path d="M20 47l-3 8M31 47l-3 8M42 47l-3 8" stroke="#42A5F5" stroke-width="3.6" stroke-linecap="round"/></symbol>
<symbol id="i-snow" viewBox="0 0 64 64"><use href="#cp" fill="#B0BEC5" transform="translate(0 -6)"/><g fill="#fff" stroke="#90CAF9" stroke-width="1.6"><circle cx="20" cy="49" r="2.6"/><circle cx="32" cy="52" r="2.6"/><circle cx="44" cy="49" r="2.6"/><circle cx="26" cy="58" r="2.2"/><circle cx="38" cy="58" r="2.2"/></g></symbol>
<symbol id="i-storm" viewBox="0 0 64 64"><use href="#cp" fill="#78909C" transform="translate(0 -8)"/><path d="M35 36l-9 12h6l-3 11 12-15h-7z" fill="#FFCA28"/></symbol>
<symbol id="i-fog" viewBox="0 0 64 64"><use href="#cp" fill="#B0BEC5" transform="translate(0 -9)"/><path d="M12 45h40M18 52h28M12 59h40" stroke="#B0BEC5" stroke-width="3.6" stroke-linecap="round"/></symbol>
<symbol id="i-moon" viewBox="0 0 64 64"><path d="M38 9a23 23 0 1 0 17 39A19 19 0 0 1 38 9z" fill="#FFD54F"/><path d="M50 12v7M46.5 15.5h7M56 28v4M54 30h4" stroke="#FFD54F" stroke-width="2" stroke-linecap="round"/></symbol></svg>`;
const icon = (key) => `<svg class="wi" viewBox="0 0 64 64"><use href="#i-${cond(key)[1]}"/></svg>`;

const STYLE = `
:host{display:block}
ha-card{overflow:hidden;container-type:inline-size;background:var(--ha-card-background,var(--card-background-color,transparent));color:var(--primary-text-color);line-height:1.4}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
svg.wi{display:block;overflow:visible}
.main{display:grid;grid-template-columns:48px minmax(0,1fr) auto;grid-template-areas:"bd name tmp" "bd pill tmp";column-gap:10px;row-gap:3px;align-items:center;padding:9px 12px;cursor:pointer}
.bd{grid-area:bd;width:48px;height:48px;display:grid;place-items:center}
.bd svg{width:48px;height:48px}
.name{grid-area:name;align-self:end;font-size:16px;font-weight:700;line-height:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pill{grid-area:pill;justify-self:start;align-self:start;white-space:nowrap;padding:2px 11px;border-radius:999px;font-size:12px;line-height:1.4;background:color-mix(in srgb,var(--c) 20%,transparent);color:var(--c)}
.noname .pill{grid-row:1/3;align-self:center}
.bright .pill{background:var(--c);color:#111;font-weight:600}
.tmp{grid-area:tmp;align-self:center;font-size:30px;font-weight:700;line-height:1;letter-spacing:-.5px}
.stats{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 10px}
.st{flex:1 1 70px;background:var(--secondary-background-color,rgba(127,127,127,.15));border-radius:12px;padding:4px 10px;cursor:pointer}
.st small{display:block;color:var(--secondary-text-color);font-size:10px;line-height:12px;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap}
.st b{display:block;font-size:14px;line-height:18px;font-weight:500;white-space:nowrap}
.fh{display:flex;align-items:center;justify-content:space-between;padding:8px 12px 4px;border-top:1px solid var(--divider-color)}
.fh small{color:var(--secondary-text-color);font-size:10px;text-transform:uppercase;letter-spacing:.04em}
.tabs{display:flex;gap:4px}
.tab{background:var(--secondary-background-color,rgba(127,127,127,.15));color:var(--secondary-text-color);border-radius:999px;padding:2px 11px;font-size:12px;line-height:1.4}
.tab.act{background:color-mix(in srgb,var(--primary-color) 20%,transparent);color:var(--primary-color)}
.bright .tab.act{background:#03a9f4;color:#111;font-weight:600}
.strip{display:flex;padding:2px 6px 12px}
.fc{flex:1;min-width:0;text-align:center;padding:4px 0}
.fc .d{font-size:12px;color:var(--secondary-text-color);white-space:nowrap}
.fc svg{width:34px;height:34px;margin:4px auto 2px}
.fc .h{font-weight:600;font-size:14px}
.fc .l{font-size:13px;color:var(--secondary-text-color);min-height:19px}
.fc .p{font-size:11px;color:var(--primary-color);height:15px}
.list{padding:0 12px 10px}
.lr{display:grid;grid-template-columns:44px 30px 34px 34px 1fr 34px;gap:8px;align-items:center;padding:4px 0}
.lr .d{font-size:13px}.lr svg{width:28px;height:28px}
.lr .p{font-size:11px;color:var(--primary-color);text-align:right}
.lr .l{color:var(--secondary-text-color);text-align:right;font-size:13px}
.lr .h{font-weight:600;font-size:13px}
.bar{height:6px;border-radius:3px;background:var(--secondary-background-color,rgba(127,127,127,.15));position:relative}
.bar i{position:absolute;top:0;bottom:0;border-radius:3px;background:linear-gradient(90deg,#38bdf8,#fbbf24)}
.empty{padding:12px;text-align:center;color:var(--secondary-text-color)}
@container (max-width:410px){
 .main{grid-template-columns:44px minmax(0,1fr) auto;column-gap:8px;padding:9px 10px}
 .bd{width:44px;height:44px}.bd svg{width:44px;height:44px}.tmp{font-size:26px}
 .stats{padding:0 10px 10px;display:grid;grid-template-columns:1fr 1fr}
 .stats[data-n="3"]{grid-template-columns:repeat(3,1fr)}
 .stats[data-n="1"]{grid-template-columns:1fr}
 .fh{padding:8px 10px 4px}
 .lr{grid-template-columns:40px 24px 30px 30px 1fr 30px;gap:6px}
}
`;

class CompactWeatherCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._fc = {};
    this._unsubs = [];
    this._subKey = '';
    this.shadowRoot.addEventListener('click', (e) => this._onClick(e));
  }

  static getStubConfig(_hass, entities) {
    return { entity: (entities || []).find((e) => e.startsWith('weather.')) || '' };
  }

  static getConfigForm() {
    const sel = (name, options) => ({ name, selector: { select: { mode: 'dropdown', options: options.map((o) => ({ value: o, label: o[0].toUpperCase() + o.slice(1) })) } } });
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { domain: 'weather' } } },
        { name: 'name', selector: { text: {} } },
        { name: 'temperature', selector: { entity: { domain: 'sensor', device_class: 'temperature' } } },
        { name: 'feels_like', selector: { entity: { domain: 'sensor', device_class: 'temperature' } } },
        { name: 'precipitation', selector: { entity: { domain: 'sensor' } } },
        sel('forecast', ['both', 'daily', 'hourly', 'none']),
        sel('default_forecast', ['daily', 'hourly']),
        sel('forecast_layout', ['strip', 'list']),
        { name: 'forecast_days', selector: { number: { min: 1, max: 10, mode: 'box' } } },
        { name: 'forecast_hours', selector: { number: { min: 1, max: 12, mode: 'box' } } },
        { name: 'show_name', selector: { boolean: {} } },
        { name: 'show_humidity', selector: { boolean: {} } },
        { name: 'show_wind', selector: { boolean: {} } },
        sel('pill_style', ['bright', 'soft']),
      ],
      computeLabel: (s) => s.name.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()),
    };
  }

  setConfig(config) {
    if (!config || !config.entity) throw new Error('Specify a weather "entity".');
    this._config = {
      pill_style: 'bright', forecast: 'both', default_forecast: 'daily', forecast_layout: 'strip',
      forecast_days: 6, forecast_hours: 6, show_name: true, show_humidity: true, show_wind: true, ...config,
    };
    this._tab = this._config.forecast === 'hourly' ? 'hourly' : this._config.forecast === 'daily' ? 'daily' : this._config.default_forecast;
    this._resubscribe();
    this._render();
  }

  getCardSize() { return 4; }

  connectedCallback() { if (this._config && this._hass) this._resubscribe(); }

  disconnectedCallback() { this._unsubscribe(); }

  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    if (!this._config) return;
    if (!this._unsubs.length && this.isConnected) this._resubscribe();
    const ids = [this._config.entity, this._config.temperature, this._config.feels_like, this._config.precipitation].filter(Boolean);
    if (!old || ids.some((id) => old.states[id] !== hass.states[id])) this._render();
  }

  _types() {
    const st = this._hass?.states[this._config.entity];
    const f = Number(st?.attributes?.supported_features || 0);
    const want = this._config.forecast;
    const has = { daily: !!(f & 1), hourly: !!(f & 2) };
    return ['daily', 'hourly'].filter((t) => has[t] && (want === 'both' || want === t));
  }

  _unsubscribe() {
    this._unsubs.forEach((p) => Promise.resolve(p).then((u) => typeof u === 'function' && u()).catch(() => {}));
    this._unsubs = [];
    this._subKey = '';
  }

  _resubscribe() {
    const h = this._hass;
    if (!h || !this._config || !h.connection) return;
    const key = this._config.entity + '|' + this._config.forecast;
    if (key === this._subKey && this._unsubs.length) return;
    this._unsubscribe();
    this._subKey = key;
    this._types().forEach((type) => {
      const p = h.connection.subscribeMessage((ev) => { this._fc[type] = ev.forecast || []; this._render(); },
        { type: 'weather/subscribe_forecast', forecast_type: type, entity_id: this._config.entity });
      this._unsubs.push(p);
      Promise.resolve(p).catch(() => {
        h.callWS({ type: 'call_service', domain: 'weather', service: 'get_forecasts', service_data: { type }, target: { entity_id: this._config.entity }, return_response: true })
          .then((r) => { this._fc[type] = r?.response?.[this._config.entity]?.forecast || []; this._render(); }).catch(() => {});
      });
    });
  }

  _onClick(e) {
    const t = e.target.closest('[data-more],[data-tab]');
    if (!t) return;
    if (t.dataset.tab) { this._tab = t.dataset.tab; this._render(); return; }
    this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: t.dataset.more }, bubbles: true, composed: true }));
  }

  _label(dt, idx, type) {
    const d = new Date(dt);
    const lang = this._hass?.locale?.language || undefined;
    if (type === 'hourly') {
      if (idx === 0 && Math.abs(d - Date.now()) < 45 * 60 * 1000) return 'Now';
      return d.toLocaleTimeString(lang, { hour: 'numeric' });
    }
    return d.toDateString() === new Date().toDateString() ? 'Today' : d.toLocaleDateString(lang, { weekday: 'short' });
  }

  _forecast(types) {
    const c = this._config;
    if (!types.length) return '';
    if (!types.includes(this._tab)) this._tab = types[0];
    const tab = this._tab;
    const tabs = types.length > 1
      ? `<div class="tabs">${types.map((t) => `<button class="tab ${t === tab ? 'act' : ''}" data-tab="${t}">${t === 'daily' ? 'Daily' : 'Hourly'}</button>`).join('')}</div>` : '';
    const startOfToday = new Date().setHours(0, 0, 0, 0);
    const items = (this._fc[tab] || []).filter((f) => new Date(f.datetime) >= (tab === 'hourly' ? Date.now() - 45 * 60 * 1000 : startOfToday));
    const head = `<div class="fh"><small>${tab === 'hourly' && types.length === 1 ? 'Hourly forecast' : tab === 'daily' && types.length === 1 ? 'Daily forecast' : 'Forecast'}</small>${tabs}</div>`;
    if (!items.length) return `${head}<div class="empty">No forecast available</div>`;
    const n = tab === 'daily' ? c.forecast_days : c.forecast_hours;
    const rows = items.slice(0, n);
    const pop = (f) => (num(f.precipitation_probability) ? `${Math.round(f.precipitation_probability)}%` : '');
    if (tab === 'daily' && c.forecast_layout === 'list') {
      const lows = rows.map((f) => num(f.templow) ?? num(f.temperature));
      const highs = rows.map((f) => num(f.temperature));
      const lo = Math.min(...lows);
      const hi = Math.max(...highs);
      const span = Math.max(1, hi - lo);
      return `${head}<div class="list">${rows.map((f, i) => `<div class="lr"><span class="d">${esc(this._label(f.datetime, i, tab))}</span>${icon(f.condition)}<span class="p">${pop(f)}</span><span class="l">${lows[i] === null ? '' : Math.round(lows[i]) + '°'}</span><div class="bar"><i style="left:${((lows[i] - lo) / span) * 100}%;right:${100 - ((highs[i] - lo) / span) * 100}%"></i></div><span class="h">${highs[i] === null ? '—' : Math.round(highs[i]) + '°'}</span></div>`).join('')}</div>`;
    }
    return `${head}<div class="strip">${rows.map((f, i) => {
      const t = num(f.temperature);
      const l = num(f.templow);
      return `<div class="fc"><div class="d">${esc(this._label(f.datetime, i, tab))}</div>${icon(f.condition)}<div class="h">${t === null ? '—' : Math.round(t) + '°'}</div><div class="l">${l === null ? '' : Math.round(l) + '°'}</div><div class="p">${pop(f)}</div></div>`;
    }).join('')}</div>`;
  }

  _render() {
    const c = this._config;
    if (!c || !this._hass) return;
    const w = this._hass.states[c.entity];
    if (!w) { this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card><div class="empty">${esc(c.entity)} not found</div></ha-card>`; return; }
    const a = w.attributes || {};
    const [label, , color] = cond(w.state);
    const s = (id) => (id ? this._hass.states[id] : undefined);
    const tSensor = s(c.temperature);
    const temp = num(tSensor?.state) ?? num(a.temperature);
    const fl = num(s(c.feels_like)?.state) ?? num(a.apparent_temperature);
    const pr = s(c.precipitation);
    const prVal = pr && num(pr.state) !== null ? `${num(pr.state)} ${pr.attributes.unit_of_measurement || ''}`.trim() : null;
    const stats = [];
    if (fl !== null) stats.push(['Feels like', `${fl.toFixed(1)}°`, c.feels_like && s(c.feels_like) ? c.feels_like : c.entity]);
    if (prVal) stats.push(['Precipitation', prVal, c.precipitation]);
    if (c.show_humidity && num(a.humidity) !== null) stats.push(['Humidity', `${Math.round(a.humidity)}%`, c.entity]);
    if (c.show_wind && num(a.wind_speed) !== null) stats.push(['Wind', `${Math.round(a.wind_speed)} ${a.wind_speed_unit || ''}`.trim(), c.entity]);
    const name = c.name === undefined ? a.friendly_name || '' : c.name;
    const noName = c.show_name === false || !String(name).trim();
    const tempEntity = tSensor ? c.temperature : c.entity;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card class="${c.pill_style === 'soft' ? '' : 'bright'}" style="--c:${color}">${DEFS}
      <div class="main ${noName ? 'noname' : ''}" data-more="${esc(c.entity)}"><div class="bd">${icon(w.state)}</div>
        ${noName ? '' : `<div class="name">${esc(name)}</div>`}<div class="pill">${esc(label)}</div>
        <div class="tmp" data-more="${esc(tempEntity)}">${temp === null ? '—' : temp.toFixed(1) + '°'}</div></div>
      ${stats.length ? `<div class="stats" data-n="${stats.length}">${stats.map(([l, v, id]) => `<div class="st" data-more="${esc(id)}"><small>${l}</small><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
      ${c.forecast === 'none' ? '' : this._forecast(this._types())}
    </ha-card>`;
  }
}

if (!customElements.get('compact-weather-card')) customElements.define('compact-weather-card', CompactWeatherCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'compact-weather-card',
  name: 'Compact Weather Card',
  description: 'Weather with custom temperature, feels-like and precipitation sensors and a daily/hourly forecast.',
  preview: true,
});

console.info(`%c COMPACT-WEATHER-CARD %c ${CARD_VERSION}`, 'color:white;background:blue;font-weight:700', 'color:blue;background:white;font-weight:700');
