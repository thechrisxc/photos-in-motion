'use strict';
(() => {
const $ = id => document.getElementById(id);
const MAX_PHOTOS = 30;
const NEST_SCALE = 0.22; // Unified with stack() so transitions never pop between stages
const STEPS = [[.63,.385],[.31,.62],[.60,.59],[.43,.41],[.62,.54],[.39,.64],[.55,.37],[.35,.41]];
const LANG_KEY = 'pim-language';
const THEME_KEY = 'thechrisxc-theme';
const isTouch = matchMedia('(pointer: coarse), (max-width: 760px)');

const words = {
  en: {
    pageTitle: 'Photos in Motion · THECHRISXC',
    metaDesc: 'Turn your photos into a stop-motion zoom-out recap video. Free, private, no sign-up — made right on your device.',
    edition: 'THECHRISXC · Trend Studio', byChris: 'Made by Chris',
    tag: 'STOP-MOTION RECAP', title: 'Photos in Motion',
    intro: 'Add your photos, put them in order, then download your own stop-motion recap.',
    add: 'Add photos', addMore: 'Add more photos',
    uploadHint: 'Drop photos here or choose from your camera roll · up to 30',
    useDemo: 'Try the sample', reverse: 'Reverse', shuffle: 'Shuffle', clear: 'Clear',
    sortHint: 'Try 10–15 photos. Drag to reorder, or tap a photo to move it.',
    demoLabel: 'Showing sample frames. Add your own photos to replace them.',
    jump: 'Jump to preview ↓',
    earlier: '← Earlier', later: 'Later →', remove: 'Remove',
    selectedN: n => `Photo #${n}`,
    settings: 'Size, quality & pacing',
    format: 'Size', fmt43: '4:3 · Classic', fmt916: '9:16 · Reels / TikTok', fmt45: '4:5 · Portrait', fmt11: '1:1 · Square', fmt169: '16:9 · Landscape',
    quality: 'Quality', q720: '720p · Faster',
    pace: 'Pace', slow: 'Relaxed', regular: 'Regular', fast: 'Fast',
    motion: 'Motion', motionStep: 'Stop-motion', motionSmooth: 'Smooth',
    captions: 'Text on video', left: 'Left caption', right: 'Right caption',
    fontStyle: 'Font', fontSans: 'Sans (Lato)', fontSerif: 'Serif (Editorial)',
    frameBorder: 'Photo edge', edgeNone: 'Clean', edgeWhite: 'Thin white border',
    captionHint: 'Leave both fields blank to hide text on the video.',
    preview: 'Live preview', play: 'Play preview', pause: 'Pause preview',
    make: 'Create video', cancel: 'Cancel',
    download: 'Download video', share: 'Share / Save to Photos',
    exportNote: 'Silent MP4 when supported, otherwise WebM · Processed on your device.',
    creatorTitle: 'Chris C',
    creatorAbout: 'More tutorials, free travel guides, and photography tips.',
    creatorSite: 'Visit my website',
    privacy: 'Your selected photos stay on this device. Nothing is uploaded.',
    countSample: n => `${n} sample ${n === 1 ? 'frame' : 'frames'}`,
    countPhotos: n => `${n} ${n === 1 ? 'photo' : 'photos'}`,
    empty: 'Add photos to begin',
    encoding: 'Creating video… keep this tab open.',
    cancelled: 'Export cancelled.',
    done: (fmt, sz) => `Ready · ${fmt} (${sz}).`,
    doneWebm: sz => `Ready · WebM (${sz}). For MP4 to post on Instagram, try Safari or newer Chrome.`,
    loadingN: (a, b) => `Opening photos (${a} / ${b})…`,
    limit: 'Up to 30 photos per video. Extra photos were skipped.',
    seek: 'Preview position', exportProgress: 'Export progress', finishedVideo: 'Finished video',
    theme: 'Toggle light or dark mode',
    unsupported: 'Video export is not supported in this browser. Try Safari or Chrome.',
    bad: 'Some photos could not be opened. Try JPG, PNG or WebP.',
    fail: 'Could not create the video. Try 720p or another browser.',
    leftDefault: 'my life', rightDefault: 'in pictures',
    clearTitle: 'Clear all photos?', clearConfirm: 'This removes all selected photos from the editor.',
    keep: 'Keep photos', clearYes: 'Clear photos',
    shareFail: 'Could not open sharing. You can still download the video.'
  },
  zh: {
    pageTitle: '照片變影片 · THECHRISXC',
    metaDesc: '把自己的照片做成定格縮放回顧影片。免費、免註冊，所有照片只在你的裝置上處理。',
    edition: 'THECHRISXC · 短影音工具箱', byChris: '關於 Chris',
    tag: '定格回顧影片', title: '照片變影片',
    intro: '選照片、排好順序，就能做成一支定格縮放影片並下載。',
    add: '加入照片', addMore: '繼續加入照片',
    uploadHint: '拖曳照片到這裡，或直接從手機相簿選擇 · 最多 30 張',
    useDemo: '試看範例', reverse: '反轉順序', shuffle: '隨機排序', clear: '清空',
    sortHint: '建議選 10–15 張。拖曳排序，或點選照片後移動。',
    demoLabel: '目前顯示示範色卡，加入自己的照片就會自動取代。',
    jump: '直接看預覽 ↓',
    earlier: '← 往前', later: '往後 →', remove: '移除',
    selectedN: n => `第 ${n} 張`,
    settings: '尺寸、畫質與速度',
    format: '尺寸', fmt43: '4:3 · 經典', fmt916: '9:16 · Reels／TikTok', fmt45: '4:5 · 直式貼文', fmt11: '1:1 · 正方形', fmt169: '16:9 · 橫式',
    quality: '畫質', q720: '720p · 較快',
    pace: '速度', slow: '慢', regular: '標準', fast: '快',
    motion: '動態風格', motionStep: '定格感', motionSmooth: '滑順',
    captions: '影片文字', left: '左側文字', right: '右側文字',
    fontStyle: '字體', fontSans: '無襯線（Lato）', fontSerif: '襯線（雜誌感）',
    frameBorder: '照片邊框', edgeNone: '無邊框', edgeWhite: '細白邊',
    captionHint: '兩欄都留空就不會在影片上顯示文字。',
    preview: '即時預覽', play: '播放預覽', pause: '暫停預覽',
    make: '製作影片', cancel: '取消製作',
    download: '下載影片', share: '分享／存到照片',
    exportNote: '支援時輸出無聲 MP4，否則為 WebM · 全程在裝置本機處理。',
    creatorTitle: 'Chris C',
    creatorAbout: '我的其他教學、免費旅遊指南和拍照技巧都在這裡。',
    creatorSite: '逛逛我的網站',
    privacy: '你選的照片只留在這台裝置，不會上傳。',
    countSample: n => `${n} 張示範卡`,
    countPhotos: n => `${n} 張照片`,
    empty: '加入照片就能開始',
    encoding: '正在製作影片…請保持此頁開啟。',
    cancelled: '已取消製作。',
    done: (fmt, sz) => `影片完成 · ${fmt}（${sz}）。`,
    doneWebm: sz => `影片完成 · WebM（${sz}）。若要直接上傳 IG 的 MP4，請用 Safari 或新版 Chrome。`,
    loadingN: (a, b) => `正在讀取照片（${a} / ${b}）…`,
    limit: '每支影片最多 30 張，超出的照片已略過。',
    seek: '預覽進度', exportProgress: '輸出進度', finishedVideo: '完成的影片',
    theme: '切換淺色或深色模式',
    unsupported: '這個瀏覽器無法輸出影片，請改用 Safari 或 Chrome 開啟。',
    bad: '部分照片無法開啟，請試試 JPG、PNG 或 WebP。',
    fail: '影片未能輸出，請改選 720p 或換個瀏覽器再試。',
    leftDefault: '我的日常', rightDefault: '照片日記',
    clearTitle: '要清空所有照片嗎？', clearConfirm: '這會移除目前編輯器裡已選的所有照片。',
    keep: '保留照片', clearYes: '清空照片',
    shareFail: '無法開啟分享，還是可以直接下載影片。'
  }
};

function detectLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en') return 'en';
  if (q === 'zh' || q === 'zh-Hant' || q === 'zh-TW') return 'zh';
  try {
    const s = localStorage.getItem(LANG_KEY);
    if (s === 'en') return 'en';
    if (s === 'zh-Hant' || s === 'zh') return 'zh';
  } catch {}
  const list = navigator.languages?.length ? navigator.languages : [navigator.language || ''];
  return list.some(l => /^zh\b/i.test(l) && !/hans|cn|sg/i.test(l)) ? 'zh' : 'en';
}

let lang = detectLang();
let photos = [], adding = false, sel = -1, dragged = -1, activeIdx = -1;
let playing = false, progress = 0, stamp = 0, frame = 0, restartPreview = false;
let exporting = false, exportCancelled = false, result = null, pendingToken = 0;
let statusState = { key: '', args: [], tone: '' };
let wakeLock = null;

const canvas = $('canvas');
const context = canvas.getContext('2d', { alpha: false });
const metaDesc = document.querySelector('meta[name="description"]');
const w = k => words[lang][k];
const dur = () => photos.length ? Math.max(1.4, photos.length * Number($('pace').value) + 0.48) : 0;
const fmtTime = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const fmtBytes = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';

function setStatus(key = '', tone = '', ...args) {
  statusState = { key, args, tone };
  const el = $('status');
  if (!key) { el.textContent = ''; el.removeAttribute('data-tone'); return; }
  const v = w(key);
  el.textContent = typeof v === 'function' ? v(...args) : v;
  if (tone) el.dataset.tone = tone; else el.removeAttribute('data-tone');
}

function size(res) {
  const [x, y] = $('format').value.split(':').map(Number);
  const even = n => Math.round(n / 2) * 2;
  return x >= y ? [even(res * x / y), res] : [res, even(res * y / x)];
}

function resizePreview() {
  const [x, y] = size(640);
  if (canvas.width !== x || canvas.height !== y) { canvas.width = x; canvas.height = y; }
  $('spec').textContent = `${$('format').value} · ${$('quality').value}p`;
}

function cover(ctx, im, x, y, wid, hei) {
  const sc = Math.max(wid / im.width, hei / im.height);
  const iw = im.width * sc, ih = im.height * sc;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, wid, hei); ctx.clip();
  ctx.drawImage(im, x + (wid - iw) / 2, y + (hei - ih) / 2, iw, ih);
  ctx.restore();
}

