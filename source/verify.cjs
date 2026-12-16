const {chromium}=require('playwright'),fs=require('fs'),sharp=require('sharp')
;(async()=>{let b=await chromium.launch(),p=await b.newPage({viewport:{width:1366,height:768}});p.on('pageerror',console.error);await p.goto(require('url').pathToFileURL(require('path').resolve(fs.readdirSync('.').find(x=>x.endsWith('.html')))).href)
for(let i of [13,29,30,32,35,37,40,63,66,67,60]){await p.evaluate(n=>go(n),i);await p.waitForTimeout(90);await sharp(await p.screenshot()).resize(750).toFile('source/x'+i+'.jpg');if(await p.locator('.photo').count()){await p.click('.photo');await p.waitForTimeout(60);if(!await p.evaluate(()=>$('.zoomed .shot').clientWidth>50))console.log('fail',i);await p.keyboard.press('Escape')}}
await p.evaluate(()=>{window.copied='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}})})
for(let i of [15,21,47,50,55,29]){await p.evaluate(n=>{if(n===29)setScript(script4);go(n)},i);await p.click('.buttons .gold');console.log(i,await p.evaluate(()=>[copied.length,copied.includes('{{'),copied.slice(0,15)]))}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
