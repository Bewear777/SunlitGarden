/* 晴日小筑 · 四季配乐. The key is season 0..3 followed by weather 0..5. */
(() => {
  'use strict';
  const titles = {
    '00': '湖畔来信',
    '01': '桃色归途',
    '02': '月亮与新芽',
    '03': '檐下春雨',
    '04': '落在花苞上',
    '05': '风筝挂在云上',
    '10': '风吹汽水瓶',
    '11': '橘子海风',
    '12': '萤火晚风',
    '13': '骤雨小憩',
    '14': '六月刨冰',
    '15': '树荫下的午睡',
    '20': '麦田面包店',
    '21': '炊烟慢慢',
    '22': '桂影入窗',
    '23': '旧伞与枫叶',
    '24': '初雪染枫',
    '25': '山谷薄雾',
    '30': '雪后初晴',
    '31': '壁炉旁的信',
    '32': '极光被窝',
    '33': '窗上的水痕',
    '34': '雪落无声',
    '35': '等一束光'
  };
  const seasons = ['春季', '夏季', '秋季', '冬季'];
  const weathers = ['晴天', '黄昏', '夜晚', '雨天', '雪天', '阴天'];
  const key = 'sunlit-garden-music-v1';
  const $ = id => document.getElementById(id);
  const toggle = $('music-toggle'), action = $('song-action'), volume = $('song-volume');
  const toast = $('song-toast'), title = $('song-title'), status = $('song-state');
  if (!toggle || !action || !volume) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  let prefs = { enabled: true, volume: 48 };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (typeof saved?.enabled === 'boolean' && Number.isFinite(saved.volume)) {
      prefs = {enabled: saved.enabled, volume: Math.max(0, Math.min(100, saved.volume))};
    }
  } catch { /* Private browsing can block storage. */ }
  const store = () => { try { localStorage.setItem(key, JSON.stringify(prefs)); } catch {} };
  const enabled = () => prefs.enabled && prefs.volume > 0;
  let ctx, bus, selected, current, previous, request, pending, sleep, hideToast;
  let unlocked = false, fault = false, loading = false;
  const foreground = () => !document.hidden && window.offlineActiveMode !== 'street';
  const running = () => unlocked && enabled() && foreground();
  function draw() {
    if (!selected) return;
    const mode = !Audio ? 'unsupported' : fault ? 'error' : !enabled() ? 'muted'
      : !unlocked ? 'ready' : loading ? 'loading' : 'active';
    const labels = {unsupported:'设备不支持配乐',error:'加载失败',muted:'已静音',
                    ready:'首次操作后播放',loading:'正在加载',active:'播放中'};
    const active = mode === 'active' || mode === 'loading';
    const command = !Audio ? '不可用' : fault ? '重试' : active ? '静音' : '开启配乐';
    const mood = seasons[selected[0]] + ' · ' + weathers[selected[1]];
    title.textContent = titles[selected];
    status.textContent = mood + ' · ' + labels[mode];
    action.textContent = command;
    toggle.dataset.status = mode;
    toggle.title = command + ' · ' + mood + '《' + titles[selected] + '》';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.setAttribute('aria-pressed', String(active));
    action.disabled = toggle.disabled = volume.disabled = !Audio;
    volume.value = prefs.volume;
    $('song-level').textContent = prefs.volume + '%';
  }
  function flash(text) {
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(hideToast);
    hideToast = setTimeout(() => { toast.hidden = true; }, 2800);
  }
  function cancelLoad() {
    clearTimeout(pending);
    request?.abort();
    request = null;
    loading = false;
  }
  function fail() {
    cancelLoad();
    fault = true;
    if (current) { fadeOut(current, 0.3); current = null; }
    draw();
    flash('配乐未加载，点音符重试');
  }
  function fadeOut(voice, duration) {
    const now = ctx.currentTime;
    const level = voice.gain.gain;
    // A rapid second change can interrupt a scheduled fade-in.
    const from = Math.min(1, Math.max(0, (now - voice.start) / voice.duration));
    level.cancelScheduledValues(now);
    level.setValueAtTime(from, now);
    level.linearRampToValueAtTime(0, now + duration);
    voice.source.stop(now + duration + 0.01);
  }
  function play(id, buffer) {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    gain.connect(bus);
    const start = ctx.currentTime, duration = current ? 1.6 : 0.45;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(1, start + duration);
    const voice = {id, source, gain, start, duration};
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (previous === voice) previous = null;
    };
    source.start(start);
    if (previous) {
      // Retire the older tail promptly and smoothly on fast cycling.
      const previousLevel = previous.gain.gain;
      const residual = previousLevel.value;
      previousLevel.cancelScheduledValues(start);
      previousLevel.setValueAtTime(residual, start);
      previousLevel.linearRampToValueAtTime(0, start + 0.1);
      previous.source.stop(start + 0.12);
    }
    previous = current;
    if (previous) fadeOut(previous, duration);
    current = voice;
    flash('♫ ' + titles[id]);
  }
  async function bytes(id, signal) {
    // The standalone HTML has its MP3s embedded. Pages loads one MP3 on demand.
    if (window.GARDEN_AUDIO) {
      const raw = atob(window.GARDEN_AUDIO[id]), out = new Uint8Array(raw.length);
      for (let i=0; i<raw.length; i++) out[i]=raw.charCodeAt(i);
      return out.buffer;
    }
    const response = await fetch('music/' + id + '.mp3', {signal});
    if (!response.ok) throw Error('HTTP ' + response.status);
    return response.arrayBuffer();
  }
  async function load(id) {
    const next = new AbortController();
    request = next;
    const timeout = setTimeout(() => { if (request === next) fail(); }, 18000);
    try {
      const data = await bytes(id, next.signal);
      if (request !== next) return;
      const buffer = await ctx.decodeAudioData(data);
      // decodeAudioData is not abortable. An obsolete decode must never win.
      if (request !== next || id !== selected || !running()) return;
      play(id, buffer);
      request = null;
      loading = false;
      draw();
    } catch {
      if (request === next) fail();
    } finally { clearTimeout(timeout); }
  }
  function reconcile() {
    cancelLoad();
    clearTimeout(sleep);
    if (ctx && bus) {
      const value = running() ? (prefs.volume / 100) : 0;
      bus.gain.setTargetAtTime(value, ctx.currentTime, 0.035);
      if (!running()) {
        // Preserve the playhead, but do not keep audio processing in the background.
        const pause = () => { if (!running()) ctx.suspend().catch(() => {}); };
        if (!foreground()) pause();
        else sleep = setTimeout(pause, 170);
      } else if (selected && current?.id !== selected) {
        loading = true;
        pending = setTimeout(() => load(selected), 140);
      }
    }
    draw();
  }
  function start() {
    if (!Audio || !enabled() || !foreground()) { draw(); return; }
    fault = false;
    try {
      if (!ctx) {
        ctx = new Audio();
        bus = ctx.createGain();
        bus.gain.value = 0;
        bus.connect(ctx.destination);
      }
      // resume() must be requested inside a user gesture, before any async fetch.
      if (ctx.state !== 'running') ctx.resume().catch(() => {
        if (running() && ctx.state !== 'running') { unlocked = false; reconcile(); }
      });
      unlocked = true;
      reconcile();
    } catch { fail(); }
  }
  function toggleSound() {
    if (fault || !enabled() || !unlocked) {
      prefs.enabled = true;
      if (!prefs.volume) prefs.volume = 48;
      start();
    } else {
      prefs.enabled = false;
      reconcile();
      flash('配乐已静音');
    }
    store();
  }
  toggle.addEventListener('click', toggleSound);
  action.addEventListener('click', toggleSound);
  volume.addEventListener('input', () => {
    const wasPlaying = running();
    prefs.volume = Number(volume.value);
    prefs.enabled = prefs.volume > 0;
    store();
    if (wasPlaying && enabled() && !fault && ctx?.state === 'running') {
      bus.gain.setTargetAtTime(prefs.volume / 100, ctx.currentTime, 0.035);
      draw();
    } else if (enabled()) start();
    else reconcile();
  });
  function gesture(e) {
    if (!Audio || !enabled() || fault || (unlocked && ctx?.state === 'running')) return;
    if (e.target.closest?.('#music-toggle, .music-deck')) return;
    if (e.type === 'keydown' && (e.repeat || e.metaKey || e.ctrlKey || e.altKey)) return;
    start();
  }
  for (const event of ['pointerup', 'click', 'keydown'])
    document.addEventListener(event, gesture, {capture:true, passive:true});
  function visibility() {
    if (foreground() && unlocked && enabled() && !fault) start();
    else reconcile();
  }
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('garden-mode', visibility);
  window.addEventListener('pagehide', () => {
    cancelLoad();
    if (ctx) ctx.suspend().catch(() => {});
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && unlocked && enabled() && !fault) start();
  });
  window.GardenMusic = {sync(season, weather) {
    const id = String(season) + String(weather);
    if (!Object.prototype.hasOwnProperty.call(titles, id) || id === selected) return;
    selected = id;
    fault = false;
    reconcile();
  }};
})();
