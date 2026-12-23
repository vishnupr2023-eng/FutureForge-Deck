// FutureForge Deck — local recording companion. No recording or network access.
(function () {
  'use strict';
  const opener = document.getElementById('ffStudio');
  if (!opener) return;
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `
<style>
* {box-sizing:border-box}
dialog {width:100%;max-width:none;height:100%;max-height:none;border:0;margin:0;background:#101513;color:#eff4ed;font:16px system-ui,sans-serif;padding: max(16px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));overflow:auto;touch-action:pan-y}
header,footer,section {display:flex;align-items:center;gap:10px}
header,footer {justify-content:space-between}
b {letter-spacing:-.6px;font-size:19px}
i {display:inline-block;width:22px;height:17px;background:linear-gradient(#d4fc6b 35%,transparent 35% 50%,#d4fc6b 50%);transform:skew(-22deg);margin-right:9px}
small {font:600 12px monospace;letter-spacing:1.4px;color:#acc0b5}
main {display:grid;grid-template-columns:1.45fr 1fr;gap:16px;margin:18px auto;max-width:1100px}
article,aside {border-radius:22px;padding:clamp(15px,3vw,36px)}
article {background:#d4fc6b;color:#18200c;display:flex;flex-direction:column;justify-content:space-between}
article small {color:inherit}
time {display:block;font:600 min(10vw,130px)/1.5 system-ui;letter-spacing:-.075em;font-variant-numeric:tabular-nums}
button {font:600 15px system-ui;min-height:44px;padding:0 16px;border-radius:14px;border:0;background:#303c37;color:inherit;cursor:pointer}
article button {background:#bcdf62;flex:1;padding:0 8px}
#run {background:#162015;color:white;flex:2}
button:disabled {opacity:.45}
aside {background:#202925}
label {display:block;padding:10px 0;border-bottom:1px solid #38443e}
input {accent-color:#d4fc6b;width:19px;height:19px;vertical-align:middle;margin:0 10px 0 0}
pre {user-select:text;-webkit-user-select:text;white-space:pre-wrap;color:#d4fc6b;line-height:1.6}
footer {max-width:1100px;margin:auto}
@media(max-width:650px) and (orientation:portrait){main{grid-template-columns:1fr}time{font-size:18vw}}
</style>
<dialog aria-label="FutureForge Deck studio" dir="ltr">
<header><b><i></i>FutureForge Deck</b><button id="exit">Back to panel</button></header>
<main>
<article><section><small>TAKE TIMER</small> · <small id="state">READY</small></section>
<time>00:00:00</time>
<section><button id="run">Start</button><button id="mark" disabled>Mark</button><button id="reset" disabled>Reset</button></section></article>
<aside><small id="count">BEFORE RECORDING · 0/4</small>
<label><input type="checkbox">Check microphone</label>
<label><input type="checkbox">Set framing and light</label>
<label><input type="checkbox">Silence notifications</label>
<label><input type="checkbox">Start recorder</label></aside>
</main>
<footer><small>EDIT MARKERS</small><span>Timer only · no audio or video capture</span></footer>
<pre aria-live="polite"></pre></dialog>`;
  const find = s => root.querySelector(s);
  const modal = find('dialog'), run = find('#run'), mark = find('#mark'), reset = find('#reset');
  let elapsed = 0, start = null, timer, markers = [], armed = false;
  const duration = () => elapsed + (start === null ? 0 : performance.now() - start);
  function stamp() {
    const t = Math.floor(duration()/1000);
    return [Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  function paint() { find('time').textContent = stamp(); }
  function disarm() { armed = false; reset.textContent = 'Reset'; }
  function render() {
    paint();
    const active = start !== null;
    run.textContent = active ? 'Pause' : elapsed ? 'Resume' : 'Start';
    find('#state').textContent = active ? 'RUNNING' : elapsed ? 'PAUSED' : 'READY';
    reset.disabled = active || (!elapsed && !markers.length);
    mark.disabled = !active;
    find('pre').textContent = markers.join('\n');
  }
  function refresh() {
    clearInterval(timer);
    if (modal.open && start !== null) timer = setInterval(paint,200);
    render();
  }
  opener.onclick = e => {
    e.stopPropagation();
    if (!modal.open) modal.showModal();
    refresh();
  };
  modal.onclose = () => { clearInterval(timer); disarm(); opener.focus(); };
  find('#exit').onclick = () => modal.close();
  for (const event of ['pointerdown','pointerup','touchstart','touchend','click','keydown','wheel'])
    modal.addEventListener(event,e=>e.stopPropagation());
  modal.onchange = () => {
    find('#count').textContent = 'BEFORE RECORDING · '+root.querySelectorAll(':checked').length+'/4';
  };
  run.onclick = () => {
    disarm();
    if (start === null) start = performance.now();
    else { elapsed = duration(); start = null; }
    refresh();
  };
  mark.onclick = () => { markers.push(stamp()+'   Cut '+(markers.length+1)); render(); };
  reset.onclick = () => {
    if (!armed) { armed = true; reset.textContent = 'Clear all?'; return; }
    elapsed = 0; markers = [];
    root.querySelectorAll('input').forEach(box=>box.checked=false);
    modal.onchange(); disarm(); render();
  };
  opener.hidden = false;
})();