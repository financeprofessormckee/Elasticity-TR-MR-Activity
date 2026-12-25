'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {JSDOM} = require('jsdom');
const root = path.resolve(__dirname, '..');

function boot(t, query = '') {
  const dom = new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'), {
    url: 'https://example.test/activity/' + query, runScripts: 'outside-only', pretendToBeVisual: true
  });
  t.after(()=>dom.window.close());
  const w = dom.window;
  for (const name of ['model','change-view','graph','linked-graphs','app']) w.eval(fs.readFileSync(path.join(root,'js',name+'.js'),'utf8'));
  const $ = id=>w.document.getElementById(id);
  function change(input,value,type='change') { input.value=value;input.dispatchEvent(new w.Event(type,{bubbles:true})); }
  function preset(id) { change($('preset'),id);$('apply-preset').click(); }
  return {w,$,change,preset};
}

test('point edits preserve DOM identity and the next keyboard target', t=>{
  const {w,$,change} = boot(t);
  const q = $('points').querySelector('[data-index="0"][data-field="q"]');
  const p = $('points').querySelector('[data-index="0"][data-field="p"]');
  q.focus();change(q,'2.123');
  assert.equal($('points').querySelector('[data-index="0"][data-field="q"]'),q);
  p.focus();assert.equal(w.document.activeElement,p);
  change(p,'-1');assert.equal(p.getAttribute('aria-invalid'),'true');
  change(p,'9');assert.equal(p.getAttribute('aria-invalid'),null);
  assert.equal(w.document.activeElement,p);
});

test('typed selection clamps the visible number as well as the readout', t=>{
  const {w,$,change} = boot(t);
  $('sel-q-num').focus();change($('sel-q-num'),'200');
  assert.equal($('sel-q-num').value,'100');
  assert.equal($('sel-q').value,'100');
});

test('flat zero-price tangent never claims infinite elasticity', t=>{
  const {$,change,preset} = boot(t);preset('convex');
  change($('sel-q-num'),'100');$('show-tangent').click();
  assert.match($('calc').textContent,/undefined.*0 ÷ 0/);
  assert.match($('calc').textContent,/limiting elasticity of 0/);
  assert.doesNotMatch($('calc').textContent,/elasticity is infinite/);
  assert.match($('prompts').lastChild.textContent,/Not yet/);
});

test('endpoint maximum copy does not imply globally monotone revenue', t=>{
  const pts='20.48:8.677,21.59:7.775,37.61:4.154,42.12:2.917,53.37:1.81,57.98:0.058';
  const {$}=boot(t,'?pts='+encodeURIComponent(pts));
  assert.match($('peak-note').textContent,/left.*endpoint/);
  assert.doesNotMatch($('peak-note').textContent,/negative everywhere|positive everywhere|rises all the way/);
});

test('invalid links are explained; valid links preserve other URL state', t=>{
  const {$,w}=boot(t,'?course=101&pts=%3A10%2C100%3A0#main');
  assert.match($('points-note').textContent,/invalid points/);
  const url=new URL($('share-link').href);
  assert.equal(url.searchParams.get('course'),'101');assert.equal(url.hash,'#main');
});

test('adding searches past a wide but flat gap', t=>{
  const {$}=boot(t,'?pts=0:10,90:9.95,100:0');
  $('add-point').click();
  assert.equal($('points').tBodies[0].rows.length,4);
  assert.doesNotMatch($('points-note').textContent,/no room/);
});

test('line-tool feedback persists; Escape cancels the first point', t=>{
  const {w,$}=boot(t), svg=$('graph');
  svg.createSVGPoint=()=>({matrixTransform(){return {x:this.x,y:this.y};}});
  svg.getScreenCTM=()=>({inverse(){return this;}});
  let captured=false;svg.setPointerCapture=()=>{captured=true};svg.hasPointerCapture=()=>captured;svg.releasePointerCapture=()=>{captured=false};
  const radio=w.document.querySelector('[value="line"]');radio.checked=true;radio.dispatchEvent(new w.Event('change'));
  function pointer(type,id){const ev=new w.MouseEvent(type,{bubbles:true,clientX:100,clientY:100});Object.defineProperty(ev,'pointerId',{value:id});svg.dispatchEvent(ev);}
  pointer('pointerdown',1);pointer('pointerup',2);
  assert.equal(svg.querySelector('.line-first'),null);
  pointer('pointerup',1);
  assert.match($('graph-note').textContent,/Click the second point/);
  svg.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(svg.querySelector('.line-first'),null);
});