function render(target, ctx, t) {
  const W = target.width, H = target.height, S = Math.min(W, H);
  ctx.fillStyle = '#1b1814';
  ctx.fillRect(0, 0, W, H);

  if (!photos.length) {
    ctx.fillStyle = '#efd5a0';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `400 ${Math.round(S * 0.052)}px "Libre Baskerville", "Noto Serif TC", Georgia, serif`;
    ctx.fillText(w('empty'), W / 2, H / 2, W * 0.85);
    return;
  }

  const pace = Number($('pace').value);
  const smooth = $('motion').value === 'smooth';
  const withBorder = $('frameBorder').value === 'white';
  const last = photos.length - 1;
  const stage = Math.min(Math.max(0, last - 1), Math.floor(t / pace));
  const next = Math.min(last, stage + 1);

  const drawFramed = (i, x, y, ww, hh, isNested) => {
    cover(ctx, photos[i].img, x, y, ww, hh);
    if (withBorder && isNested && ww > 10 && hh > 10) {
      const bw = Math.max(1, Math.min(ww, hh) * 0.018);
      ctx.strokeStyle = 'rgba(255,253,248,0.92)';
      ctx.lineWidth = bw;
      ctx.strokeRect(x + bw / 2, y + bw / 2, ww - bw, hh - bw);
    }
  };

  const stack = (index, x, y, ww, hh, depth = 0, isNested = false) => {
    drawFramed(index, x, y, ww, hh, isNested);
    if (index > 0 && depth < 8 && ww > 3 && hh > 3) {
      const [px, py] = STEPS[(index - 1) % STEPS.length];
      stack(index - 1, x + (px - NEST_SCALE / 2) * ww, y + (py - NEST_SCALE / 2) * hh, ww * NEST_SCALE, hh * NEST_SCALE, depth + 1, true);
    }
  };

  if (!last) {
    drawFramed(0, 0, 0, W, H, false);
  } else {
    drawFramed(next, 0, 0, W, H, false);
    const [x, y] = STEPS[stage % STEPS.length];
    const raw = Math.min(1, Math.max(0, t - stage * pace) / pace);
    const step = smooth ? raw : Math.min(1, Math.floor(raw * 15) / 14);
    const f = 1 - Math.pow(1 - step, 2.05);
    const sc = 1 - (1 - NEST_SCALE) * f;
    const ix = (0.5 + (x - 0.5) * f - sc / 2) * W;
    const iy = (0.5 + (y - 0.5) * f - sc / 2) * H;
    stack(stage, ix, iy, W * sc, H * sc, 0, f > 0.01);
  }

  const leftTxt = $('left').value.trim();
  const rightTxt = $('right').value.trim();
  if (leftTxt || rightTxt) {
    const isSerif = $('fontStyle').value === 'serif';
    const fs = Math.round(S * (isSerif ? 0.05 : 0.054));
    ctx.font = isSerif
      ? `400 ${fs}px "Libre Baskerville", "Noto Serif TC", "Songti TC", Georgia, serif`
      : `400 ${fs}px Lato, "Noto Sans TC", "PingFang TC", system-ui, sans-serif`;
    ctx.fillStyle = '#fffdf8';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.58)';
    ctx.shadowBlur = S * 0.018;
    ctx.shadowOffsetY = Math.max(1, S * 0.002);
    if (leftTxt) { ctx.textAlign = 'left'; ctx.fillText(leftTxt, W * 0.075, H * 0.5, W * 0.395); }
    if (rightTxt) { ctx.textAlign = 'right'; ctx.fillText(rightTxt, W * 0.925, H * 0.5, W * 0.395); }
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  }
}

