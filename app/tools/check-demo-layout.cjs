// Checks the two compact demo views and the native ride picker.
// Usage: node app/tools/check-demo-layout.cjs BASE OUTPUT
const { chromium, webkit } = require(process.env.OTP_PLAYWRIGHT || 'playwright');
const fs = require('node:fs');
const base=process.argv[2], finished=[];
(async()=>{
for(const [name, engine, executablePath] of [['chromium',chromium,process.env.OTP_CHROME],['webkit',webkit,process.env.OTP_WEBKIT]]){
  const browser=await engine.launch({executablePath});
  try {
    const page=await browser.newPage({viewport:{width:320,height:568},reducedMotion:'reduce'});
    page.setDefaultTimeout(5500);
    for(const lang of ['th','en','ja']){
      await page.goto(base+'/ride.html?p=student&outcome=review&step=3&lang='+lang);
      await page.waitForSelector('.edition-ready');
      await page.evaluate(()=>document.fonts.ready);
      const select=await page.locator('select[name=status]').boundingBox();
      finished.push({name,lang,view:'ride select',height:select.height,width:select.width,ok:select.height>=43&&select.width>=43});
      await page.goto(base+'/demo.html?lang='+lang);
      await page.waitForSelector('.edition-ready');
      await page.waitForFunction(()=>document.querySelector('#demo-cases')?.options.length===16);
      const ids=await page.locator('#demo-cases option').evaluateAll(options=>options.map(o=>o.value));
      for(const id of ids){
        if (new URL(page.url()).hash!=='#h-form') await page.locator('.edition-contents a[href$="#h-form"]').click();
        await page.locator('#reset').click();
        const picker=page.locator('#demo-cases');
        if (!(await picker.isVisible())) await page.locator('.demo-finite summary').click();
        await picker.selectOption(id);
        await page.locator('#demo-case-go').click();
        await page.waitForFunction(()=>location.hash==='#h-result'&&document.querySelector('#outcome .big'));
        await page.evaluate(async()=>{await document.fonts.ready; await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
        const bounds=await page.evaluate(()=>({height:document.documentElement.scrollHeight,
          width:document.documentElement.scrollWidth,trace:document.querySelector('#trace').children.length,
          dock:document.querySelector('.edition-contents').getBoundingClientRect().bottom}));
        finished.push({name,lang,view:'demo result',id,...bounds,ok:bounds.height<=569&&bounds.width<=321&&bounds.dock<=569});
        await page.locator('.edition-contents a[href$="#h-trace"]').click();
        await page.waitForFunction(()=>location.hash==='#h-trace'&&document.querySelector('[aria-labelledby="h-trace"][data-active]'));
        const trace=await page.evaluate(()=>({height:document.documentElement.scrollHeight,
          width:document.documentElement.scrollWidth,visible:document.querySelector('#trace').getClientRects().length,
          count:document.querySelector('#trace').children.length}));
        finished.push({name,lang,view:'demo trace',id,...trace,ok:trace.height<=569&&trace.width<=321&&trace.visible>0&&trace.count===bounds.trace});
      }
    }
  } finally {await browser.close();}
}
})().catch(e=>{console.error(e.message);process.exitCode=2;}).finally(()=>{
  fs.writeFileSync(process.argv[3],JSON.stringify(finished,null,2));
  console.log(finished.length,'tested',finished.filter(x=>!x.ok));
  if(finished.some(x=>!x.ok)&&!process.exitCode)process.exitCode=1;
});
