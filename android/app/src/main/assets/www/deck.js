import * as panel from './main.js';
import { W } from './registry.js';

// Device-local launcher. Never persist the paired machine's data or execute text as a command.
const groups = {
 'Remote': 'trackpad hotkeys clipboard app-dock window-layouts desktops system-keys power-controls pcswitch phoneapps',
 'Studio': 'media-remote media-seek microphone audio-devices soundboard meeting-controls presentation camera dictate',
 'AI & code': 'quotas sessions llama-swap github github-stars workflow-runner dev-servers services docker websites task-runner',
 'System': 'gpu processes battery chargecare brightness power-plans audio-meter',
 'Automation': 'shortcuts macro-pad rules focus-profile meeting-profile display-profiles project-launcher',
 'Home': 'hadash ha-voice mqtt push',
 'Today': 'calendar weather forecast mail note checklist pomodoro timer alarm worldclock inbox'
};
const labels = {trackpad:'Enable mouse pad',hotkeys:'Keyboard shortcuts',pcswitch:'Switch computer',hadash:'Home Assistant', 'ha-voice':'Home Assistant voice',quotas:'AI usage',sessions:'Coding sessions',github:'GitHub',mqtt:'MQTT',gpu:'GPU',chargecare:'Charging care', 'system-keys':'Lock & display', 'media-seek':'Playback timeline'};
const label=k=>labels[k]||k.replace(/-/g,' ').replace(/^./,s=>s.toUpperCase());
const tools=Object.values(groups).join(' ').split(' ').filter(k=>Object.hasOwn(W,k));
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('ffd.'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('ffd.'+k,JSON.stringify(v))}catch{notice('Device storage unavailable. Changes last this session.')}};
const host=document.createElement('div');
document.body.append(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`
<style>
:host{all:initial;color-scheme:dark;--bg:#101513;--fg:#eff4ed;--muted:#b4c2bb;--pad:#222d28;--accent:#d4fc6b;--on:#131d12;--r:21px;--line:#81968b50}
:host([data-skin=Glass]){--bg:radial-gradient(ellipse at top right,#234663,#100e24 75%);--pad:#c0deff17;--accent:#8cf5ec;--muted:#bed4e7;--r:28px}
:host([data-skin=Neon]){--bg:#100920;--pad:#291641;--accent:#f891ff;--muted:#dbb9ff;--r:10px}
:host([data-skin=Minimal]){color-scheme:light;--bg:#f7f4ee;--fg:#1e2320;--muted:#565854;--pad:#e9e5dd;--accent:#193f36;--on:white;--r:16px}
:host([data-skin=Auto]){--bg:#101114;--accent:#ffac60;--pad:#29292d;--r:5px;--muted:#d3c3b5}
*{box-sizing:border-box}
dialog{padding:0;border:none;width:100%;height:100%;max-width:none;max-height:none;margin:0;background:var(--bg);color:var(--fg);font:16px/1.4 system-ui,sans-serif;touch-action:pan-y}
dialog[open]{display:grid;grid-template-rows:auto 1fr auto;padding:max(12px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}
header,nav,.row{display:flex;gap:8px;align-items:center;justify-content:space-between}
header{padding-bottom:10px;border-bottom:1px solid var(--line)}
header b{font-size:1.14em;letter-spacing:-.7px}
svg{width:25px;height:25px;vertical-align:middle;fill:currentColor}
header svg{color:var(--accent);margin-right:6px}
button,input,select,textarea{color:inherit;background:var(--pad);font:inherit;min-width:0;border:none;border-radius:calc(var(--r)*.65);padding:12px;min-height:48px;cursor:pointer}
input,select,textarea{width:100%;margin:6px 0 10px;border:1px solid var(--line);cursor:auto}
textarea{resize:vertical;user-select:text;-webkit-user-select:text}
button{font-weight:620;overflow-wrap:anywhere}
button:active{opacity:.74}
:focus-visible{outline:3px solid var(--accent);outline-offset:-3px}
nav{padding-top:8px;gap:3px;border-top:1px solid var(--line)}
nav button{background:transparent;color:var(--muted);font-size:.81em;flex:1;padding:10px 2px}
nav button[aria-current=true],.primary{background:var(--accent);color:var(--on)}
main{overflow-y:auto;overscroll-behavior:contain;min-height:0;padding:14px 0 20px;scrollbar-width:thin}
section{max-width:960px;margin:auto}
small,p{color:var(--muted)}
small{font:600 .8em ui-monospace,monospace;letter-spacing:.08em}
h2{font-size:1.15em;margin:20px 0 10px}
h2:first-child{margin-top:0}
.instrument{background:var(--accent);color:var(--on);padding:18px;border-radius:var(--r);margin:12px 0}
.instrument small{color:inherit}
output{font-weight:620;font-size:clamp(40px,12vw,92px);letter-spacing:-.065em;line-height:1.16;font-variant-numeric:tabular-nums}
.strip{display:flex;gap:3px;align-items:flex-end;height:48px;margin:10px 0}
.strip i{flex:1;background:currentColor;border-radius:2px;min-height:2px}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(145px,46%),1fr));gap:8px}
.tiles button{text-align:left;min-height:64px}
.row>*{flex:1}
.row{flex-wrap:wrap}
#msg{position:fixed;bottom:18%;left:8%;right:8%;background:var(--fg);color:var(--bg);border-radius:14px;padding:16px;pointer-events:none}
#msg:empty{display:none}
#reader{overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;height:45vh;font-size:2em;line-height:1.5;padding-bottom:28vh}
#launch{position:fixed;right:max(8px,env(safe-area-inset-right));bottom:max(6px,env(safe-area-inset-bottom));z-index:99;color:var(--on);background:var(--accent);padding:10px;border-radius:50%}
[hidden]{display:none!important}
@media(orientation:landscape) and (min-width:620px){
 dialog[open]{grid-template-columns:108px minmax(0,1fr);grid-template-rows:auto 1fr}
 header{grid-column:1/3;padding-bottom:4px}
 nav{grid-column:1;grid-row:2;flex-direction:column;overflow:auto;border:0;justify-content:start;padding-right:10px}
 nav button{width:100%;max-height:75px}
 main{grid-column:2;grid-row:2;padding:10px}
 .split{display:grid;grid-template-columns:1.1fr 1fr;gap:18px}
 .instrument{margin:6px 0}
 output{font-size:min(8vw,75px)}
}
@media(prefers-reduced-motion:no-preference){button{transition:background .15s}}
</style>
<button id="launch" aria-label="Open FutureForge Deck"><svg viewBox="0 0 32 32"><path d="M7 3H31L27 10H3ZM3 14H24L20 21H10L6 29H0Z"/></svg></button>
<dialog aria-label="FutureForge Deck" dir="ltr"><header><b><svg viewBox="0 0 32 32"><path d="M7 3H31L27 10H3ZM3 14H24L20 21H10L6 29H0Z"/></svg>FutureForge Deck</b><button id="exit">PC panel ↗</button></header>
<main><section></section></main><nav></nav><div role="status" id="msg"></div></dialog>`;
const $=s=>root.querySelector(s), modal=$('dialog'), body=$('section');
host.id='futureforge-deck';
let screen='Desk',pins=read('pins',['trackpad','clipboard','github','media-remote']).filter(k=>tools.includes(k));
let msgTimer,scrollTimer,focusEnd=0,script='',rate=35,devicePower=false;
function notice(s){$('#msg').textContent=s;clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('#msg').textContent='',4200)}
function button(parent,title,fn,cls=''){
 const el=document.createElement('button');el.type='button';el.textContent=title;el.onclick=fn;el.className=cls;parent.append(el);return el;
}
function title(parent,t){let h=document.createElement('h2');h.textContent=t;parent.append(h)}
function grid(parent){const el=document.createElement('div');el.className='tiles';parent.append(el);return el}
function show(){if(!modal.open)modal.showModal();render()}
function close(){modal.close();clearInterval(scrollTimer);panel.closeOverview()}
$('#launch').onclick=show;$('#exit').onclick=close;
modal.onclose=()=>clearInterval(scrollTimer);
for(const event of ['pointerdown','pointerup','touchstart','touchend','click','keydown','wheel'])host.addEventListener(event,e=>e.stopPropagation());
function openTools(list){
 if(!list.length||list.some(k=>!tools.includes(k)))return notice('No supported tools found.');
 if(!panel.online && list.some(k=>!['note','checklist','pomodoro','timer','alarm','worldclock'].includes(k)))return notice('Pair a desktop in PC panel first. Local Studio tools work offline.');
 try{panel.showForgeTools(list);close()}catch{notice('This layout could not open. Try the desktop layout editor.')}
}
function tile(parent,k){button(parent,label(k),()=>openTools([k]))}
function render(){
 clearInterval(scrollTimer);$('main').scrollTop=0;body.replaceChildren();$('#msg').textContent='';
 for(const el of $('nav').children)el.setAttribute('aria-current',String(el.textContent===screen));
 if(screen==='Desk'){
 body.innerHTML=`<div class="split"><div><div class="row"><small id="link"></small><small id="clock" style="text-align:right"></small></div>
 <div class="instrument"><small id="metric">PROCESSOR</small><br><output></output><div class="strip"></div><div id="stats"></div></div>
 <div class="row"><button id="monitor">Health</button><button id="start">Focus 25m</button></div></div>
 <div><h2>Quick controls</h2><div class="tiles" id="quick"></div><h2>My pages</h2><div class="tiles" id="pages"></div></div></div>`;
 for(const k of pins)tile($('#quick'),k);
 button($('#quick'),'+ Edit pins',()=>navigate('Layout'));
 panel.pages.slice(0,panel.mainCount).forEach((p,i)=>button($('#pages'),p.title||'Page '+(i+1),()=>{panel.goPage(i);close()}));
 button($('#pages'),'All pages',()=>{close();panel.openOverview()});
 $('#monitor').onclick=()=>navigate('Health');
 $('#start').onclick=()=>{focusEnd=focusEnd?0:Date.now()+1500000;tick()};tick();
 }else if(screen==='Tools'){
 body.innerHTML='<input type="search" placeholder="Find a control" aria-label="Search tools"><div id="list"></div>';
 const draw=()=>{const parent=$('#list');parent.replaceChildren();
 for(const [category,keys] of Object.entries(groups)){
 const matches=keys.split(' ').filter(k=>tools.includes(k)&&(category+' '+label(k)+' '+k).toLowerCase().includes($('input').value.toLowerCase()));
 if(matches.length){title(parent,category);const g=grid(parent);matches.forEach(k=>tile(g,k))}
 }
 if(!parent.children.length)parent.textContent='No match. Try media, GitHub or calendar.';
 };$('input').oninput=draw;draw();
 }else if(screen==='Studio'){
 body.innerHTML=`<div class="row"><button class="primary" id="take">Take timer & markers</button><button id="edit">Editing keys</button></div>
 <h2>Teleprompter</h2><textarea rows="5" placeholder="Paste your script here" aria-label="Script"></textarea>
 <div id="reader" hidden></div><label>Scroll speed <span id="speed"></span><input type="range" min="5" max="130" aria-label="Scroll speed"></label>
 <div class="row"><button class="primary" id="play">Read</button><button id="mirror">Mirror</button><button id="stop">Edit text</button></div>`;
 $('#take').onclick=()=>{close();document.getElementById('ffStudio').click()};
 $('#edit').onclick=()=>openTools(['hotkeys']);
 const input=$('textarea'),reader=$('#reader'),slider=$('input'),play=$('#play');
 input.value=script;input.oninput=()=>script=input.value;slider.value=rate;
 slider.oninput=()=>{$('#speed').textContent=(rate=Number(slider.value))+' px/s'};slider.oninput();
 let playing=false;
 function pause(){clearInterval(scrollTimer);playing=false;play.textContent='Resume'}
 play.onclick=()=>{
 if(!script.trim())return notice('Add your script first.');
 if(playing)return pause();
 if(reader.hidden){reader.textContent=script;reader.hidden=false;input.hidden=true;reader.scrollTop=0}
 if(reader.scrollTop+reader.clientHeight>=reader.scrollHeight-1)reader.scrollTop=0;
 playing=true;play.textContent='Pause';let last=performance.now(),offset=reader.scrollTop;
 scrollTimer=setInterval(()=>{const now=performance.now();offset+=(now-last)*rate/1000;last=now;reader.scrollTop=offset;if(reader.scrollTop+reader.clientHeight>=reader.scrollHeight-1)pause()},35)
 };
 $('#mirror').onclick=()=>reader.style.transform=reader.style.transform?'':'scaleX(-1)';
 $('#stop').onclick=()=>{pause();reader.hidden=true;input.hidden=false;play.textContent='Read'};
 }else if(screen==='Layout'){
 body.innerHTML=`<h2>Build a workspace</h2><p>Choose up to four tools. Tap again to remove. Mouse control requires an enabled desktop connection.</p><div class="row"><button id="clear">Clear</button><button id="pin">Save pins</button><button class="primary" id="open">Open</button></div><h2 id="choices"></h2><div id="choicesList" class="tiles"></div>`;
 let draft=[...pins];const refresh=()=>{$('#choices').textContent=draft.map(label).join(' · ')||'No tools selected';
 for(const el of $('#choicesList').children){el.className=draft.includes(el.dataset.key)?'primary':'';el.setAttribute('aria-pressed',String(!!el.className))}};
 for(const k of tools)button($('#choicesList'),label(k),()=>{if(draft.includes(k))draft=draft.filter(x=>x!==k);else if(draft.length<4)draft.push(k);else return notice('Remove a tool to make space.');refresh()}).dataset.key=k;
 $('#clear').onclick=()=>{draft=[];refresh()};$('#pin').onclick=()=>{pins=[...draft];save('pins',pins);navigate('Desk')};$('#open').onclick=()=>openTools(draft);refresh();
 }else if(screen==='Health'){
 body.innerHTML='<h2>Computer health</h2><div id="health"></div><label>Temperature warning (°C)<input type="number" min="40" max="110"></label><h2>Energy estimate</h2><p>Enter the measured average wall power and your electricity rate.</p><label>Watts<input id="watts" type="number" min="0"></label><label>Pence per kWh<input id="price" type="number" min="0"></label><b id="cost"></b>';
 $('input').value=read('limit',85);$('input').onchange=e=>{if(e.target.value&&e.target.checkValidity())save('limit',Number(e.target.value));else e.target.value=read('limit',85)};
 $('#price').oninput=$('#watts').oninput=()=>{$('#cost').textContent=['#price','#watts'].every(k=>$(k).value&&$(k).checkValidity())?'£'+(Number($('#price').value)*Number($('#watts').value)*8/100000).toFixed(2)+' per 8 hours':'Enter both values.'};tick();
 }else{
 body.innerHTML='<h2>Appearance</h2><div class="tiles" id="skins"></div><h2>Startup</h2><div id="options"></div><h2>Connect your PC</h2><p>Use the desktop agent’s Wi-Fi pairing option. Open PC panel, long-press an empty area and use connection settings. Some controls need bindings in desktop settings.</p><button id="ov">Open all pages</button>';
 for(const skin of ['Pro','Glass','Neon','Minimal','Auto','Day / night'])button($('#skins'),'Forge '+skin,()=>{save('skin',skin);theme();render()},read('skin','Pro')===skin?'primary':'');
 for(const [k,name,def] of [['boot','Open Deck at startup',true],['dock','Show Deck when charging begins in app',false]]){
 const box=document.createElement('button');box.style.cssText='width:100%;margin-bottom:8px;text-align:left';$('#options').append(box);
 const sync=()=>{box.textContent=(read(k,def)?'✓  ':'○  ')+name;box.setAttribute('aria-pressed',String(read(k,def)))};box.onclick=()=>{save(k,!read(k,def));sync()};sync()}
 $('#ov').onclick=()=>{close();panel.openOverview()};
 }
}
function navigate(s){screen=s;render()}
for(const name of ['Desk','Tools','Studio','Layout','Settings'])button($('nav'),name,()=>navigate(name));
function theme(){let skin=read('skin','Pro');const h=new Date().getHours();host.dataset.skin=skin==='Day / night'?(h>=7&&h<19?'Minimal':'Pro'):skin}
let hot=false;
function tick(){
 theme();
 if(focusEnd&&Date.now()>=focusEnd){focusEnd=0;if(modal.open)notice('Focus complete. Take a break.')}
 if(!modal.open)return;
 const pc=panel.online?panel.D.state?.pc:null,fmt=(n,u)=>Number.isFinite(n)?Math.round(n)+u:'—';
 const warn=pc&&Math.max(pc.cpuTemp||0,pc.gpu?.temp||0)>=read('limit',85);
 if(warn&&!hot)notice('High temperature. Check computer health.');hot=!!warn;
 if($('#health'))$('#health').textContent=pc?[(warn?'Temperature warning':'Current readings'),'CPU '+fmt(pc.cpuTemp,'°C'),'GPU '+fmt(pc.gpu?.temp,'°C'),'Download '+fmt(pc.netDownBps/125000,' Mbps'),'Upload '+fmt(pc.netUpBps/125000,' Mbps')].join('  ·  '):'Connect your computer for readings.';
 if(!$('#link'))return;
 $('#link').textContent=panel.online?'● CONNECTED':'○ OFFLINE';
 $('#clock').textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
 $('#start').textContent=focusEnd?'Stop '+Math.ceil((focusEnd-Date.now())/60000)+'m':'Focus 25m';
 $('#metric').textContent=pc?'CPU · RECENT SAMPLES':'LOCAL SESSION';
 $('output').textContent=pc?fmt(pc.cpu,'%'):new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
 $('#stats').textContent=pc?'GPU '+fmt(pc.gpu?.util,'%')+'   ·   RAM '+fmt(pc.ramUsedGb,' GB'):'Studio available offline';
 const strip=$('.strip');strip.replaceChildren();
 const history=pc?panel.hist.cpu.slice(-40):[];
 for(let i=0;i<40;i++){const bar=document.createElement('i');const n=history[i+history.length-40];bar.style.height=(Number.isFinite(n)?Math.min(100,Math.max(0,n)):0)+'%';if(!pc)bar.style.opacity=i<new Date().getSeconds()*2/3?'1':'.22';strip.append(bar)}
}
function charging(){try{return !!JSON.parse(panel.bridge.battery()).plugged}catch{return false}}
devicePower=charging();
if(panel.PREVIEW||window.PhoneBoxDemo){host.remove()}else{
 theme();if(read('boot',true))show();
 setInterval(()=>{if(document.hidden)return;const power=charging();if(power&&!devicePower&&read('dock',false)&&!modal.open&&!document.querySelector('dialog[open]')&&!document.querySelector('#overview:not([hidden])'))show();devicePower=power;tick()},1000)
}