function updatePlayingHighlight(t) {
  const nextIdx = (playing && photos.length)
    ? Math.min(photos.length - 1, Math.floor(t / Number($('pace').value)))
    : -1;
  if (nextIdx === activeIdx) return;
  const items = $('photos').children;
  if (activeIdx >= 0 && items[activeIdx]) items[activeIdx].firstElementChild.classList.remove('is-playing');
  if (nextIdx >= 0 && items[nextIdx]) items[nextIdx].firstElementChild.classList.add('is-playing');
  activeIdx = nextIdx;
}

function draw() {
  const total = dur(), cur = progress * total;
  render(canvas, context, cur);
  $('seek').value = progress;
  const label = `${fmtTime(cur)} / ${fmtTime(total)}`;
  $('seek').setAttribute('aria-valuetext', label);
  $('time').textContent = label;
  updatePlayingHighlight(cur);
}

function syncSelection() {
  const items = $('photos').children;
  for (let i = 0; i < items.length; i++) {
    items[i].firstElementChild.setAttribute('aria-pressed', String(i === sel));
  }
  controls();
}

function renderList() {
  const list = $('photos');
  list.replaceChildren();
  activeIdx = -1;
  photos.forEach((p, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    const im = document.createElement('img');
    const n = document.createElement('span');
    b.type = 'button';
    b.draggable = !exporting;
    b.setAttribute('aria-label', `${i + 1}. ${p.name}`);
    b.setAttribute('aria-pressed', String(i === sel));
    im.src = p.thumbUrl; im.alt = ''; im.decoding = 'async';
    n.className = 'number'; n.textContent = i + 1;
    b.append(im, n);

    b.onclick = () => {
      if (exporting) return;
      stop();
      sel = sel === i ? -1 : i;
      restartPreview = true;
      progress = Math.min(0.99, (i * Number($('pace').value)) / Math.max(dur(), 1));
      syncSelection(); draw();
    };
    b.onkeydown = e => {
      if (exporting) return;
      const delta = (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : 0;
      if (delta) { e.preventDefault(); move(i, i + delta, true); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); sel = i; remove(); }
    };
    b.ondragstart = e => {
      if (exporting) return;
      dragged = i; b.classList.add('is-dragging');
      e.dataTransfer.setData('text/plain', String(i));
      e.dataTransfer.effectAllowed = 'move';
    };
    b.ondragend = () => {
      dragged = -1; b.classList.remove('is-dragging');
      list.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    };
    b.ondragover = e => { if (dragged >= 0 && dragged !== i) { e.preventDefault(); b.classList.add('drag-over'); } };
    b.ondragleave = () => b.classList.remove('drag-over');
    b.ondrop = e => {
      b.classList.remove('drag-over');
      if (dragged >= 0 && dragged !== i) { e.preventDefault(); const from = dragged; dragged = -1; move(from, i, true); }
    };
    li.append(b); list.append(li);
  });
}

