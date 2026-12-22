/* Short English games. The same words, photos, timer and progress belong to the
   original app. Animal calls and vehicle sounds are bundled field recordings. */
(function () {
  'use strict';
  const {Mat:A, S, M, Voice, Snd}=BE;
  const {min,max,sin,cos,PI,abs,hypot}=Math;
  const {dot,text,line,pill,star,sprite,gecko,assets}=A;
  const tr=(en,vi)=>S.plang==='vi'?vi:en;
  const INK='#194e44',WHITE='#fff9e9',GOLD='#ffbd19',RED='#e9592b';
  const notes=[261.63,293.66,329.63,349.23,392,440];
  const colours=['#e6443d','#ff8a24','#ffd62d','#4aad63','#388bd8','#8f5abd'];
  const paintWords='red orange yellow green blue purple';
  const definitions={
    farm:['cat dog cow sheep pig rooster','cat dog cow sheep pig rooster','Sounds','Nghe tiếng'],
    street:['car police_car truck train helicopter plane','car police truck train heli jet','Sounds','Nghe tiếng'],
    village:['gecko cricket frog hen bird crow','gecko cricket frog hen chirp crow','Sounds','Nghe tiếng'],
    market:['apple banana watermelon strawberry carrot tomato',null,'Pack','Xếp giỏ'],
    house:['teddy_bear duck fish train apple cat',null,'Tidy up','Dọn nhà'],
    move:['wave jump clap dance sit run',null,'Copy me','Làm theo'],
    colours:[paintWords,null,'Mix','Pha màu'],
    music:[paintWords,null,'Echo','Chơi lại']
  };
  const tips={
    farm:['Make a sound together. Who says “moo”?','Cùng giả tiếng kêu rồi hỏi bé con gì kêu “moo”.'],
    street:['Look out of the window. Is that a car or a truck?','Cùng nhìn ra cửa sổ và gọi tên một chiếc xe.'],
    village:['Close your eyes together. What can you hear outside?','Cùng nhắm mắt, lắng nghe và kể tên âm thanh ngoài nhà.'],
    market:['Put a real piece of fruit in a basket. Name it in English.','Đặt trái cây thật vào giỏ rồi cùng gọi tên bằng tiếng Anh.'],
    house:['Give your child a small basket and ask for one toy at a time.','Đưa bé một chiếc giỏ và nhờ bé cất từng món đồ chơi.'],
    colours:['Try mixing red and yellow paint. What colour appears?','Thử pha màu đỏ và vàng trên giấy. Bé thấy màu gì?'],
    move:['Make room to move. Take turns giving each other a command.','Dọn chỗ trống để hai người cùng làm động tác và đổi vai.'],
    music:['Clap a short rhythm and let your child clap it back. Then swap.','Vỗ một nhịp ngắn cho bé vỗ lại, sau đó đổi vai.']
  };
  for(const [key,[en,vi]] of Object.entries(tips))BE.TIPS['mat_'+key]={en,vi};
  const findItem=(key,w)=>{
    const ids=key==='music'||key==='colours'?['colors']:key==='move'?['actions']:['animals','things','food','fruit','vehicles','zoo'];
    return ids.map(id=>BE.world(id).items.find(it=>it.w===w)).find(Boolean);
  };
  function scene(key){
    const [words,clips,third,thirdVi]=definitions[key], entry=A.entries.find(e=>e[0]===key);
    const items=words.split(' ').map((token,i)=>{
      const w=token.replace('_',' '),it=findItem(key,w);
      return {w,it,clip:clips?.split(' ')[i],cmd:it?.cmd,
        ask:it?.cmd||(it?.wid==='colors'?'Find '+w+'!':'Where is the '+w+'?')};
    });
    const needs=clips?['fields','friends','village','neighbors']:key==='house'?['house_toys']:
      key==='move'?items.map(o=>'tk_'+o.it.art):key==='market'?['v_1f34e','v_1f34c','v_1f349','v_1f353','v_1f955','v_1f345']:[];
    return {key,items,field:!!clips,title:entry[1],needs,labels:[tr('Explore','Khám phá'),tr('Find','Tìm hình'),tr(third,thirdVi)]};
  }

  // The third activity differs by scene. English recognition is scored only on
  // a clean response to an English cue, never on guessing a noise or copying a beat.
  function session(def,io){
    const {key,items,field}=def, palette=key==='colours', music=key==='music';
    const state={mode:0,answer:-1,active:-1,hint:-1,count:0,miss:0,locked:false,
      title:def.title,bag:[],mix:[],pattern:[],cursor:0,showing:false,won:false,
      pulse:0,seconds:0,demonstrating:false};
    const s=state;
    let queue=[],serial=0;
    const later=(ms,fn)=>{const id=serial;io.after(ms,()=>{if(serial===id)fn()})};
    const speak=w=>io.say(w);
    function light(i){
      s.active=i;s.pulse=s.seconds;io.react(i,true);
    }
    function nextIndex(){
      if(!queue.length){
        queue=BE.shuffle([0,1,2,3,4,5]);
        if(queue[0]===s.answer)queue.push(queue.shift());
      }
      return queue.shift();
    }
    function demo(){
      s.showing=true;s.cursor=0;s.active=-1;s.title=tr('Listen…','Nghe nhé…');
      s.pattern.forEach((v,i)=>later(320+i*610,()=>{light(v);io.note(v)}));
      later(420+s.pattern.length*610,()=>{s.showing=false;s.title=tr('Your turn!','Đến lượt bé!');s.active=-1});
    }
    function replay(){
      if(s.locked||s.showing)return;
      if(s.mode===0){
        if(s.active===-1)return speak('Tap each picture to hear it.');
        return touch(s.active);
      }
      const item=items[s.answer];
      if(s.mode===2){
        if(field){
          if(io.canHear())return io.play(item.clip,()=>{s.hint=s.answer});
          s.hint=s.answer;s.title=item.w;return;
        }
        if(music)return demo();
        if(palette)return speak('Make '+item.w+'!');
        if(key==='market'||key==='house'){
          if(!io.canSpeak())s.hint=s.answer;
          return speak('Put the '+item.w+' in the basket.');
        }
        if(key==='move'){light(s.answer);return speak(item.cmd)}
      }
      if(!io.canSpeak())s.hint=s.answer;
      speak(item.ask);
    }
    function round(){
      serial++;io.stop();s.active=-1;s.hint=-1;s.miss=0;s.locked=false;s.won=false;s.showing=false;s.cursor=0;s.mix=[];
      s.answer=nextIndex();s.title=items[s.answer].ask;
      if(s.mode===2){
        if(field)s.title=tr('What do you hear?','Tiếng gì thế?');
        if(key==='market'||key==='house')s.title='Pack the '+items[s.answer].w+'!';
        if(palette){s.answer=[1,3,5][s.count];s.title='Make '+items[s.answer].w+'!'}
        if(music){
          const n=min(5,2+(S.level>=3?1:0)+s.count);
          s.pattern=BE.shuffle([0,1,2,3,4,5]).slice(0,n);
        }
      }
      replay();
    }
    function set(mode){
      serial++;io.stop();queue=[];
      Object.assign(s,{mode,count:0,active:-1,hint:-1,answer:-1,miss:0,bag:[],mix:[],pattern:[],locked:false,showing:false,won:false,title:def.title});
      if(mode===2&&music){
        s.showing=true;s.title=tr('Listen…','Nghe nhé…');speak('Listen and play it back.');
        later(io.canSpeak()?1620:80,round);
      }else if(mode)round();else speak('Tap each picture to hear it.');
    }
    function heard(i){
      const item=items[i];if(item.it)M.heard(item.it.id);
      s.title=item.w;
      if(music){io.note(i);later(230,()=>speak(item.w))}
      else if(field){
        // Keep the call separate from its English name, even on a slow device.
        const id=serial;
        Promise.resolve(speak(item.w)).then(()=>{
          if(id===serial)later(100,()=>io.play(item.clip));
        });
      }else speak(item.w);
    }
    function success(i,grade){
      const item=items[i];s.locked=true;s.hint=-1;s.count++;light(i);
      if(grade&&item.it)M.right(item.it.id,!s.miss&&io.canSpeak());
      if(s.mode===2&&['market','house'].includes(key))s.bag.push(i);
      io.burst(i);io.chime(s.count===3);
      s.title=music&&s.mode===2?tr('Great job!','Giỏi quá!'):item.w+'!';
      if(!(music&&s.mode===2))speak(item.w);
      if(s.count===3){
        s.won=true;
        S.matStamps=S.matStamps||{};S.matStamps[key]=true;BE.save();
        later(950,()=>{s.title=tr('Well done!','Giỏi lắm!');speak('Well done!')});
        later(2500,()=>{s.count=0;s.bag=[];round()});
      }else later(1400,round);
    }
    function tryAgain(i){
      s.miss++;io.react(i,false);io.soft();
      if(s.mode===1&&s.miss===1&&items[s.answer].it&&io.canSpeak())M.wrong(items[s.answer].it.id);
      if(s.miss>=2)s.hint=s.answer;
      replay();
    }
    function touch(i){
      if(s.locked||s.showing||!items[i]||s.bag.includes(i))return;
      serial++;io.stop();
      if(!s.mode){light(i);heard(i);return}
      if(s.mode===2&&music){
        light(i);io.note(i);
        if(i!==s.pattern[s.cursor]){s.miss++;s.cursor=0;demo();return}
        if(++s.cursor===s.pattern.length)success(i,false);
        return;
      }
      if(s.mode===2&&palette){
        if(i%2)return;
        s.mix.push(i);light(i);
        if(s.mix.length===1){speak(items[i].w);s.hint=-1;return}
        const pair=s.mix.slice().sort().join('');
        const result={'02':1,'24':3,'04':5}[pair]??i;
        if(result===s.answer){success(result,false);return}
        s.locked=true;s.title=items[result].w;s.miss++;speak(s.title);
        later(1100,()=>{s.mix=[];s.locked=false;s.active=-1;s.title='Make '+items[s.answer].w+'!';replay()});return;
      }
      if(i===s.answer)success(i,s.mode===1||key==='market'||key==='house');
      else tryAgain(i);
    }
    return {state,set,touch,replay,close(){serial++;io.stop()}};
  }

  function boxes(key,w,h,s){
    const small=w/h<.88,r=[];
    const add=(i,x,y,d,ht=d)=>r.push({i,x,y,width:d,height:ht});
    const grid=(n,wide,tall,top,bottom)=>{
      const cols=small?tall:wide,rows=Math.ceil(n/cols);
      const dx=w/cols,dy=h*(bottom-top)/rows;
      for(let i=0;i<n;i++)add(i,(i%cols+.5)*dx,(top+(Math.floor(i/cols)+.5)*(bottom-top)/rows)*h,min(dx*.82,dy*.88));
    };
    if(key==='house'||key==='market'){
      // Every object owns a compartment. Reserve basket space BEFORE fitting the shelf.
      const pack=s.mode===2,beside=pack&&w/h>1.48;
      let basketW=min(w*.52,h*.403);
      if(beside)basketW=min(w*.24,h*.622);
      const availW=w-(beside?basketW*1.22:0);
      const availH=h-(pack&&!beside?basketW*.692:0);
      const cols=availW/availH<.88?2:3,rows=6/cols;
      const W=min(availW*.917,availH*2.09),H=min(availH*.945,W*1.94);
      const x=(availW-W)/2,y=(availH-H)/2;
      const timber=min(W,H)*.031,cap=H*(key==='market'?.123:.14);
      const dx=(W-2*timber)/cols,dy=(H-cap-timber)/rows;
      const size=min(dx*.737,dy*.733);
      for(let i=0;i<6;i++){
        const row=Math.floor(i/cols),cx=x+timber+(i%cols+.5)*dx;
        add(i,cx,y+cap+(row+.5)*dy+dy*.015,size);
      }
      r.unit={x,y,W,H,cols,rows,dx,dy,cap,timber};
      if(pack)r.basket={x:beside?w-basketW*.61:w/2,y:beside?h*.53:h-basketW*.316,width:basketW,height:basketW*.58};
    }

    if(key==='move')grid(6,3,2,.056,.944);
    if(key==='colours'){
      if(s.mode===2){
        for(let i=0;i<3;i++)add(i*2,w*(.19+i*.31),h*.72,min(w*.25,h*.37));
      }else grid(6,w/h>2.34?6:3,2,.055,.925);
    }
    if(key==='music'){
      const board=min(.917*w,h*1.74),unit=board/6;
      for(let i=0;i<6;i++)add(i,w/2+(i-2.5)*unit,h*.553,unit*.89,min(h*.71,w*.74)*(1-i*.078));
    }

    return r;
  }
  function underlay(c,w,h,k,r){
    c.fillStyle=({house:'#e5f2e9',market:'#e8f4ef',move:'#fff4da',music:'#fff1db',colours:'#e0f2ee'})[k]||WHITE;
    c.fillRect(0,0,w,h);
    if(r.unit){
      const {x,y,W,H,cols,rows,dx,dy,cap,timber:d}=r.unit,house=k==='house';
      const rect=(x,y,w,h,r,fill)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()};
      rect(x,y+cap-d,W,H-cap+d,d,'#d29159');
      rect(x,y+cap-d,W,H-cap+d*.66,d,'#efb873');
      rect(x+d,y+cap,W-2*d,H-cap-d,0,house?'#ffedcf':'#fff7df');
      if(house){
        for(let i=0;i<rows;i++){
          for(let j=0;j<cols;j++){
            rect(x+d+j*dx,y+cap+i*dy,dx,dy,0,(i+j)%2?'#fff3db':'#ffedcf');
          }
        }
        for(let j=1;j<cols;j++){
          rect(x+d+j*dx-d*.45,y+cap,d*.9,H-cap-d,0,'#edb976');
        }
        const mid=x+W*.5;
        c.save();c.beginPath();c.moveTo(x-d,y+cap);c.lineTo(mid,y);c.lineTo(x+W+d,y+cap);c.closePath();
        c.fillStyle='#e67949';c.fill();
        line(c,'#cb5637',d*.88,x-d,y+cap,mid,y,x+W+d,y+cap);
        line(c,'#c8653c',d*.52,x,y+cap,x+W,y+cap);
        dot(c,mid,y+cap*.56,cap*.285,cap*.285,'#fff4d4');
        dot(c,mid,y+cap*.56,cap*.211,cap*.211,'#72b3ae');
        line(c,'#fff4d4',cap*.044,mid-cap*.23,y+cap*.56,mid+cap*.23,y+cap*.56);
        line(c,'#fff4d4',cap*.044,mid,y+cap*.33,mid,y+cap*.78);
        c.restore();
      }else{
        const n=cols===3?13:9,sw=(W+2*d)/n;
        for(let j=0;j<n;j++){
          const l=x-d+sw*j;
          rect(l,y,sw+.22,cap+d*.27,[d*.29,d*.29,sw*.39,sw*.39],j%2?'#fffaf0':'#e9825a');
        }
      }
      for(let j=1;j<rows;j++){
        const rowY=y+cap+dy*j-d*.48;
        rect(x+d*.48,rowY,W-d,d,d*.28,'#d3945d');
        rect(x+d*.48,rowY,W-d,d*.7,d*.2,'#efb976');
      }
    }else if(k==='colours'){
      dot(c,w*.5,h*1.17,w*.84,h*.238,'#cce6b7');
    }
    A.paper(c,w,h,.32);
  }

  function basket(c,p){
    const {x,y,width:a}=p;c.save();c.translate(x,y);c.scale(a/200,a/200);
    c.beginPath();c.arc(0,8,66,PI,2*PI);c.lineWidth=10;c.strokeStyle='#a86434';c.stroke();
    c.beginPath();c.moveTo(-92,-14);c.lineTo(-75,46);c.quadraticCurveTo(0,63,75,46);c.lineTo(92,-14);c.fillStyle='#ca7435';c.fill();c.clip();
    for(let i=-7;i<=7;i++){
      line(c,'#fbb752',8,i*20,-21,i*19+22,60);
      line(c,'#ffc66c',6,i*20,-20,i*19-22,60);
    }
    c.restore();pill(c,x,y-a*.073,a,a*.075,'#ffbf5d','#b2602f');
  }
  function flower(c,x,y,d,co){
    line(c,'#488f54',d*.052,x,y,x-d*.018,y+d*.48);
    dot(c,x+d*.1,y+d*.32,d*.14,d*.055,'#65aa57',-.5);
    dot(c,x-d*.105,y+d*.37,d*.12,d*.053,'#54994b',.41);
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      dot(c,x+cos(a)*d*.22,y+sin(a)*d*.22,d*.185,d*.14,co,a);
    }
    dot(c,x,y,d*.164,d*.164,'#fff3c2');
    for(let j of [-1,1])dot(c,x+d*.064*j,y-d*.024,d*.017,d*.025,'#654520');
    c.beginPath();c.arc(x,y,d*.064,.38,2.76);c.lineWidth=d*.018;c.strokeStyle='#815516';c.stroke();
  }
  function drawObject(c,k,q,x,y,d,t,rest){
    if(k==='house')sprite(c,'house_toys',[4,3,8,5,6,0][q],x,y,d);
    if(k==='market'){
      const im=assets[['v_1f34e','v_1f34c','v_1f349','v_1f353','v_1f955','v_1f345'][q]];
      if(im)c.drawImage(im,x-d*.48,y-d*.48,d*.96,d*.96);
    }
    if(k==='colours')flower(c,x,y,d,colours[q]);
    if(k==='move')gecko(c,['wave','jump','clap','dance','sit','run'][q],x,y,d,t,rest);
  }
  function painted(c,k,w,h,s,r,t,drag,reduce){
    underlay(c,w,h,k,r);
    if(k==='colours'&&s.mode===2){
      const D=min(w*.31,h*.388);
      const found=s.mix.length===2?({'02':1,'24':3,'04':5}[s.mix.slice().sort().join('')]??s.mix[0]):s.mix[0];
      for(const [i,x] of [[0,.21],[1,.79]]){
        dot(c,w*x,h*.27,D*.26,D*.26,WHITE);
        if(s.mix[i]!==undefined)dot(c,w*x,h*.27,D*.22,D*.22,colours[s.mix[i]]);
        else if(s.miss>=2){
          const pair=[[0,2],[2,4],[0,4]][s.count];
          dot(c,w*x,h*.27,D*.153,D*.153,colours[pair?.[i]??0]);
        }
        else text(c,'?',w*x,h*.27,D*.34,'#ce8c5e');
      }
      flower(c,w/2,h*.265,D,colours[found]||'#fffdf4');
      dot(c,w*.5,h*.265,D*.132,D*.132,colours[s.answer]);
    }
    if(k==='music'){
      const a=r[0].width;
      for(let dy of [-.56,.56])pill(c,w/2,r[0].y+dy*r[5].height*.6,a*6.5,a*.24,'#aa713b');
      if(s.mode===2)s.pattern.forEach((v,i)=>dot(c,w*.5+(i-(s.pattern.length-1)/2)*a*.44,h*.088,a*.115,a*.115,i<s.cursor?colours[v]:WHITE));
    }
    for(const b of r){
      const {i,width:d,height:bh}=b;
      if(s.bag.includes(i)||drag?.i===i)continue;
      const age=t-s.pulse,hot=s.active===i&&age<.79,amp=hot&&!reduce?sin(age/.79*PI):0;
      const x=b.x+(s.no===i&&!reduce?sin((t-s.noAt)*39)*max(0,.43-(t-s.noAt))*d*.12:0);
      const y=b.y-(k==='music'?-1:1)*amp*min(bh*.08,d*.09);
      if(hot||s.hint===i||s.mode===2&&k==='move'&&i===s.answer){
        dot(c,x,y,d*.526,bh*.525,'#fffae5b0');
        star(c,x+d*.38,y-bh*.3,d*.115,WHITE);
      }
      if(k==='music'){
        c.beginPath();c.roundRect(x-d*.5,y-bh*.5+d*.083,d,bh,d*.187);c.fillStyle='#995f40';c.fill();
        c.beginPath();c.roundRect(x-d*.5,y-bh*.5,d,bh,d*.187);c.fillStyle=colours[i];c.fill();
        for(let side of [-1,1])dot(c,x,y+side*(bh*.5-d*.206),d*.068,d*.068,'#fff0c9');
        if(hot||s.hint===i){
          c.fillStyle='#fff5cd6a';c.fillRect(x-.46*d,y-.46*bh,d*.92,bh*.92);
          text(c,'♫',x,y,d*.47,WHITE);
        }
      }else{
        if(k==='market'||k==='house')dot(c,x,b.y+.461*d,.336*d,d*.041,'#905f3926');
        drawObject(c,k,i,x,y,d,t,reduce||k==='move'&&s.active!==i);
      }
    }
    if(r.basket){
      const p=r.basket;basket(c,p);
      s.bag.forEach((i,j)=>{
        const from=r[i],q=reduce||j<s.bag.length-1?1:min(1,(t-s.pulse)/.36);
        const u=1-(1-q)**3;
        const x=from.x*(1-u)+(p.x+(j-1)*p.width*.24)*u;
        const y=from.y*(1-u)+(p.y-p.width*.157)*u-sin(q*PI)*p.width*.2;
        drawObject(c,k,i,x,y,from.width*(1-u)+p.width*.218*u,t,true);
      });
      if(!s.bag.length&&!drag){
        const a=p.width*.088;
        line(c,WHITE,a*.277,p.x-a,p.y+a*.6,p.x,p.y+a*1.45,p.x+a,p.y+a*.6);
      }
    }
    if(drag)drawObject(c,k,drag.i,drag.x,drag.y,drag.d,t,true);
  }
  function geometry(w,h){
    const small=min(w,h),top=min(94,max(60,small*.134)),foot=min(94,max(61,small*.155));
    const tab=min((w-14)/3,foot*2.66),fs=min(24,top*.362);
    const header={x:w/2,y:top*.49,width:max(56,min(w-2*(max(44,min(small*.078,60))+21),top*5.6)),height:top*.72};
    const tabs=[0,1,2].map(i=>({x:w/2+(i-1)*tab,y:h-foot/2,width:tab-5,height:max(43,foot*.676)}));
    return {w,h,small,header,tabs,fs,top,foot,H:h-top-foot};
  }
  function bars(c,m,def,s){
    const {w,h,top,foot,header:p,fs}=m;
    c.fillStyle=WHITE;c.fillRect(0,0,w,top);c.fillRect(0,h-foot,w,foot);
    const dy=s.mode===0?0:-top*.067;
    const d=min(p.height*.685,p.width*.185),x=p.x+p.width*.5-d*.55,y=p.y;
    pill(c,p.x,y,p.width,p.height,'#f7eccf');
    dot(c,x,y,d*.5,d*.5,INK);
    c.save();c.translate(x,y);c.scale(d,d);
    c.fillStyle=WHITE;c.beginPath();c.moveTo(-.28,-.11);c.lineTo(-.16,-.11);c.lineTo(-.03,-.24);c.lineTo(-.03,.24);c.lineTo(-.16,.11);c.lineTo(-.28,.11);c.fill();
    for(let r of [.14,.25]){c.beginPath();c.arc(.01,0,r,-.83,.83);c.lineWidth=.052;c.strokeStyle=WHITE;c.stroke()}
    c.restore();
    text(c,s.title,p.x-d*.475,y+dy,fs,INK,p.width-d*1.41);
    if(s.mode)for(let i=0;i<3;i++)dot(c,p.x-d*.475+(i-1)*fs*.56,y+top*.202,fs*.17,fs*.17,i<s.count?RED:'#e3c38b');
    m.tabs.forEach(({x,y,width:a,height:b},i)=>{
      const on=s.mode===i;
      pill(c,x,y,a,b,on?INK:'#f5ecd8',on?'#0c3a31':null);
      const px=min(b*.45,a*.145,23);
      text(c,def.labels[i],x,y+1,px,on?WHITE:INK,a*.91);
    });
    if(s.won){
      const x=w/2,y=m.top+m.H/2,d=min(m.H*.72,w*.56);
      dot(c,x,y,d*.59,d*.59,'#ffedb5');
      c.drawImage(assets.mascot,x-d/2,y-d/2,d,d);
      for(let j of [-1,1])star(c,x+d*.5*j,y-d*.31,d*.161,GOLD);
    }
  }
  function start(api,key){
    const def=scene(key),root=api.root;
    BE.setTip('mat_'+key);
    root.classList.add('sunnyArea');
    const ui=A.layer(root), c=ui.c, controls=ui.controls,reduce=A.reduced();
    const announcement=document.createElement('span');announcement.className='matLive';
    announcement.setAttribute('aria-live','polite');root.appendChild(announcement);
    const audio=new Audio();audio.preload='auto';
    let m,r,field,off,held,drag,game,lastSpeech='',token=0,items=[],tabs=[],speaker,loaded=false;
    const io={
      after:(ms,fn)=>api.timeout(fn,ms),canHear:()=>!S.muted&&S.volume>0,
      canSpeak:()=>S.voice&&!S.muted&&S.volume>0,
      react(i,ok){
        field?.react(i,ok);
        if(!ok){game.state.no=i;game.state.noAt=game.state.seconds}
      },
      stop(){token++;audio.onerror=null;audio.pause();Voice.stop()},
      say(line){return Voice.say(line)},
      play(clip,failed){
        const id=++token;
        if(!io.canHear())return;
        audio.volume=S.volume;audio.src=A.source('sunny/'+clip+'.mp3');
        const fail=()=>{if(token===id)failed?.()};
        audio.onerror=fail;
        audio.play()?.catch(fail);
      },
      note(i){Snd.marimba(notes[i])},soft(){Snd.pop(0)},
      chime(win){if(win)Snd.cheer();else Snd.ding(784)},
      burst(i){
        if(reduce||!r)return;
        const b=r.find(v=>v.i===i),rect=root.getBoundingClientRect();
        BE.FX.burst(rect.left+(b?.x??m.w/2),rect.top+m.top+(b?.y??m.H*.3),{n:18});
      }
    };
    game=session(def,io);
    const s=game.state;
    const stop=()=>{off?.();game.close();ui.stop()};
    api.onCleanup(stop);
    api.on(document,'visibilitychange',()=>{if(document.hidden)io.stop()});
    function update(){
      if(!loaded||!m)return;
      if(field){
        field.resize(m.w,m.H);
        r=field.kids().map((k,i)=>({i,x:k.px,y:k.py,width:k.w,height:k.h}));
      }else r=boxes(key,m.w,m.H,s);
      controls.replaceChildren();
      speaker=ui.button(tr('Hear again','Nghe lại'),m.header,()=>game.replay());
      items=r.map(k=>ui.button(def.items[k.i].w,{...k,y:k.y+m.top},()=>game.touch(k.i)));
      items.forEach((btn,j)=>{btn.dataset.index=String(r[j].i)});
      tabs=m.tabs.map((b,i)=>ui.button(def.labels[i],b,()=>select(i)));
      tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.mode)));
      lastSpeech='';
    }
    function select(i){
      if(!loaded)return;
      clear();
      const focus=controls.contains(document.activeElement);
      Snd.click();game.set(i);update();
      if(focus)tabs[i].focus({preventScroll:true});
    }
    function draw(time,dt){
      if(!m||ui.dead()||!loaded||document.hidden)return;
      s.seconds+=dt;
      c.save();c.translate(0,m.top);c.beginPath();c.rect(0,0,m.w,m.H);c.clip();
      if(s.won){
        c.fillStyle=WHITE;c.fillRect(0,0,m.w,m.H);A.paper(c,m.w,m.H,.34);
      }else if(field){
        field.cue(s.hint);field.step(dt);field.draw();
      }else painted(c,key,m.w,m.H,s,r,s.seconds,drag,reduce);
      c.restore();
      bars(c,m,def,s);
      for(const b of items){
        const index=Number(b.dataset.index);
        if(b.disabled!==s.bag.includes(index))b.disabled=s.bag.includes(index);
      }
      if(s.title!==lastSpeech){
        lastSpeech=s.title;announcement.textContent=lastSpeech;
        speaker.setAttribute('aria-label',lastSpeech+' · '+tr('Hear again','Nghe lại'));
      }
    }
    function spot(e){
      const b=controls.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
      const inside=p=>abs(p.x-x)<p.width*.52&&abs(p.y-y)<=max(23,p.height*.56);
      const tab=m.tabs.findIndex(inside);
      const result={x,y:y-m.top,i:-1,tab,speaker:inside(m.header)};
      if(result.speaker||tab>=0||result.y<0||result.y>m.H)return result;
      if(field){const kid=field.find(x,result.y);result.i=field.kids().indexOf(kid)}
      else {
        let dist=1.07;
        for(const q of r){
          if(s.bag.includes(q.i))continue;
          const a=(x-q.x)/max(22,q.width*.555),b=(result.y-q.y)/max(22,q.height*.56);
          const z=key==='music'?max(abs(a),abs(b)):hypot(a,b);
          if(z<dist){dist=z;result.i=q.i}
        }
      }
      return result;
    }
    function clear(){held=drag=null;field?.up()}
    controls.onpointerdown=e=>{
      if(!loaded||!m||held||e.button!==0)return;
      Snd.unlock();const p=spot(e);
      controls.setPointerCapture(e.pointerId);
      held={...p,id:e.pointerId};
      if(p.i<0)return;
      if(field&&!s.mode){field.hold(p.i,p.x,p.y);game.touch(p.i);held.done=true}
      if(key==='music'){game.touch(p.i);held.done=true}
    };
    controls.onpointermove=e=>{
      if(held?.id!==e.pointerId||held.i<0)return;
      const p=spot(e);
      if(!s.mode&&field)field.move(p.x,p.y);
      if(!s.mode&&key==='music'&&p.i>=0&&p.i!==held.i){held.i=p.i;game.touch(p.i)}
      if(!s.locked&&r.basket&&hypot(held.x-p.x,held.y-p.y)>12){
        drag={i:held.i,x:p.x,y:p.y,d:r[held.i].width};
      }
    };
    controls.onpointerup=e=>{
      if(held?.id!==e.pointerId)return;
      const p=spot(e),q=held,drop=drag;clear();
      if(q.done)return;
      if(drop){
        const b=r.basket;
        if(abs(p.x-b.x)<=b.width*.71&&abs(p.y-b.y)<=b.height*.913)game.touch(q.i);
        return;
      }
      if(q.speaker&&p.speaker)game.replay();
      else if(q.tab>=0&&p.tab===q.tab)select(q.tab);
      else if(q.i>=0&&(q.i===p.i||hypot(q.x-p.x,q.y-p.y)<24))game.touch(q.i);
    };
    controls.onpointercancel=controls.onlostpointercapture=clear;
    async function ready(){
      try{
        await A.load(A.basics.concat(def.needs,'tk_jump'));
        if(ui.dead())return;
        if(def.field)field=BE.Fields.create(key,c,assets,reduce);
        loaded=true;
        off=ui.watch(({w,h})=>{clear();m=geometry(w,h);update()});
        game.set(0);ui.loop(draw);
      }catch(error){
        if(ui.dead())return;
        const b=document.createElement('button');b.className='matRetry';
        b.textContent=tr('Tap to reload pictures','Chạm để tải lại tranh');
        b.onclick=()=>{b.remove();ready()};root.appendChild(b);
      }
    }
    ready();
  }
  BE.Garden={scene,session,geometry,boxes,painted,bars,start};
})();
