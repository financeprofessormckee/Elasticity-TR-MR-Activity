/* Optional real-browser acceptance suite. Requires Playwright via NODE_PATH or a local
   development install. CHROMIUM_EXECUTABLE_PATH selects an existing Chrome/Chromium.
   QA_DIR controls ignored screenshots/downloads; the activity itself needs neither. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const M=require('../js/model.js');
const game=path.resolve(__dirname,'..'), collection=path.dirname(game);
const qa=process.env.QA_DIR||path.join(collection,'.verification','elasticity-dev');
fs.mkdirSync(qa,{recursive:true});
let checks=0;
function ok(value,message){assert.ok(value,message);checks++;}
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png'};
const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  if(pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
  const target=path.resolve(collection,'.'+pathname);
  if(!target.startsWith(collection+path.sep)){res.writeHead(403);res.end();return;}
  fs.readFile(target,(error,bytes)=>{
    if(error){res.writeHead(404);res.end();return;}
    res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'application/octet-stream'});res.end(bytes);
  });
});

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined});
  try{
    const context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true});
    const errors=[];
    context.on('page',page=>{
      page.on('pageerror',error=>errors.push(error.message));
      page.on('requestfailed',request=>errors.push(request.url()+': '+request.failure().errorText));
    });
    async function exercise(url,label){
      const page=await context.newPage();
      await page.goto(url);
      const value=selector=>page.locator(selector).inputValue();
      const text=selector=>page.locator(selector).textContent();
      const points=()=>page.locator('#points input').evaluateAll(inputs=>inputs.map(input=>Number(input.value)));
      const edit=async(selector,newValue)=>{await page.locator(selector).fill(String(newValue));await page.locator(selector).press('Tab');};
      const preset=async id=>{await page.locator('#preset').selectOption(id);await page.locator('#apply-preset').click();};
      const firstPrice='#points input[data-index="0"][data-field="p"]';
      ok(await value('#graph-layout')==='panels',label+': aligned panels default');
      ok(await page.locator('#tr-panel').isVisible()&&await page.locator('#e-panel').isVisible(),label+': both linked panels visible');

      await edit('#sel-q-num',40);await edit('#prediction-step',40);
      for(const [checked,edited] of [['decrease','increase'],['increase','decrease'],['decrease','']]){
        await page.locator('#prediction-answer').selectOption(checked);await page.locator('#check-prediction').click();
        ok(await page.locator('#prediction-result').isVisible(),label+': checked feedback appears');
        await page.locator('#prediction-answer').selectOption(edited);
        ok(!await page.locator('#prediction-result').isVisible(),label+': edited prediction clears feedback');
        ok(!await page.locator('#inspect-prediction').isVisible(),label+': edited prediction clears inspection');
      }
      await page.locator('#prediction-answer').selectOption('decrease');await page.locator('#check-prediction').click();
      ok(/Your prediction matches.*\$240\.00.*\$160\.00/.test(await text('#prediction-result')),label+': finite move across peak uses both revenues');
      ok(await text('#why-heading')==='Why revenue decreases'&&await page.locator('#why-graph').isVisible(),label+': checked prediction is explained');
      ok(/40 × −\$4\.00−\$160\.00.*\+40 × \$2\.00\+\$80\.00.*−\$80\.00/.test(await text('#why-effects tbody')),label+': price and quantity effects add up');
      ok(/66\.7% ÷ 100% = 0\.67/.test(await text('#why-calc')),label+': elasticity from percentage changes');
      ok(await page.locator('#graph .strip').count()===2&&await page.locator('#why-graph .strip').count()===2,label+': strips on both graphs');
      await page.locator('#why-steps summary').focus();await page.keyboard.press('Enter');
      ok(await page.locator('#why-steps table').isVisible()&&/Limit.*1\.50\$2\.00$/.test(await text('#why-steps tbody')),label+': smaller moves open from the keyboard');
      await page.locator('#inspect-prediction').click();ok(await value('#sel-q-num')==='80',label+': rechecked prediction can inspect destination');
      ok(await page.evaluate(()=>document.activeElement.id)==='prediction-answer',label+': inspecting passes focus to the next prediction');
      ok(!await page.locator('#prediction-why').isVisible()&&await page.locator('#graph .strip').count()===0,label+': explanation leaves with its prediction');
      await edit('#prediction-step',10);await page.locator('#show-why').focus();await page.keyboard.press('Space');
      await page.locator('#sel-q').focus();await page.keyboard.press('Home');
      ok(await text('#why-heading')==='Why revenue increases'&&await page.locator('#graph .strip').count()===1,label+': no price effect before the first unit');
      await page.keyboard.press('End');ok(!await page.locator('#prediction-why').isVisible(),label+': no move past the end of the curve');
      await page.keyboard.press('PageDown');ok(await text('#why-heading')==='Why revenue decreases',label+': explanation follows the slider');
      await page.locator('#show-why').uncheck();ok(await page.locator('#graph .strip').count()===0,label+': explanation can be turned off');

      await edit(firstPrice,9);await edit(firstPrice,-1);
      ok(await page.locator(firstPrice).getAttribute('aria-invalid')==='true',label+': invalid point associated');
      await page.locator('#undo').click();
      ok(await value(firstPrice)==='10'&&await text('#points-note')==='',label+': Undo clears stale error');
      ok(await page.locator(firstPrice).getAttribute('aria-invalid')===null,label+': Undo clears invalid marker');
      await edit(firstPrice,11);await page.locator('#redo').click();
      ok(await value(firstPrice)==='9'&&await text('#points-note')==='',label+': Redo clears stale error');
      await preset('linear');await edit('#points input[data-index="0"][data-field="q"]',2.123);
      ok(await page.evaluate(()=>document.activeElement.getAttribute('aria-label'))==='Point 1 price in dollars',label+': point edit keeps Tab progression');
      await edit('#sel-q-num',200);ok(await value('#sel-q-num')==='100',label+': selected quantity visibly clamps');

      await preset('exact-unit');await edit('#sel-q-num',73.25);
      ok(/1\.00.*\$200\.00.*\$0\.00/.test(await text('#readout')),label+': exact reference identities');
      ok(/no unique/.test(await text('#peak-note'))&&await page.locator('#select-peak').isDisabled(),label+': flat revenue has no unique peak');
      ok(await page.locator('#points input:enabled').count()===0,label+': exact reference read-only');
      await page.locator('#show-tangent').check();ok(/The two methods agree/.test(await text('#calc')),label+': exact tangent calculation');
      await page.locator('#pin-curve').click();await page.locator('#make-editable').click();
      ok(await page.locator('#points input:enabled').count()===18,label+': explicit spline conversion');
      await page.locator('#undo').click();ok(/Exact reference/.test(await text('#model-note')),label+': Undo restores exact identity');
      await page.locator('#redo').click();ok(/Editable demand/.test(await text('#model-note')),label+': Redo restores spline identity');
      await preset('linear');await edit('#sel-q-num',50);
      ok(/\$200\.00.*\$250\.00/.test(await text('#comparison')),label+': independent pinned comparison');
      await edit('#sel-q-num',10);ok(/outside.*range/.test(await text('#comparison')),label+': no comparison extrapolation');
      await page.locator('#clear-curve').click();await page.locator('#show-tangent').uncheck();

      // Fix the original base axes for screen coordinates used by pointer tests.
      await page.locator('#show-mr').click();
      async function at(q,p){
        await page.locator('#graph').scrollIntoViewIfNeeded();
        return page.locator('#graph').evaluate((svg,[q,p])=>{
          const point=svg.createSVGPoint();point.x=58+q/100*300;point.y=18+(10-p)/10*280;
          const screen=point.matrixTransform(svg.getScreenCTM());return {x:screen.x,y:screen.y};
        },[q,p]);
      }
      await page.locator('input[value="line"]').check();let a=await at(10,9),b=await at(90,1);
      await page.mouse.click(a.x,a.y);ok(await page.locator('.line-first').count()===1,label+': first line point');
      await page.keyboard.press('Escape');ok(await page.locator('.line-first').count()===0,label+': Escape cancels line');
      await page.mouse.click(a.x,a.y);await page.mouse.click(b.x,b.y);
      ok(JSON.stringify(await points())==='[10,9,90,1]',label+': non-drag drawing');
      await page.locator('input[value="sketch"]').check();a=await at(10,9);b=await at(90,1);
      await page.mouse.move(a.x,a.y);await page.mouse.down();
      for(let i=1;i<=20;i++){
        await page.mouse.move(a.x+(b.x-a.x)*i/20,a.y+(b.y-a.y)*i/20);
        await page.waitForTimeout(20); // let the intentional smoothing animation advance
      }
      await page.mouse.up();const sketch=await points();
      ok(sketch.length===14,label+': freehand sketch produces seven points');
      ok(M.validatePoints(Array.from({length:sketch.length/2},(_,i)=>({q:sketch[2*i],p:sketch[2*i+1]})))===null,label+': sketched points valid');
      await page.locator('#undo').click();ok(JSON.stringify(await points())==='[10,9,90,1]',label+': sketch is one undoable edit');
      await page.locator('#redo').click();ok(JSON.stringify(await points())===JSON.stringify(sketch),label+': sketch redo');
      await page.locator('input[value="reshape"]').check();
      let handle=page.locator('.handle[data-index="3"]');await handle.scrollIntoViewIfNeeded();
      let box=await handle.boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
      await page.mouse.move(box.x+box.width/2+12,box.y+box.height/2+8,{steps:10});await page.mouse.up();
      const dragged=await points();ok(JSON.stringify(dragged)!==JSON.stringify(sketch),label+': pointer reshape changes curve');
      await page.locator('#undo').click();ok(JSON.stringify(await points())===JSON.stringify(sketch),label+': drag is one undoable edit');
      await page.locator('#redo').click();
      handle=page.locator('.handle[data-index="3"]');await handle.scrollIntoViewIfNeeded();box=await handle.boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
      await page.mouse.move(box.x+box.width/2+10,box.y+box.height/2+5,{steps:5});
      await page.locator('#graph').dispatchEvent('pointercancel',{pointerId:1,isPrimary:true,bubbles:true});await page.mouse.up();
      ok(JSON.stringify(await points())===JSON.stringify(dragged),label+': cancelled drag restores previous curve');
      await page.locator('.handle[data-index="3"]').focus();await page.keyboard.press('ArrowRight');
      ok(await page.evaluate(()=>document.activeElement.classList.contains('handle')),label+': keyboard reshape keeps focus');

      await preset('convex');await edit('#sel-q-num',100);await page.locator('#show-tangent').check();
      ok(/undefined.*0 ÷ 0/.test(await text('#calc')),label+': zero-price tangent explained');
      await preset('exact-unit');await edit('#sel-q-num',73.25);await page.locator('#graph-layout').selectOption('overlay');
      await page.locator('#right-axis').click();await page.locator('#show-area').uncheck();await edit('#prediction-step',-12.5);
      const shared=await page.locator('#share-link').getAttribute('href');await page.goto(shared);
      ok(await value('#sel-q-num')==='73.25'&&/Exact reference/.test(await text('#model-note')),label+': share restores exact model and Q');
      ok(await value('#graph-layout')==='overlay'&&await page.locator('#show-tangent').isChecked()&&!await page.locator('#show-area').isChecked(),label+': share restores view flags');
      ok(await value('#prediction-step')==='-12.5'&&!await page.locator('#show-why').isChecked(),label+': share restores the quantity change');
      const downloadPromise=page.waitForEvent('download');await page.locator('#download-csv').click();const download=await downloadPromise;
      const csvFile=path.join(qa,label+'-values.csv');await download.saveAs(csvFile);
      const rows=fs.readFileSync(csvFile,'utf8').trim().split(/\r?\n/);
      ok(rows.some(row=>row.startsWith('73.25,')),label+': CSV includes selected quantity');
      ok(rows.slice(1).every(row=>{const v=row.split(',');return v[2]==='1'&&v[3]==='200'&&v[4]==='0';}),label+': downloaded exact CSV identities');
      await page.locator('#graph-layout').selectOption('panels');await page.locator('#show-tangent').uncheck();await preset('linear');
      await page.locator('#show-why').check();await page.locator('#why-steps summary').click();
      for(const width of [1280,640,375,320]){
        await page.setViewportSize({width,height:900});
        ok(await page.locator('#why-steps table').isVisible()&&await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+': reflow with the explanation open '+width);
      }
      await page.locator('.handle').first().focus();await page.keyboard.press('Enter');
      await page.screenshot({path:path.join(qa,label+'-mobile.png'),fullPage:true});
      await page.setViewportSize({width:1280,height:900});await page.screenshot({path:path.join(qa,label+'-desktop.png'),fullPage:true});
      await page.close();
    }
    await exercise(pathToFileURL(path.join(game,'index.html')).href,'file');
    await exercise('http://127.0.0.1:'+server.address().port+'/'+encodeURIComponent(path.basename(game))+'/index.html','http');
    for(const name of fs.readdirSync(collection).filter(name=>fs.existsSync(path.join(collection,name,'index.html')))){
      const page=await context.newPage();await page.goto(pathToFileURL(path.join(collection,name,'index.html')).href);
      for(const width of [1280,640,375,320]){
        await page.setViewportSize({width,height:900});
        ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+': collection reflow '+width);
      }
      ok(await page.locator('img').evaluateAll(images=>images.every(image=>image.complete&&image.naturalWidth>0)),name+': local images');
      await page.keyboard.press('Tab');ok(await page.evaluate(()=>document.activeElement.textContent)==='Skip to main content',name+': skip link first');
      await page.keyboard.press('Enter');ok(await page.evaluate(()=>document.activeElement.id)==='main',name+': skip focus');
      await page.close();
    }
    ok(errors.length===0,'no page errors or failed resources: '+errors.join('; '));
    console.log(JSON.stringify({browser:browser.version(),checks,failures:0,protocols:['file','http'],collectionPages:7},null,2));
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