test('exact reference converts explicitly and undo/redo restores its mathematical identity', t=>{
  const {$,preset}=boot(t);preset('exact-unit');
  assert.equal($('points').querySelectorAll('input:enabled').length,0);
  assert.equal($('graph').querySelectorAll('.handle').length,0);
  assert.match($('peak-note').textContent,/no unique/);
  assert.equal($('select-peak').disabled,true);
  $('make-editable').click();
  assert.equal($('points').querySelectorAll('input:enabled').length,18);
  assert.equal($('undo').disabled,false);
  $('undo').click();assert.equal($('make-editable').hidden,false);
  assert.match($('model-note').textContent,/Exact reference/);
  $('redo').click();assert.equal($('make-editable').hidden,true);
  assert.match($('model-note').textContent,/Editable demand/);
});

test('linked graphs share the selection coordinate and toggles hide only the requested series', t=>{
  const {$,change}=boot(t);
  assert.equal($('linked-panels').hidden,false);
  change($('sel-q-num'),'37');
  const demandX=Number($('graph').querySelector('.sel-guide').getAttribute('x1'));
  for(const id of ['tr-graph','e-graph']) assert.equal(Number($(id).querySelector('.sel-guide').getAttribute('x1')),demandX);
  assert.equal($('graph').querySelector('.series--tr'),null);
  $('show-tr').click();assert.equal($('tr-panel').hidden,true);assert.equal($('e-panel').hidden,false);
  change($('graph-layout'),'overlay');assert.equal($('linked-panels').hidden,true);
  assert.ok($('graph').querySelector('.series--e'));
});

test('share link restores exact model, selected quantity, toggles, tangent, layout, and axis', t=>{
  const first=boot(t);first.preset('exact-unit');first.change(first.$('sel-q-num'),'73.25');
  first.change(first.$('graph-layout'),'overlay');first.$('right-axis').click();first.$('show-tangent').click();first.$('show-area').click();first.$('show-mr').click();
  const url=new URL(first.$('share-link').href),second=boot(t,url.search);
  assert.match(second.$('model-note').textContent,/Exact reference/);
  assert.equal(second.$('sel-q-num').value,'73.25');
  assert.equal(second.$('show-tangent').checked,true);assert.equal(second.$('show-area').checked,false);
  assert.equal(second.$('show-mr').getAttribute('aria-pressed'),'false');
  assert.equal(second.$('graph-layout').value,'overlay');assert.match(second.$('right-axis').textContent,/total revenue/);
  assert.equal(new URL(second.$('share-link').href).searchParams.get('model'),'unit');
});

test('pinned reference is independent of edits and comparisons never extrapolate', t=>{
  const {$,preset,change}=boot(t);preset('exact-unit');$('pin-curve').click();preset('linear');
  change($('sel-q-num'),'50');assert.match($('comparison').textContent,/\$200\.00.*\$250\.00/);
  assert.ok($('tr-graph').querySelector('.reference-series'));
  change($('sel-q-num'),'10');assert.match($('comparison').textContent,/outside.*range/);
  $('clear-curve').click();assert.equal($('comparison').hidden,true);assert.equal($('reference-legend').hidden,true);
});

test('buttons that hide or disable themselves hand keyboard focus to a neighbour', t=>{
  const {w,$,preset}=boot(t);preset('exact-unit');
  const press=id=>{$(id).focus();$(id).click();return w.document.activeElement;};
  assert.equal(press('make-editable'),$('apply-preset'));assert.equal($('make-editable').hidden,true);
  // Two edits (preset, conversion): focus stays while the button still works, then moves on.
  assert.equal(press('undo'),$('undo'));assert.equal(press('undo'),$('redo'));assert.equal($('undo').disabled,true);
  assert.equal(press('redo'),$('redo'));assert.equal(press('redo'),$('undo'));assert.equal($('redo').disabled,true);
  $('pin-curve').click();
  assert.equal(press('clear-curve'),$('pin-curve'));assert.equal($('clear-curve').hidden,true);
});

test('prediction is checked against full revenue change and invalidated by curve edits', t=>{
  const {$,change,preset}=boot(t);change($('sel-q-num'),'40');change($('prediction-step'),'40','input');
  change($('prediction-answer'),'decrease');$('check-prediction').click();
  assert.match($('prediction-result').textContent,/Your prediction matches/);
  assert.match($('prediction-result').textContent,/\$240\.00.*\$160\.00/);
  $('inspect-prediction').click();assert.equal($('sel-q-num').value,'80');assert.equal($('prediction-result').hidden,true);
  preset('exact-unit');change($('prediction-answer'),'same');$('check-prediction').click();
  assert.match($('prediction-result').textContent,/Revenue is unchanged/);
  $('make-editable').click();assert.equal($('prediction-result').hidden,true);assert.equal($('prediction-answer').value,'');
});

test('clipboard fallback preserves the current page and offers a selected copyable URL', t=>{
  const {w,$}=boot(t),before=w.location.href;
  $('share-link').click();
  assert.equal(w.location.href,before);assert.equal($('share-fallback').hidden,false);
  assert.equal(w.document.activeElement,$('share-url'));assert.equal($('share-url').value,$('share-link').href);
});

