import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const dataDir=await fs.mkdtemp(path.join(os.tmpdir(),'panga-smoke-'));
execFileSync(process.execPath,['scripts/seed.mjs'],{env:{...process.env,PANGA_DATA_DIR:dataDir},stdio:'pipe'});
const password=randomBytes(32).toString('hex');
const server=spawn('node',['node_modules/next/dist/bin/next','start','--port','3001'],{env:{...process.env,ADMIN_PASSWORD:password,PANGA_DATA_DIR:dataDir},stdio:['ignore','pipe','pipe']});
let logs='';server.stdout.on('data',d=>logs+=d);server.stderr.on('data',d=>logs+=d);
let browser;
try{
 let ready=false;for(let i=0;i<80;i++){if(server.exitCode!==null)throw new Error('Test server exited before startup.');try{if(logs.includes('Ready')&&(await fetch('http://localhost:3001')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,250));}assert.ok(ready,'Test server did not become ready.');
 browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_PATH||(await fs.access('/usr/bin/chromium').then(()=>'/usr/bin/chromium').catch(()=>undefined)),headless:true,args:['--no-sandbox']});const page=await browser.newPage({baseURL:'http://localhost:3001',viewport:{width:1440,height:1100}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:3001');await page.locator('.asset-card').first().waitFor();assert.equal(await page.locator('.asset-card').count(),3);await page.screenshot({path:'/tmp/panga-desktop.png',fullPage:true});
 await page.getByRole('tab',{name:/Logos/}).click();await page.getByText('A home for Zambia’s brands.').waitFor();
 await page.getByRole('tab',{name:/Maps/}).click();await page.getByRole('textbox',{name:'Search assets'}).fill('river');assert.equal(await page.locator('.asset-card').count(),1);await page.locator('.asset-card').click();await page.getByRole('dialog').waitFor();
 for(const format of ['png','svg','pdf']){const response=await page.request.get(`/api/download/zambia-rivers/${format}`);assert.equal(response.status(),200);assert.match(response.headers()['content-disposition'],/attachment/);assert.ok((await response.body()).length>100);}
 await page.keyboard.press('Escape');assert.equal(await page.getByRole('dialog').count(),0);await page.getByRole('textbox',{name:'Search assets'}).fill('');
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'/tmp/panga-mobile.png',fullPage:true});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile overflow');
 await page.goto('http://localhost:3001/admin');await page.getByLabel('Admin password').fill(password);await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.getByRole('heading',{name:'Upload an asset'}).waitFor();
 for(const endpoint of ['/api/login','/api/banners','/api/assets']){const method=endpoint==='/api/assets'?'DELETE':'POST';for(const body of ['null','{broken']){const response=await page.request.fetch(endpoint,{method,headers:{origin:'http://localhost:3001','Content-Type':'application/json'},data:body});assert.equal(response.status(),400,`${endpoint} must reject malformed input`);}}
 const invalidBanner=await page.request.post('/api/banners',{headers:{origin:'http://localhost:3001'},data:{title:'Test',url:'https://example.com',active:'false'}});assert.equal(invalidBanner.status(),400);
 await page.getByLabel('Asset name').fill('Smoke test map');await page.locator('select[name=category]').selectOption('Maps');await page.getByLabel('Description & attribution').fill('Temporary test asset');
 for(const format of ['png','svg','pdf'])await page.getByLabel(`${format.toUpperCase()} file`).setInputFiles(path.join(dataDir,`files/zambia-rivers.${format}`));
 await page.getByText('I have reviewed').click();await page.getByRole('button',{name:'Publish asset'}).click();await page.getByRole('status').waitFor();assert.equal(await page.getByRole('status').innerText(),'Saved successfully.');await page.getByRole('heading',{name:'Smoke test map',exact:true}).waitFor();
 const assets=JSON.parse(await fs.readFile(path.join(dataDir,'assets.json'),'utf8'));const uploaded=assets.find(a=>a.name==='Smoke test map');assert.ok(uploaded);
 for(const format of ['png','svg','pdf']){const r=await page.request.get(`/api/download/${uploaded.id}/${format}`);assert.equal(r.status(),200);assert.deepEqual(await r.body(),await fs.readFile(path.join(dataDir,`files/zambia-rivers.${format}`)));}
 await page.getByLabel('Partner name').fill('Smoke test sponsor');await page.getByLabel('Destination URL').fill('https://example.com');await page.getByLabel('Banner message').fill('Temporary sponsorship');await page.getByText('Show this sponsored').click();await page.getByRole('button',{name:'Save banner'}).click();await page.getByRole('status').getByText('Saved successfully.').waitFor();
 await page.goto('http://localhost:3001');await page.getByRole('heading',{name:'Smoke test sponsor'}).waitFor();
 await page.goto('http://localhost:3001/admin');await page.getByText('Show this sponsored').click();await page.getByRole('button',{name:'Save banner'}).click();await page.getByRole('status').getByText('Saved successfully.').waitFor();
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Remove Smoke test map',exact:true}).click();await page.getByRole('status').getByText('Asset removed from the library.').waitFor();for(const format of ['png','svg','pdf']){await assert.rejects(fs.access(path.join(dataDir,'files',uploaded.files[format])));assert.equal((await page.request.get(`/api/download/${uploaded.id}/${format}`)).status(),404);}
 await page.getByRole('button',{name:'Sign out'}).click();await page.getByRole('button',{name:'Sign in',exact:true}).waitFor();
 const unauthorized=await page.request.delete('/api/assets',{headers:{origin:'http://localhost:3001'},data:{id:'zambia-rivers'}});assert.equal(unauthorized.status(),401);assert.deepEqual(errors,[]);
 console.log('PASS: desktop/mobile layout, search, categories, modal keyboard dismissal, all 3 downloads, admin login, upload/download byte equality, sponsor visibility, removal with file cleanup, malformed request rejection, logout and unauthorised rejection.');
} catch(e){console.error(logs);throw e;}finally{await browser?.close();if(server.exitCode===null){const stopped=new Promise(resolve=>server.once('exit',resolve));server.kill();await stopped;}await fs.rm(dataDir,{recursive:true,force:true});}
