const root = document.documentElement;
const want = document.querySelector('meta[name="game-orientation"]')?.content || 'portrait';
const standalone = () => matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const request = root.requestFullscreen || root.webkitRequestFullscreen;
const quiet = new URLSearchParams(location.search).has('capture');
let lock = null;
async function awake() {
  try { if (navigator.wakeLock && document.visibilityState === 'visible' && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch { /* not allowed: the screen may dim */ }
}
async function full() {
  if (quiet || standalone() || isFull()) { awake(); return; }
  try {
    if (request) {
      await request.call(root, { navigationUI: 'hide' });
      try { await screen.orientation.lock(want); } catch { /* the phone turns as it likes */ }
    }
  } catch { /* refused: the game plays in the page */ }
  awake();
}
for (const type of ['pointerup', 'touchend', 'click']) addEventListener(type, full, { passive: true });
document.addEventListener('visibilitychange', awake);
const away = () => { window.__lelelilo_away = true; };
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') away(); });
addEventListener('pagehide', away);
const Audio = window.AudioContext || window.webkitAudioContext;
if (Audio) {
  const audio = window.__lelelilo_audio = new Audio({ latencyHint: 'interactive' });
  const wake = () => { if (audio.state !== 'running' && document.visibilityState === 'visible') audio.resume().catch(() => {}); };
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(type, wake, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wake(); else audio.suspend().catch(() => {}); });
}
const edge = document.createElement('div');
edge.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
document.body.append(edge);
const measure = () => { const s = getComputedStyle(edge); window.__lelelilo_insets = [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(v => parseFloat(v) || 0); };
measure();
for (const type of ['resize', 'orientationchange', 'fullscreenchange']) addEventListener(type, () => setTimeout(measure, 60));
for (const type of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(type, e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
const iphone = /iPhone|iPod/.test(navigator.userAgent);
if (iphone && !standalone() && !request && !quiet) {
  let seen = false; try { seen = !!localStorage.getItem('fullscreen-note'); } catch { /* private */ }
  if (!seen) addEventListener('lelelilo-ready', () => {
    const note = document.createElement('div');
    note.id = 'fullscreen-note';
    note.textContent = 'For full screen: Share, then Add to Home Screen';
    note.addEventListener('pointerup', () => note.remove());
    document.body.append(note);
    setTimeout(() => note.remove(), 7000);
    try { localStorage.setItem('fullscreen-note', '1'); } catch { /* private */ }
  }, { once: true });
}