function refresh(rebuildList = true) {
  if (rebuildList) renderList();
  resizePreview();
  controls();
  draw();
}

function controls() {
  const have = photos.length > 0;
  const usingDemo = have && photos.every(p => p.demo);
  const busy = adding || exporting;

  $('play').disabled = busy;
  $('play').hidden = exporting;
  $('play').textContent = w(playing ? 'pause' : 'play');
  $('make').disabled = !have || busy;
  $('make').hidden = exporting;
  $('cancel').hidden = !exporting;
  $('make').parentElement.classList.toggle('is-exporting', exporting);
  $('seek').disabled = !have || exporting;

  $('addLabel').textContent = w(have && !usingDemo ? 'addMore' : 'add');
  $('rollCount').textContent = usingDemo ? w('countSample')(photos.length) : `${photos.length} / ${MAX_PHOTOS}`;
  $('demo').disabled = busy; $('demo').hidden = have;
  $('reverse').disabled = busy; $('reverse').hidden = photos.length < 2;
  $('shuffle').disabled = busy; $('shuffle').hidden = photos.length < 2;
  $('clear').disabled = busy; $('clear').hidden = !have;
  $('sortHint').textContent = w(usingDemo ? 'demoLabel' : 'sortHint');

  for (const k of ['files','format','quality','pace','motion','left','right','fontStyle','frameBorder','language']) {
    $(k).disabled = exporting || (k === 'files' && (adding || (!usingDemo && photos.length >= MAX_PHOTOS)));
  }

  $('order').hidden = sel < 0 || !have;
  if (sel >= 0 && have) $('orderLabel').textContent = w('selectedN')(sel + 1);
  $('earlier').disabled = exporting || sel <= 0;
  $('later').disabled = exporting || sel >= photos.length - 1;
  $('remove').disabled = exporting || sel < 0;

  $('count').textContent = usingDemo ? w('countSample')(photos.length) : w('countPhotos')(photos.length);
}

