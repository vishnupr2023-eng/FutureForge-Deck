const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 try{
 const p=await browser.newPage({hasTouch:true});
 p.on('pageerror',e=>console.log('ERROR',e.message));
 p.setDefaultTimeout(5500);
 await p.goto('http://127.0.0.1:8989/index.html');
 const h=p.locator('#futureforge-deck'),click=s=>h.getByRole('button',{name:s,exact:true}).click();
 await h.locator('dialog').waitFor();
 console.log('registered',await p.evaluate(async()=>Object.keys((await import('./registry.js')).W).join(' ')));
 for(const [width,height] of [[360,800],[412,915],[915,412],[1280,720]]){
 await p.setViewportSize({width,height});
 await p.screenshot({path:'screens/desk-'+width+'.png'});
 assert(await h.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
 }
 await click('Studio');await h.locator('textarea').fill('First line\nSecond line\nThird line\nFourth line');
 await click('Read');await click('Pause');await click('Edit text');
 await click('Take timer & markers');await p.locator('#run').click();await p.locator('#mark').click();await p.locator('#run').click();
 await p.getByText('Back to panel',{exact:true}).click();await click('Open FutureForge Deck');
 await click('Settings');for(const skin of ['Glass','Minimal','Auto','Neon','Pro']){await click('Forge '+skin);await p.screenshot({path:'screens/'+skin+'.png'})}
 await click('Tools');await h.locator('input').fill('zzzz');assert(await h.getByText(/No match/).count());await h.locator('input').fill('trackpad');await click('Mouse pad');
 await h.getByText(/Pair a desktop/).waitFor();
 await h.locator('input').fill('കാലാവസ്ഥ');assert.equal(await h.getByRole('button',{name:'Weather',exact:true}).count(),1);
 await h.locator('input').fill('');await click('My lists');await h.locator('input').fill('Test item');await click('Add item');await click('○ Test item');await click('Delete');await click('Confirm');
 await click('Tools');await click('Modes');await p.screenshot({path:'screens/modes.png'});
 await click('Layout');await click('Clear');await click('Timer');await click('Save pins');await click('Timer');await h.locator('dialog').waitFor({state:'hidden'});
 await p.screenshot({path:'screens/timer.png'});
 console.log('Passed Deck navigation, Studio, offline, layout and widget checks');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
