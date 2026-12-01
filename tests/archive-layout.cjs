const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{}),headless:true,args:['--no-sandbox']});
 try{
  for(const width of [360,390,1280]){
   const page=await browser.newPage({viewport:{width,height:900}});
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.route(/^https?:/,route=>route.abort());
   await page.goto(pathToFileURL(path.resolve('index.html')).href);
   for(const language of ['ru','en']){
    await page.locator('#'+language).click();
    const result=await page.evaluate(()=>({
     title:document.querySelector('#archiveTitle').textContent,
     tvl:document.querySelector('#supply').textContent,
     price:document.querySelector('#capPeriod').textContent,
     buys:[...document.querySelectorAll('a[href]')].filter(a=>/\/swap(?:[/?#]|$)|TrenchingApp/.test(a.href)).length,
     overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
     feed:document.querySelector('#feed').children.length,
     anomaly:document.querySelector('.archive-unverified')?.textContent||''
    }));
    assert.match(result.title,language==='ru'?/Рестейкинг прекращён/:/Restaking discontinued/);
    assert.match(result.tvl,/29 227/);assert.match(result.price,language==='ru'?/не текущая рыночная цена/:/not a current market price/);
    assert.equal(result.buys,0);assert.equal(result.overflow,0);assert.ok(result.feed>0);
    assert.ok(!result.anomaly.includes('219'));
   }
   assert.deepEqual(errors,[]);console.log('Archive viewport',width,'RU/EN passed');await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