function invalidate() {
  if (!result) return;
  $('finishedVideo').pause();
  $('finishedVideo').removeAttribute('src');
  $('finishedVideo').load();
  URL.revokeObjectURL(result.url);
  result = null;
  $('finished').hidden = true;
  $('share').hidden = true;
  setStatus('');
}

function revokePhoto(p) {
  if (!p.demo && p.thumbUrl?.startsWith('blob:')) URL.revokeObjectURL(p.thumbUrl);
}

function move(from, to, focus = false) {
  if (exporting || from < 0 || to < 0 || to >= photos.length || from === to) return;
  stop(); invalidate();
  photos.splice(to, 0, photos.splice(from, 1)[0]);
  restartPreview = true; sel = to;
  progress = Math.min(0.99, (to * Number($('pace').value)) / dur());
  refresh(true);
  if (focus) $('photos').children[to]?.firstElementChild.focus({ preventScroll: true });
}

function remove() {
  if (sel < 0 || exporting) return;
  stop(); invalidate();
  const [p] = photos.splice(sel, 1);
  revokePhoto(p);
  sel = photos.length ? Math.min(sel, photos.length - 1) : -1;
  progress = 0; restartPreview = true;
  refresh(true);
}

function doClear() {
  stop(); invalidate();
  photos.forEach(revokePhoto);
  photos = []; sel = -1; progress = 0;
  setStatus(''); refresh(true);
}

async function togglePlay() {
  if (exporting || adding) return;
  if (playing) { stop(); return; }
  if (!photos.length) { await sample(); if (!photos.length) return; }
  if (restartPreview || progress >= 0.999) progress = 0;
  restartPreview = false;
  stamp = performance.now() - progress * dur() * 1000;
  playing = true; controls(); draw();
  frame = requestAnimationFrame(tick);
}
function tick(now) {
  if (!playing) return;
  progress = Math.max(0, Math.min(1, (now - stamp) / (dur() * 1000)));
  draw();
  if (progress >= 1) { stop(); return; }
  frame = requestAnimationFrame(tick);
}
function stop() {
  if (!playing && !frame) return;
  playing = false; cancelAnimationFrame(frame); frame = 0;
  updatePlayingHighlight(0);
  controls();
}

