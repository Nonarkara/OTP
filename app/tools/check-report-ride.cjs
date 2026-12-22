// Browser regression for evidence sheet fit, deterministic links, and complete
// fare receipts. Usage: node app/tools/check-report-ride.cjs BASE OUTPUT [--focused]
const { chromium, webkit } = require(process.env.OTP_PLAYWRIGHT || 'playwright');
const fs = require('node:fs');
const base = process.argv[2], output = process.argv[3];
const focused = process.argv.includes('--focused');
if (!base || !output) throw new Error('Supply the loopback base URL and a place for test evidence');
const results = [];
const paths = ['/report.html#s4','/report.html#app-e','/report.html#verification-flow'];
const languages = ['th','en','ja'];
const viewport = {width:320,height:568};
const timing = (p) => p.evaluate(async () => {
  await document.fonts.ready;
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
});
async function open(p,path,lang) {
  const url = new URL(path,base);
  url.searchParams.set('lang',lang);
  url.searchParams.set('test-visit',String(Date.now()));
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  await p.locator('.edition-ready').waitFor();
  if (path.startsWith('/report.html')) await p.waitForFunction(() => document.querySelector('#audit-F25') || document.querySelector('#fixed-n')?.textContent?.trim());
  await timing(p);
}
async function navState(p) {
  return p.locator('[data-active]').evaluate(panel => {
    const nav=panel.querySelector('[data-evidence-nav]');
    const visible=[...panel.querySelectorAll('h2,h3,h4,p,li,tr,svg.diagram')]
      .filter(x=>x.getClientRects().length)
      .map(n => [n.id,n.textContent.trim()].join(':')).join('\n');
    return {position:nav.querySelector('span').textContent, visible, docH:document.documentElement.scrollHeight,
      docW:document.documentElement.scrollWidth, last:Math.round(nav.getBoundingClientRect().bottom),
      dock:Math.round(document.querySelector('main > .edition-contents').getBoundingClientRect().bottom)};
  });
}
async function evidence(p, engine, lang, path) {
  await open(p,path,lang);
  const next = p.locator('[data-active] [data-evidence-nav] button').last();
  const prev = p.locator('[data-active] [data-evidence-nav] button').first();
  const sequence = [];
  while (true) {
    const item=await navState(p);
    sequence.push(item);
    const ok = item.docH<=569 && item.docW<=321 && Math.max(item.last,item.dock)<=569;
    results.push({type:'sheet-fit',engine,lang,path,position:item.position,docH:item.docH,docW:item.docW,last:item.last,dock:item.dock,ok});
    if (await next.isDisabled()) break;
    if (sequence.length>35) throw new Error('unbounded navigation '+path);
    await next.press('Enter');
    await timing(p);
  }
  for (let i=sequence.length-1;i>0;i--) {
    await prev.press('Enter');
    await timing(p);
    const item=await navState(p);
    results.push({type:'keyboard-order',engine,lang,path,index:i,ok: item.position===sequence[i-1].position && item.visible===sequence[i-1].visible});
  }
  for (let i=0;i<sequence.length;i++) {
    const url = new URL(path,base);
    url.searchParams.set('sheet',String(i+1));
    for (let attempt=1;attempt<=3;attempt++) {
      await open(p,url.href,lang);
      const item=await navState(p);
      results.push({type:'cold-sheet',engine,lang,path,index:i+1,attempt,position:item.position,
        wanted:sequence[i].position,ok:item.position===sequence[i].position && item.visible===sequence[i].visible});
    }
  }
}
async function ride(p,engine,lang,width,height) {
  await p.setViewportSize({width,height});
  for(const who of ['student','veteran','senior']) for(const outcome of ['pass','review','fail','unsupported']) {
    const terminal = outcome==='review'?5:outcome==='unsupported'?2:4;
    await open(p,'/ride.html?p='+who+'&outcome='+outcome,lang);
    for (let step=0;step<=terminal;step++) {
      await timing(p);
      const m = await p.evaluate(() => {
        const root=document.documentElement, rect = id => document.querySelector(id)?.getBoundingClientRect();
        return {docH:root.scrollHeight,docW:root.scrollWidth,action:Math.round(rect('#go').bottom),
          scenario:Math.round(rect('select[name="status"]').bottom),
          note:Math.round(rect('[data-ride-qualification]').bottom),dock:Math.round(rect('.edition-contents').bottom),
          paid:Number(document.querySelector('#paid').textContent),refund:Number(document.querySelector('#back').textContent)};
      });
      const due=outcome==='unsupported'||step<3?0:30;
      const refund=step===terminal&&['pass','review'].includes(outcome)?(who==='student'?10:15):0;
      const ok = m.docH<=height+1 && m.docW<=width+1 && Math.max(m.action,m.scenario,m.note,m.dock)<=height+1 && m.paid===due && m.refund===refund;
      results.push({type:'ride',engine,lang,width,height,who,outcome,step,...m,ok});
      if(step<terminal) await p.locator('#go').press('Enter');
    }
  }
}
(async()=>{
  for (const [name,type,executablePath] of [
    ['chromium',chromium, process.env.OTP_CHROME],
    ['webkit',webkit, process.env.OTP_WEBKIT],
  ]) {
    const browser=await type.launch({executablePath});
    try {
      const page=await browser.newPage({viewport,reducedMotion:'reduce'});
      page.setDefaultTimeout(5000);
      page.on('pageerror',e=>console.error(name,e.message));
      const cases=focused?languages.slice(0,1):languages;
      for(const lang of cases) for(const path of paths) {
        await page.setViewportSize(viewport);
        await evidence(page,name,lang,path);
      }
      const sizes=focused?[[320,568]]:[[320,568],[361,760],[390,844],[679,800],[681,800],[768,1024],[1024,768],[1440,900]];
      for (const [width,height] of sizes) for (const lang of languages) await ride(page,name,lang,width,height);
    } finally { await browser.close(); }
  }
})().catch(e=>{console.error(e);process.exitCode=2;}).finally(()=>{
  fs.writeFileSync(output,JSON.stringify(results,null,2));
  const failures=results.filter(r=>!r.ok);
  console.log(JSON.stringify({tested:results.length,failed:failures.length,examples:failures.slice(0,16)},null,2));
  if (failures.length && !process.exitCode) process.exitCode=1;
});
