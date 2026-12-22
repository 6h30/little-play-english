// Run with node --test tests/sunny.test.cjs at the root of the repository.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
process.chdir(path.resolve(__dirname, '..'));
global.BE = { S:{level:2,voice:true,volume:.75}, TIPS:{}, save(){}, shuffle:a=>a.slice() };
for(const mod of ['data','engine','gecko','fields','playmat','garden'])require('../'+mod+'.js');
const {Mat:A,Garden:G}=BE, voices=require('../voice/index.json');
function rig(key,quiet=false){
  let clock=0,timers=[],heard=[],calls=[],notes=[];
  const def=G.scene(key);
  function after(ms,fn){timers.push({ms:clock+ms,fn})}
  function advance(n){
    const until=clock+n;
    while(timers.length){
      timers.sort((a,b)=>a.ms-b.ms);
      if(timers[0].ms>until)break;
      const task=timers.shift();clock=task.ms;task.fn();
    }
    clock=until;
  }
  const io={
    after, stop(){}, react(){}, burst(){}, chime(){},soft(){}, canSpeak:()=>!quiet,canHear:()=>!quiet,
    say(str){assert.ok(voices[str.replace(/\.$/,'')],str);heard.push(str)},
    play(id){assert.ok(fs.existsSync('sunny/'+id+'.mp3'));calls.push(id)},
    note(i){notes.push(i)}
  };
  const game=G.session(def,io);
  return {...game,advance,heard,notes,calls,def};
}
test('Existing curriculum, pictures, voices and action frames',()=>{
  assert.equal(BE.WORLDS.length,31);
  assert.equal(Object.keys(BE.ITEMS).length,264);
  for(const p of Object.values(voices))assert.ok(fs.statSync('voice/'+p+'.mp3').size>1000);
  for(const p of Object.values(require('../img/index.json')))assert.ok(fs.existsSync('img/'+p));
  for(const k of Object.keys(BE.GECKO))assert.ok(fs.existsSync('img/tk_'+k+'.webp'));
  for(const [k] of A.entries){
    const d=G.scene(k);assert.equal(d.items.length,6);
    for(const p of A.basics.concat(d.needs))assert.ok(fs.existsSync(p==='mascot'?'sunny/gecko.png':(/^(v_|tk_)/.test(p)?'img/':'sunny/')+p+'.webp'),p);
    for(const it of d.items){
      assert.ok(voices[it.w]&&voices[it.ask],it.w);
      if(it.clip)assert.ok(fs.existsSync('sunny/'+it.clip+'.mp3'));
    }
  }
});
test('Matching hit areas for portrait, landscape, desktop, and compact tablets',()=>{
  for(const [w,h] of [[320,480],[320,568],[360,800],[390,844],[414,896],[568,320],[844,390],[1024,768],[768,1024],[1024,1024],[1366,768],[1440,900],[430,932],[1280,720]]){
    for(const page of [0,1]){
      const m=A.layout(w,h,page);
      assert.equal(m.grid.length,4);
      [...m.grid,...m.tabs,m.hero,...m.dock].forEach(z=>assert.equal(A.hit(m,z.x,z.y),z.id));
      const z=m.hero;assert.equal(A.hit(m,z.x,z.y+Math.min(z.width,z.height)*.32),8);
    }
    const l=G.geometry(w,h);
    for(const [key] of A.entries){
      for(const mode of [0,1,2]){
        if(G.scene(key).field){
          const f=BE.Fields.create(key,{}, {},false);f.resize(w,l.H);
          f.kids().forEach(k=>assert.equal(f.find(k.px,k.py),k));
        }else{
          const r=G.boxes(key,w,l.H,{mode});
          assert.equal(r.length,key==='colours'&&mode===2?3:6);
          r.forEach(b=>assert.ok(b.x>0&&b.x<w&&b.y>0&&b.y<l.H,key));
        }
      }
    }
  }
});
test('Reordering keeps the adventure fixed and recovers from invalid saved positions',()=>{
  const order=A.getOrder([1,1,2,3,4,5,6,7]);assert.equal(order[0],0);
  assert(!A.swap(order,0,8));assert(!A.swap(order,1,-1));
  assert(A.swap(order,0,5));assert.equal(A.getOrder(JSON.parse(JSON.stringify(order)))[0],5);
});
for(const [key] of A.entries){
  test(key+' · explore and stop pending cues',async()=>{
    BE.M.reset();const g=rig(key);g.set(0);
    g.def.items.forEach((it,i)=>{g.touch(i);assert.equal(g.state.title,it.w);if(it.it)assert.equal(BE.M.box(it.it.id),1)});
    const total=g.heard.length;g.close();await Promise.resolve();g.advance(4000);
    assert.equal(g.heard.length,total);assert.equal(g.calls.length,0);
  });
  test(key+' · a hint after two misses, then a clean answer, stamp after three',()=>{
    BE.M.reset();const g=rig(key),s=g.state;g.set(1);
    const a=s.answer,it=g.def.items[a].it;
    g.touch((a+1)%6);g.touch((a+2)%6);assert.equal(s.hint,a);
    g.touch(a);assert.equal(s.count,1);if(it)assert.equal(BE.M.box(it.id),1);
    g.touch(a);assert.equal(s.count,1);g.advance(1405);
    assert.notEqual(s.answer,a);const next=g.def.items[s.answer].it;
    g.touch(s.answer);if(next)assert.equal(BE.M.box(next.id),2);
    g.advance(1410);g.touch(s.answer);assert(s.won);assert(BE.S.matStamps[key]);assert.equal(BE.S.stickers,0);
    g.advance(2505);assert.equal(s.count,0);g.close();
  });
  test(key+' · activity and reward',()=>{
    BE.M.reset();const g=rig(key),s=g.state;g.set(2);
    for(let i=0;i<3;i++){
      if(key==='music'){
        g.advance(7000);assert(!s.showing);assert.equal(s.pattern.length,2+i);
        s.pattern.slice().forEach(g.touch);
      }else if(key==='colours'){
        const pair=[[0,2],[2,4],[4,0]][i];pair.forEach(g.touch);
      }else{
        if(g.def.field)assert.equal(g.calls.at(-1),g.def.items[s.answer].clip);
        g.touch(s.answer);
        if(key==='market'||key==='house')assert.equal(s.bag.length,i+1);
      }
      assert.equal(s.count,i+1);
      if(i<2)g.advance(1400);
    }
    if(!['market','house'].includes(key))assert.equal(BE.M.totals().known,0);
    assert(BE.S.matStamps[key]);g.set(0);g.advance(5000);assert.equal(s.mode,0);assert.equal(s.title,g.def.title);
  });
}
test('Sound off gives a visual clue, no independent vocabulary credit',()=>{
  BE.M.reset();const g=rig('farm',true);g.set(1);assert.equal(g.state.hint,g.state.answer);
  g.touch(g.state.answer);assert.equal(BE.M.totals().known,0);
  g.set(2);assert.equal(g.state.hint,g.state.answer);
});
test('An incorrect mix and an incorrect melody can be retried',()=>{
  const c=rig('colours');c.set(2);c.touch(0);c.touch(4);assert(c.state.locked);c.advance(1150);
  c.touch(2);c.touch(0);assert.equal(c.state.count,1);
  const g=rig('music');g.set(2);g.advance(5000);g.touch(4);assert(g.state.showing);
  g.advance(3000);g.state.pattern.forEach(g.touch);assert.equal(g.state.count,1);
});
test('Native build includes new files and the paywall still gates all play routes',()=>{
  const shell=fs.readFileSync('shell.js','utf8');
  assert.match(shell,/BE\.canPlay\(\(\) => route\(key\)\)/);
  const prep=fs.readFileSync('app/prepare-www.mjs','utf8');
  for(const f of ['sunny','garden.js','fields.js','playmat.js','sunny.css','iap.js'])assert.ok(prep.includes(f));
});
test('Offline shell and ranged playback for saved MP3s',async()=>{
  const ctx={self:{addEventListener(){}},Response};
  vm.runInNewContext(fs.readFileSync('sw.js','utf8')+';this.list=FILES;',ctx);
  for(const f of ctx.list)assert.ok(fs.existsSync(f),f);
  for(const f of fs.readdirSync('sunny'))if(!f.endsWith('.txt'))assert.ok(ctx.list.includes('sunny/'+f));
  const bytes=fs.readFileSync('sunny/cricket.mp3');
  const response=await ctx.partOf(new Response(bytes),'bytes=40-99');
  assert.equal(response.status,206);assert.equal(response.headers.get('Content-Range'),'bytes 40-99/'+bytes.length);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),bytes.subarray(40,100));
});