function loadImg(url) {
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  return img.decode().then(() => img);
}

function toThumbBlob(source) {
  const c = document.createElement('canvas');
  c.width = 220; c.height = 220;
  const ctx = c.getContext('2d', { alpha: false });
  cover(ctx, source, 0, 0, 220, 220);
  return new Promise(res => c.toBlob(b => res(b), 'image/jpeg', 0.82));
}

async function sample(auto = false) {
  const token = ++pendingToken;
  if (!auto) { adding = true; controls(); }
  try {
    const items = await Promise.all(Array.from({ length: 12 }, async (_, i) => {
      const url = `sample-${i}.webp?v=16`;
      const img = await loadImg(url);
      return { img, thumbUrl: url, name: `Sample ${i + 1}`, demo: true };
    }));
    if (token !== pendingToken) return;
    photos.forEach(revokePhoto);
    photos = items; sel = -1;
    // Start preview on a nested mid-stack frame so the zoom-out effect is immediately visible
    progress = Math.min(0.85, (3.65 * Number($('pace').value)) / dur());
    restartPreview = true;
    refresh(true);
  } catch {
    if (token === pendingToken) setStatus('bad', 'error');
  } finally {
    if (!auto) { adding = false; controls(); }
  }
}

async function add(fileList) {
  if (exporting || adding || !fileList?.length) return;
  adding = true; pendingToken++; stop(); controls();
  const wasDemo = photos.length > 0 && photos.every(p => p.demo);
  const available = MAX_PHOTOS - (wasDemo ? 0 : photos.length);
  const all = Array.from(fileList);
  const input = all.slice(0, Math.max(0, available));
  const ok = []; let bad = false;

  for (let i = 0; i < input.length; i++) {
    setStatus('loadingN', '', i + 1, input.length);
    const f = input[i];
    const origUrl = URL.createObjectURL(f);
    try {
      const im = await loadImg(origUrl);
      const nw = im.naturalWidth, nh = im.naturalHeight;
      if (!nw || !nh) throw new Error('empty');
      // Downscale to max 1920px (sufficient for 1080p 16:9 / 9:16) and release original 12MP blob immediately
      const sc = Math.min(1, 1920 / Math.max(nw, nh));
      const work = document.createElement('canvas');
      work.width = Math.max(1, Math.round(nw * sc));
      work.height = Math.max(1, Math.round(nh * sc));
      work.getContext('2d', { alpha: false }).drawImage(im, 0, 0, work.width, work.height);
      const tb = await toThumbBlob(work);
      const thumbUrl = tb ? URL.createObjectURL(tb) : work.toDataURL('image/jpeg', 0.8);
      ok.push({ img: work, thumbUrl, name: f.name, demo: false });
    } catch {
      bad = true;
    } finally {
      URL.revokeObjectURL(origUrl);
    }
    if (i % 2 === 1) await new Promise(r => setTimeout(r, 0));
  }

  if (ok.length) {
    invalidate();
    if (wasDemo) photos = [];
    photos.push(...ok);
    sel = -1;
    progress = photos.length >= 3 ? Math.min(0.8, (2.6 * Number($('pace').value)) / dur()) : 0;
    restartPreview = true;
    refresh(true);
  }
  adding = false;
  if (bad) setStatus('bad', 'error');
  else if (input.length < all.length) setStatus('limit');
  else setStatus('');
  controls();
}