test('CSV download creates a local file link with the expected filename', t=>{
  const {w,$}=boot(t);let size=0,name='';
  w.URL.createObjectURL=blob=>{size=blob.size;return 'blob:https://example.test/export';};
  w.URL.revokeObjectURL=()=>{};
  w.HTMLAnchorElement.prototype.click=function(){name=this.download;};
  $('download-csv').click();assert.equal(name,'elasticity-revenue-values.csv');assert.ok(size>1000);
});

test('changing a checked prediction requires a fresh check for the selected answer', t=>{
  const {$,change}=boot(t);
  change($('sel-q-num'),'40');change($('prediction-step'),'40','input');
  for (const [checked,edited] of [['decrease','increase'],['increase','decrease'],['decrease','']]) {
    change($('prediction-answer'),checked);$('check-prediction').click();
    assert.equal($('prediction-result').hidden,false);
    assert.equal($('inspect-prediction').hidden,false);
    change($('prediction-answer'),edited);
    assert.equal($('prediction-result').hidden,true,'Old feedback must disappear after an answer edit');
    assert.equal($('inspect-prediction').hidden,true);
    // Even a synthetic click on the hidden action cannot inspect unchecked evidence.
    $('inspect-prediction').click();assert.equal($('sel-q-num').value,'40');
  }
  change($('prediction-answer'),'decrease');$('check-prediction').click();
  assert.match($('prediction-result').textContent,/Your prediction matches/);
  $('inspect-prediction').click();assert.equal($('sel-q-num').value,'80');
});

test('Undo and Redo clear errors for invalid drafts when restoring valid points', t=>{
  const {$,change}=boot(t);
  const price=$('points').querySelector('[data-index="0"][data-field="p"]');
  change(price,'9');change(price,'-1');
  assert.equal(price.getAttribute('aria-invalid'),'true');
  assert.match($('points-note').textContent,/must be between/);
  $('undo').click();
  assert.equal(price.value,'10');assert.equal(price.getAttribute('aria-invalid'),null);
  assert.equal(price.getAttribute('aria-describedby'),null);assert.equal($('points-note').textContent,'');
  change(price,'11');assert.equal(price.getAttribute('aria-invalid'),'true');
  $('redo').click();
  assert.equal(price.value,'9');assert.equal(price.getAttribute('aria-invalid'),null);
  assert.equal(price.getAttribute('aria-describedby'),null);assert.equal($('points-note').textContent,'');
});

const cellsOf = table=>[...table.tBodies[0].rows].map(row=>[...row.cells].map(cell=>cell.textContent.trim()));

test('a checked prediction is explained by two effects, percentages and ever smaller moves', t=>{
  const {$,change}=boot(t);
  change($('sel-q-num'),'40');change($('prediction-step'),'20','input');
  assert.equal($('prediction-why').hidden,true);assert.equal($('graph').querySelector('.strip'),null);
  change($('prediction-answer'),'increase');$('check-prediction').click();
  assert.equal($('prediction-why').hidden,false);
  assert.equal($('why-heading').textContent,'Why revenue stays the same');
  assert.deepEqual(cellsOf($('why-effects')),[
    ['Price effect: 40 units sold either way','40 × −$2.00','−$80.00'],
    ['Quantity effect: 20 more units','+20 × $4.00','+$80.00'],
    ['Change in TR','','$0.00']]);
  assert.match($('why-calc').textContent,/\+20 ÷ 50 = \+40\.0%.*−\$2\.00 ÷ \$5\.00 = −40\.0%.*40\.0% ÷ 40\.0% = 1\.00.*equal/);
  const steps=cellsOf($('why-steps').querySelector('table'));
  assert.deepEqual(steps.map(row=>row[1]),['1.00','1.22','1.44','1.49','1.50']);
  assert.deepEqual(steps.map(row=>row[2]),['$0.00','$1.00','$1.80','$1.98','$2.00']);
  assert.match($('why-mr').textContent,/\$6\.00 \+ 40 × \(−\$0\.100\) = \$2\.00/);
  assert.match($('graph-desc').textContent,/price effect −\$80\.00, quantity effect \+\$80\.00/);
  assert.match($('linked-desc').textContent,/elasticity over the move is 1\.00/);
  for(const id of ['tr-graph','e-graph']) assert.ok($(id).querySelector('.move-line'),id);
});

