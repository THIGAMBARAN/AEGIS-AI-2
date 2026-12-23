/* Optional developer smoke check: npm install --no-save playwright; run local HTTP server first. */
const {chromium}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs/promises');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:900},acceptDownloads:true});
 const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
 const url=process.env.TEST_URL||'http://127.0.0.1:8765/';
 await page.goto(url);await page.getByRole('button',{name:'Refund QR mismatch'}).click();
 const initial=requests.length;
 await page.locator('#run').click();
 await page.getByRole('heading',{name:'Payment intent contradiction'}).waitFor();
 assert.ok((await page.locator('.intent-grid').innerText()).includes('Receive money'));
 assert.ok((await page.locator('.intent-grid').innerText()).includes('Send payment'));
 assert.ok((await page.locator('.payment-panel').innerText()).includes('₹2500'));
 assert.ok(!(await page.locator('.payment-panel').innerText()).includes('demo@example'));
 const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);
 const report=JSON.parse(await fs.readFile(await dl.path(),'utf8'));assert.equal(report.payment[0].mismatch,true);assert.ok(!JSON.stringify(report).includes('demo@example'));assert.ok(!JSON.stringify(report).includes('2500'));
 await page.locator('#lang').click();assert.ok((await page.locator('.payment-panel').innerText()).includes('பரிவர்த்தனை நோக்கத்தில் முரண்பாடு'));
 await page.locator('#lang').click();await page.getByRole('button',{name:'◇ Evidence graph'}).click();assert.ok((await page.locator('#network').innerText()).includes('Contradiction'));
 await page.getByRole('button',{name:'◷ Case history'}).click();assert.ok((await page.locator('#cases').innerText()).includes('High'));
 const stored=await page.evaluate(()=>localStorage.getItem('aegis-proof-history-v3'));assert.ok(!stored.includes('demo@example'));assert.ok(!stored.includes('2500'));
 await page.getByRole('button',{name:'◎ Investigation'}).click();
 await page.getByRole('button',{name:'Benign message'}).click();await page.locator('#run').click();await page.getByRole('heading',{name:'Insufficient evidence'}).waitFor();
 assert.equal(requests.length,initial,'unexpected network request during analysis');
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Refund QR mismatch'}).click();await page.locator('#run').click();await page.getByRole('heading',{name:'Payment intent contradiction'}).waitFor();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
 assert.deepEqual(errors,[]);
 console.log('PASS: refund mismatch, masked payment, JSON download, Tamil, graph, history redaction, benign result, zero analysis network requests, mobile overflow, no page errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