function makeRecorder(stream) {
  const bps = Number($('quality').value) === 720 ? 4_200_000 : 7_000_000;
  const mimes = [
    'video/mp4;codecs=avc1.420034',
    'video/mp4;codecs=avc1.42001f',
    'video/mp4;codecs=avc1.42E01E',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  for (const m of mimes) {
    try {
      if (typeof MediaRecorder.isTypeSupported === 'function' && !MediaRecorder.isTypeSupported(m)) continue;
      try { return new MediaRecorder(stream, { mimeType: m, videoBitsPerSecond: bps }); }
      catch { return new MediaRecorder(stream, { mimeType: m }); }
    } catch {}
  }
  return new MediaRecorder(stream);
}

async function create() {
  if (exporting || !photos.length) return;
  if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) { setStatus('unsupported', 'error'); return; }
  stop(); invalidate();
  exporting = true; exportCancelled = false;
  $('exportProgress').value = 0; $('progressPct').textContent = '0%';
  $('progressWrap').hidden = false;
  controls(); setStatus('encoding');
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { wakeLock = null; }

  let stream, rec, timer = 0;
  try {
    await document.fonts?.ready?.catch(() => {});
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d', { alpha: false });
    [c.width, c.height] = size(Number($('quality').value));
    render(c, ctx, 0);
    stream = c.captureStream(30);
    rec = makeRecorder(stream);
    const chunks = [];

    const blob = await new Promise((resolve, reject) => {
      let settled = false;
      const fail = err => { if (!settled) { settled = true; clearTimeout(timer); reject(err); } };
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onerror = e => fail(e.error || new Error('recording'));
      rec.onstop = () => {
        if (settled) return;
        settled = true; clearTimeout(timer);
        if (exportCancelled) reject(new Error('cancelled'));
        else resolve(new Blob(chunks, { type: rec.mimeType || chunks[0]?.type || 'video/webm' }));
      };
      rec.start(250);
      const start = performance.now(), length = dur();
      let stepCount = 0;
      const record = () => {
        if (exportCancelled) {
          if (rec.state !== 'inactive') { try { rec.stop(); } catch {} }
          fail(new Error('cancelled'));
          return;
        }
        if (rec.state !== 'recording') return;
        const elapsed = (performance.now() - start) / 1000;
        const clamped = Math.min(elapsed, length);
        render(c, ctx, clamped);
        progress = Math.min(1, clamped / length);
        // Mirror rendered frame onto preview every 3rd tick instead of double-rendering recursion
        if (stepCount % 3 === 0 || elapsed >= length) {
          try { context.drawImage(c, 0, 0, canvas.width, canvas.height); } catch {}
          $('exportProgress').value = progress;
          $('progressPct').textContent = Math.round(progress * 100) + '%';
          $('seek').value = progress;
          $('time').textContent = `${fmtTime(clamped)} / ${fmtTime(length)}`;
        }
        stepCount++;
        if (elapsed >= length) { rec.stop(); return; }
        const nextAt = start + stepCount * (1000 / 30);
        timer = setTimeout(record, Math.max(4, nextAt - performance.now()));
      };
      record();
    });

    if (!blob.size) throw new Error('empty');
    const mp4 = /mp4/i.test(blob.type);
    const cleanMime = mp4 ? 'video/mp4' : 'video/webm';
    const file = new File([blob], `photos-in-motion.${mp4 ? 'mp4' : 'webm'}`, { type: cleanMime });
    result = { file, url: URL.createObjectURL(blob) };

    const dl = $('download');
    dl.href = result.url; dl.download = file.name;
    $('finishedVideo').src = result.url;
    $('finished').hidden = false;

    let canShare = false;
    try { canShare = !!(isTouch.matches && navigator.share && navigator.canShare?.({ files: [file] })); } catch {}
    $('share').hidden = !canShare;
    dl.classList.toggle('primary', !canShare);
    $('outputs').classList.toggle('single', !canShare);

    if (mp4) setStatus('done', 'ok', 'MP4', fmtBytes(blob.size));
    else setStatus('doneWebm', 'ok', fmtBytes(blob.size));
    c.width = 1; c.height = 1;
  } catch (e) {
    if (rec && rec.state !== 'inactive') { try { rec.stop(); } catch {} }
    if (e.message === 'cancelled') setStatus('cancelled');
    else { console.warn('Photos in Motion export error:', e); setStatus('fail', 'error'); }
  } finally {
    clearTimeout(timer);
    try { wakeLock?.release(); } catch {} wakeLock = null;
    stream?.getTracks().forEach(x => x.stop());
    exporting = false;
    $('progressWrap').hidden = true;
    restartPreview = true;
    controls();
  }
}

