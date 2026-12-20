const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('index.html','utf8'),script=html.split('<script>')[1].split('</script>')[0];
const store=new Map();let seq=0;let timers=new Map();
function setup(){
 class Node{constructor(){this.children=[];this.dataset={};this.style={setProperty(){}};this.attrs={};this.hidden=false;this.disabled=false;this._class='';this._text='';this.classList={toggle:(s,v)=>{const a=new Set(this._class.split(' ').filter(Boolean));v===undefined?v=!a.has(s):v;v?a.add(s):a.delete(s);this._class=[...a].join(' ')},add:s=>this.classList.toggle(s,true),remove:s=>this.classList.toggle(s,false)};}set className(s){this._class=s}get className(){return this._class} set textContent(t){this._text=String(t);this.children=[]}get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}set innerHTML(s){this._html=s;this.children=[]}get innerHTML(){return this._html}appendChild(c){this.children.push(c);return c}append(...c){this.children.push(...c)}replaceChildren(...c){this.children=c;this._text=''}setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}addEventListener(){}focus(){}click(){this.onclick?.()}get offsetWidth(){return 100}}
 const nodes={}; for(const m of html.matchAll(/id="([^"]+)"/g)){nodes[m[1]]=new Node();if(new RegExp('id="'+m[1]+'"[^>]* hidden').test(html))nodes[m[1]].hidden=true}
 const modes=['mul','add','sub','div','recite'].map(m=>{let n=new Node();n.dataset.mode=m;return n});
 const document={getElementById:x=>nodes[x],createElement:()=>new Node(),createTextNode:t=>({textContent:t}),querySelectorAll:s=>s==='[data-mode]'?modes:[],addEventListener(){}};
 const c=vm.createContext({document,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},window:{},navigator:{},location:{reload(){}},setTimeout:(f,ms)=>{timers.set(++seq,{f,ms});return seq},clearTimeout:id=>timers.delete(id),console});vm.runInContext(script,c);return {c,nodes,run:s=>vm.runInContext(s,c)}
}
let t=setup();let r=s=>t.run(s);
r('muted=true');
assert.equal(r('activeRank'),1);
r("el('atlasBtn').onclick()");assert.equal(t.nodes.atlasMap.children.length,8);r("el('closeAtlas').onclick()");
r("answer(optionsFor(quizMode,a,b,result).find(x=>x!==result),el('answers').children[0])");
assert.equal(r('Object.keys(reviewQueue.items).length'),1);
r("answer(result,el('answers').children.find(x=>!x.disabled));el('next').onclick()"); 
r("openReview()");for(let i=0;i<2;i++){r("el('reviewOptions').children.find(x=>x.textContent==String(calc(reviewItem[1].m,reviewItem[1].x,reviewItem[1].y,reviewItem[1].rank))).onclick();reviewQuestion()")}
assert.equal(r('Object.keys(reviewQueue.items).length'),0);
r("closeOverlay('review')");
for(let j=1;j<20;j++){
 r("answer(result,el('answers').children[0]);");
 if(j===4){assert.equal(r('exploreFor().pending'),true);t=setup();assert.equal(r('exploreFor().current'),1);assert.equal(t.nodes.arrival.hidden,false);r("el('continue').onclick()");continue}
 r("el('next').onclick()");
 if((j+1)%5===0){assert.equal(t.nodes.flight.hidden,false);assert([...timers.values()].some(x=>x.ms===6000));r("el('skipFlight').onclick();el('continue').onclick()")}
}
assert.equal(r('activeRank'),2);assert.equal(r('exploreFor().flights'),4);assert.equal(r('shipRank()'),2);
for(const m of ['add','sub','div']){r("selectMode('"+m+"');answer(result,el('answers').children[0]);el('next').onclick()");assert.equal(r('activeProgress.done'),1)}
r("selectMode('recite');el('seqStart').onclick()");for(let i=0;i<9;i++)r("answer(result,el('answers').children[0]);el('next').onclick()");assert.equal(t.nodes.recite.hidden,false);
console.log("PASS: atlas, wrong-answer repair, 20-question level-up, six-second timer, skip, reload during pending journey, all modes, recitation, persistence");


assert.equal(r('analytics.days[dateKey()].total'),32); // 20 regular, 3 other arithmetic, 9 table test
assert.equal(r('analytics.days[dateKey()].correct'),31);
assert.equal(r('rewards.energy'),31);
r("openParent()");assert.equal(t.nodes.parent.hidden,false);assert.equal(t.nodes.tableMastery.children.length,8);
const before=store.get('mathStats');
let id=r("addPlayer('Test')");
r("localStorage.setItem(ACTIVE_KEY,JSON.stringify('"+id+"'))");
t=setup();assert.equal(r('total'),0);assert.equal(r('shipRank()'),1);assert.equal(r('rewards.energy'),0);
r("selectMode('mul');answer(result,el('answers').children[0])");assert.equal(r('total'),1);
assert.equal(store.get('mathStats'),before);
const payload=r('exportData()');assert.equal(r('Object.keys(validateBackup(exportData())).length')>0,true);
r("resetPlayer('all','mul')");assert.equal(store.get('mathStats'),before);assert.equal(store.has(id+':mathStats'),false);
t=setup();
r("prefs.leg=15;selectMode('mul');prefs.pass=100");
for(let j=0;j<20;j++){
 r("answer(result,el('answers').children[0]);el('next').onclick()");
 if(j===14||j===19){assert.equal(t.nodes.flight.hidden,false);r("el('skipFlight').onclick();el('continue').onclick()")}
}
assert.equal(r('exploreFor().flights'),2);
assert.equal(r('activeRank'),2);
r("resetPlayer('mode','mul')");assert.equal(r("training.mul"),undefined);assert.equal(r('total'),20);
r("resetPlayer('explore','mul')");assert.equal(JSON.parse(store.get(id+':spaceMathV34Exploration')).visits[0],1);
r("exploration.visits={0:1,1:1,2:1,3:1,4:1,5:1,6:1,7:1};renderBonus();startSpecial(0)");assert.equal(t.nodes.specialMission.hidden,false);
assert.equal(t.nodes.specialOptions.children.length,3);
r("rewards.energy=50;renderBonus();el('gearGrid').children[0].onclick()");assert.equal(r('rewards.energy'),40);assert.equal(r("rewards.equipped.includes('engine')"),true);
console.log('PASS: V3.5 analytics, legacy isolation, backup validation, scoped reset, new player, 15-question flight rules, reward equipment and mission unlocking');