test('the strips drawn on both graphs have the areas of the two effects', t=>{
  const {w,$,change}=boot(t), M=w.ElasticityModel, curve=M.buildCurve(M.getPreset('linear').points);
  const area=node=>node?Number(node.getAttribute('width'))*Number(node.getAttribute('height')):0;
  $('show-why').click();
  for(const [q,step] of [[40,20],[20,10],[70,10],[60,-20],[37.5,-30],[0,5],[95,5]]) {
    change($('sel-q-num'),q);change($('prediction-step'),step,'input');
    const x=M.explainChange(curve,q,q+step), effects=[x.priceEffect,x.quantityEffect];
    const gained=effects.filter(v=>v>0).reduce((a,b)=>a+b,0), givenUp=-effects.filter(v=>v<0).reduce((a,b)=>a+b,0);
    // SVG units per unit of quantity and per dollar: fixed axes on the demand graph, scaled to the move beside the text.
    const scales={graph:3*14,'why-graph':300/(1.3*Math.max(q,q+step))*150/(1.3*Math.max(x.from.p,x.to.p))};
    for(const [id,scale] of Object.entries(scales)) {
      assert.ok(Math.abs(area($(id).querySelector('.strip--gain'))/scale-gained)<1e-6,id+' gained, '+q+' and '+step);
      assert.ok(Math.abs(area($(id).querySelector('.strip--loss'))/scale-givenUp)<1e-6,id+' given up, '+q+' and '+step);
    }
  }
});

test('editing the answer, quantity, change or curve takes the explanation away', t=>{
  const {w,$,change,preset}=boot(t);
  const legend=()=>w.document.querySelectorAll('.change-legend:not([hidden])').length;
  function check() {
    change($('prediction-answer'),'increase');$('check-prediction').click();
    assert.equal($('prediction-why').hidden,false);assert.ok($('graph').querySelector('.strip'));assert.equal(legend(),3);
  }
  function gone(edit) {
    assert.equal($('prediction-why').hidden,true,edit);assert.equal($('graph').querySelector('.strip'),null,edit);
    assert.equal($('tr-graph').querySelector('.move-line'),null,edit);assert.equal(legend(),0,edit);
  }
  check();change($('prediction-answer'),'decrease');gone('answer');
  check();change($('sel-q-num'),'35');gone('quantity');
  check();change($('prediction-step'),'8','input');gone('change');
  check();preset('convex');gone('curve');
  check();$('undo').click();gone('undo');
});

test('Always show why follows the quantity, change and curve without a prediction', t=>{
  const {$,change,preset}=boot(t), heading=()=>$('why-heading').textContent;
  $('show-why').click();change($('prediction-step'),'10','input');
  change($('sel-q'),'20','input');assert.equal(heading(),'Why revenue increases');
  assert.match($('why-calc').textContent,/= 3\.00.*Above 1.*same way as quantity: up/);
  change($('sel-q'),'70','input');assert.equal(heading(),'Why revenue decreases');
  assert.match($('why-calc').textContent,/= 0\.33.*Below 1.*same way as price: down/);
  // The same stretch in the other direction: the effects change sign, the elasticity does not.
  change($('sel-q-num'),'80');change($('prediction-step'),'-10','input');assert.equal(heading(),'Why revenue increases');
  assert.deepEqual(cellsOf($('why-effects')).map(row=>row[2]),['+$70.00','−$20.00','+$50.00']);
  assert.match($('why-calc').textContent,/= 0\.33.*same way as price: up/);
  assert.equal($('prediction-result').hidden,true);
  preset('exact-unit');assert.equal(heading(),'Why revenue stays the same');
  change($('sel-q-num'),'20');assert.equal($('prediction-why').hidden,true,'no move is left at this end of the curve');
  change($('prediction-step'),'10','input');assert.equal($('prediction-why').hidden,false);
  $('show-why').click();assert.equal($('prediction-why').hidden,true);assert.equal($('graph').querySelector('.strip'),null);
});

test('links restore the quantity change and explanation; other links keep the defaults', t=>{
  const first=boot(t);
  first.change(first.$('sel-q-num'),'70');first.change(first.$('prediction-step'),'-12.5','input');first.$('show-why').click();
  const second=boot(t,new URL(first.$('share-link').href).search);
  assert.equal(second.$('prediction-step').value,'-12.5');assert.equal(second.$('show-why').checked,true);
  assert.equal(second.$('why-heading').textContent,first.$('why-heading').textContent);
  for(const query of ['?pts=0:10,100:0&q=40','?step=0','?step=abc','?step=400','?step=','?why=yes']) {
    const {$}=boot(t,query);
    assert.equal($('prediction-step').value,'5',query);assert.equal($('show-why').checked,false,query);assert.equal($('prediction-why').hidden,true,query);
  }
});

test('Inspect the new quantity hides itself and hands keyboard focus to the next prediction', t=>{
  const {w,$,change}=boot(t);change($('prediction-answer'),'increase');$('check-prediction').click();
  $('inspect-prediction').focus();$('inspect-prediction').click();
  assert.equal($('inspect-prediction').hidden,true);
  assert.equal(w.document.activeElement,$('prediction-answer'));assert.equal($('prediction-answer').value,'');
});