function langUI() {
  const code = lang === 'zh' ? 'zh-Hant' : 'en';
  document.documentElement.lang = code;
  document.title = w('pageTitle');
  if (metaDesc) metaDesc.content = w('metaDesc');
  $('creator-site').href = 'https://thechrisxc.com/?lang=' + code;
  $('brand-link').href = 'https://thechrisxc.com/?lang=' + code + '#trend-studio';
  document.querySelectorAll('[data-copy]').forEach(el => {
    const v = w(el.dataset.copy);
    if (typeof v === 'string') el.textContent = v;
  });
  $('language').textContent = lang === 'en' ? '繁中' : 'EN';
  $('language').setAttribute('aria-label', lang === 'en' ? '切換為繁體中文' : 'Switch to English');
  $('theme-toggle').setAttribute('aria-label', w('theme'));
  $('theme-toggle').title = w('theme');

  let captionChanged = false;
  for (const k of ['left', 'right']) {
    if (['en', 'zh'].some(l => $(k).value === words[l][k + 'Default'])) {
      const next = w(k + 'Default');
      if ($(k).value !== next) { $(k).value = next; captionChanged = true; }
    }
  }
  if (captionChanged) invalidate();
  for (const k of ['seek', 'exportProgress', 'finishedVideo']) $(k).setAttribute('aria-label', w(k));
  if (statusState.key) setStatus(statusState.key, statusState.tone, ...statusState.args);
  controls(); draw();
}

// Theme toggle (synced with thechrisxc.com)
const darkPref = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && darkPref.matches);
const syncTheme = () => $('theme-toggle').setAttribute('aria-pressed', String(isDark()));
$('theme-toggle').onclick = () => {
  const v = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = v;
  try { localStorage.setItem(THEME_KEY, v); } catch {}
  syncTheme();
};
darkPref.addEventListener?.('change', syncTheme);
syncTheme();

// Events
$('language').onclick = () => {
  lang = lang === 'en' ? 'zh' : 'en';
  const code = lang === 'zh' ? 'zh-Hant' : 'en';
  try { localStorage.setItem(LANG_KEY, code); } catch {}
  const u = new URL(location.href);
  if (u.searchParams.has('lang')) { u.searchParams.set('lang', code); history.replaceState(null, '', u); }
  langUI();
};
$('files').onchange = e => { add(e.target.files); e.target.value = ''; };
$('demo').onclick = () => sample(false);
$('reverse').onclick = () => { if (photos.length < 2 || exporting) return; stop(); invalidate(); photos.reverse(); sel = -1; restartPreview = true; refresh(true); };
$('shuffle').onclick = () => {
  if (photos.length < 2 || exporting) return;
  stop(); invalidate();
  for (let i = photos.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [photos[i], photos[j]] = [photos[j], photos[i]]; }
  sel = -1; restartPreview = true; refresh(true);
};
const clearDlg = $('clear-dialog');
$('clear').onclick = () => {
  if (photos.some(p => !p.demo)) { clearDlg.returnValue = 'cancel'; clearDlg.showModal(); }
  else doClear();
};
clearDlg.onclose = () => { if (clearDlg.returnValue === 'clear') doClear(); };

$('earlier').onclick = () => move(sel, sel - 1);
$('later').onclick = () => move(sel, sel + 1);
$('remove').onclick = remove;
$('play').onclick = togglePlay;
$('stage').onclick = togglePlay;
$('make').onclick = create;
$('cancel').onclick = () => { exportCancelled = true; };
$('seek').oninput = e => { stop(); restartPreview = false; progress = Number(e.target.value); draw(); };

for (const k of ['format', 'quality', 'pace', 'motion', 'fontStyle', 'frameBorder']) {
  $(k).addEventListener('change', () => { invalidate(); stop(); refresh(false); });
}
for (const k of ['left', 'right']) {
  $(k).addEventListener('input', () => { invalidate(); draw(); });
}
$('share').onclick = async () => {
  if (!result) return;
  try { await navigator.share({ files: [result.file], title: 'Photos in Motion' }); }
  catch (e) { if (e.name !== 'AbortError') setStatus('shareFail', 'error'); }
};

const drop = $('drop');
drop.ondragover = e => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); drop.classList.add('active'); } };
drop.ondragleave = () => drop.classList.remove('active');
drop.ondrop = e => { e.preventDefault(); drop.classList.remove('active'); add(e.dataTransfer.files); };

window.addEventListener('beforeunload', e => { if (exporting) { e.preventDefault(); e.returnValue = ''; } });
document.fonts?.ready?.then(() => draw());

resizePreview();
langUI();
sample(true);
})();
