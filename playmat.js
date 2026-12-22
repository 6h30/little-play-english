/* English play mat. Artwork, lettering and paper from Little Play · Sunny Hills. */
(function () {
  'use strict';
  const { min,max,abs,sin,cos,hypot,PI,sqrt } = Math;
  const tau=2*PI, ink='#194f46', cream='#fff9e9', orange='#e45c2c';
  const glyphs={"glyph0":[423,293,142,209,3,4],"glyph1":[556,348,90,140,174,4],"glyph2":[630,317,96,167,345,4],"glyph3":[717,315,93,167,516,4],"glyph4":[807,290,70,192,687,4],"glyph5":[870,345,112,137,858,4],"glyph6":[1008,284,131,203,1029,4],"glyph7":[1128,289,74,194,1200,4],"glyph8":[1191,345,124,126,1371,4],"glyph9":[1289,335,134,195,1542,4],"sub":[558,496,725,106]};
  const toys=[[12,45,351,291],[365,42,313,282],[690,38,266,275],[993,69,287,249],[1315,49,256,266],[34,363,286,256],[390,361,247,247],[667,350,294,264],[972,385,294,227],[1301,338,281,290],[41,669,303,244],[398,638,198,298],[660,652,280,267],[980,671,279,249],[1340,679,217,215]];
  const house=[[120,4,303,329],[562,66,388,250],[1120,4,302,333],[122,384,310,291],[594,351,312,328],[1069,371,371,298],[107,696,310,320],[585,700,356,315],[1050,736,424,248]];

  const entries=[
    ['farm','Farm','Nông trại','friends',2],
    ['street','On the go','Xe cộ','garden',10],
    ['market','Market','Đi chợ','garden',8],
    ['colours','Colours','Màu sắc','garden',11],
    ['house','My home','Nhà bé','garden',1],
    ['music','Music','Âm nhạc','garden',3],
    ['village','Countryside','Đồng quê','neighbors',14],
    ['move',"Let's move",'Vận động','garden',13]
  ];
  const assets={}, pending={};
  const source=path=>BE.asset?BE.asset(path):path;
  function load(keys) {
    return Promise.all(keys.map(k=>{
      if(!pending[k]){
        const img=new Image();
        pending[k]=new Promise((yes,no)=>{
          img.onload=()=>{assets[k]=img;yes(img)};
          img.onerror=()=>{delete pending[k];no(new Error(k))};
          img.src=source(k==='mascot'?'sunny/gecko.png':(/^(tk_|v_)/.test(k)?'img/':'sunny/')+k+'.webp');
        });
      }
      return pending[k];
    }));
  }
  const basics=['garden','friends','neighbors','paper','logo','mascot'];
  function sprite(c,id,i,x,y,w,h=w,turn=0){
    const image=assets[id]; if(!image)return;
    const crop=id==='garden'?toys[i]:id==='house_toys'?house[i]:BE.Fields.clips[i];
    const sc=min(w/crop[2],h/crop[3]),a=sc*crop[2],b=sc*crop[3];
    c.save();c.translate(x,y);c.rotate(turn);c.drawImage(image,...crop,-a/2,-b/2,a,b);c.restore();
  }
  function gecko(c,key,x,y,d,t,rest=false){
    const strip=assets['tk_'+key],g=BE.GECKO[key]; if(!strip)return;
    let frame=g.rest;
    if(rest&&key==='run')frame=1;
    if(!rest){
      let time=(t*1000)%g.seq.reduce((a,f)=>a+f[1],0);
      for(const part of g.seq){if(time<part[1]){frame=part[0];break} time-=part[1]}
    }
    const s=strip.height;c.drawImage(strip,s*frame,0,s,s,x-d/2,y-d/2,d,d);
  }
  function text(c,word,x,y,px,color=ink,limit=1000,story=false){
    c.save();c.textAlign='center';c.textBaseline='middle';
    c.font=(story?'italic 700 ':'700 ')+px+'px '+(story?'Story, Georgia':'Round, Quicksand')+', sans-serif';
    c.fillStyle=color;c.fillText(word,x,y,limit);c.restore();
  }
  function dot(c,x,y,rx,ry,fill,r=0){
    c.beginPath();c.ellipse(x,y,max(.01,rx),max(.01,ry),r,0,tau);c.fillStyle=fill;c.fill();
  }
  function line(c,color,width,...coords){
    c.beginPath();c.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function pill(c,x,y,w,h,col,shadow){
    if(shadow)pill(c,x,y+h*.075,w,h,shadow);
    c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,h*.48);c.fill();
  }
  function star(c,x,y,r,col,turn=0){
    c.save();c.translate(x,y);c.rotate(turn);c.scale(r,r);c.beginPath();c.moveTo(0,-1);
    c.quadraticCurveTo(.1,-.11,1,0);c.quadraticCurveTo(.1,.11,0,1);c.quadraticCurveTo(-.1,.11,-1,0);c.quadraticCurveTo(-.1,-.11,0,-1);
    c.fillStyle=col;c.fill();c.restore();
  }
  function paper(c,w,h,alpha=.26){
    if(!assets.paper)return;
    c.save();c.globalCompositeOperation='multiply';c.globalAlpha=alpha;
    c.fillStyle=c.createPattern(assets.paper,'repeat');c.fillRect(0,0,w,h);c.restore();
  }
  function wordmark(c,x,y,w){
    c.save();c.translate(x,y);c.scale(w/1000,w/1000);
    for(let i=0;i<10;i++){
      const [a,b,d,h,l,t]=glyphs['glyph'+i];c.drawImage(assets.logo,l,t,d,h,a-923,b-451,d,h);
    }
    text(c,'English',0,116,143,ink,588,true);
    for(const f of [-1,1]){
      line(c,'#ffb31e',17,257*f,117,345*f,102);
      line(c,'#ffb31e',12,276*f,145,319*f,153);
    }
    c.restore();
  }
  // The same geometry drives the artwork, the focus rectangles and pointer input.
  // Keep the first four outdoor toys and the four indoor toys in separate spreads.
  const groups=[[0,1,2,6],[3,4,5,7]];
  let currentPage=0;
  function layout(w,h,page=currentPage){
    const small=min(w,h),port=w<h*.96||w<510&&w<h*1.22;
    const top=min(122,max(58,min(small*.207,h*.17))),foot=min(90,max(54,small*.148));
    const pad=min(36,max(10,small*.04)),gap=min(24,max(9,small*.027));
    const bH=max(8,h-top-foot-gap*.6),bW=min(w-2*pad,port?bH*.98:bH*2.86,1320);
    const left=(w-bW)/2;
    const box=(id,x,y,width,height)=>({id,x,y,width,height});
    const hw=port?bW:bW*.395,hh=port?min(bH*.318,bW*.57):bH;
    const hero=box(8,left+hw/2,top+hh/2,hw,hh);
    const offsetX=port?left:left+hw+gap*1.24,offsetY=port?top+hh+gap:top;
    const tw=bW-(offsetX-left),th=bH-(offsetY-top);
    const rowH=min(62,max(43,min(th*.177,small*.121))),tabW=min(tw*.5,rowH*3.54);
    const tabs=[0,1].map(i=>box(12+i,offsetX+tw/2+(i-.5)*tabW,offsetY+rowH/2,tabW,rowH));
    const tileW=(tw-gap)/2,tileH=(th-rowH-2*gap)/2;
    const grid=groups[page].map((id,i)=>box(id,offsetX+tileW/2+i%2*(tileW+gap),
      offsetY+rowH+gap+tileH/2+Math.floor(i/2)*(tileH+gap),tileW,tileH));
    const dw=min(w-pad*1.25,foot*9.8,810)/3;
    const dock=[0,1,2].map(i=>box(9+i,w/2+(i-1)*dw,h-foot*.49,dw*.96,foot*.88));
    const logoSize=min(w*.48,top*2.17);
    return {w,h,top,foot,pad,small,grid,dock,tabs,hero,logoSize,port,left,bW,bH,page};
  }
  function panel(c,z,colour){
    const {x,y,width:a,height:b}=z,r=min(a,b)*.17;
    c.beginPath();
    c.roundRect(x-a/2,y-b/2,a,b,[r*1.16,r*.83,r*1.18,r*.85]);
    c.fillStyle=colour;c.fill();
  }
  const tints=['#d2e9c9','#d1e7f6','#ffdfc5','#fae1a3','#c9eae1','#e2dff6','#f7e5ac','#ffd9cf'];
  function backdrop(c,m,alt,order=getOrder()){
    const {w,h,top,grid,logoSize,hero:z,port}=m;
    c.fillStyle=cream;c.fillRect(0,0,w,h);
    wordmark(c,w*.5,top*.467,logoSize);
    c.save();panel(c,z,'#ffe9bd');c.clip();
    const pic=assets.pocket_land;
    if(pic){
      const sw=pic.width-4,sh=pic.height/3-4;
      const scale=max(z.width/sw,z.height/sh);
      const a=z.width/scale,b=z.height/scale;
      c.drawImage(pic,2+(sw-a)*.5,2+(sh-b)*.54,a,b,z.x-z.width/2,z.y-z.height/2,z.width,z.height);
    }
    c.restore();
    for(const k of grid){
      const i=order[k.id];
      panel(c,k,alt?['#caebdb','#ffe6b4','#fbd7de','#d8eec5','#ffdcd2','#d4e9fc','#eeebbe','#f7d7e7'][i]:tints[i]);
    }
    paper(c,w,h,.28);
  }

  function dockIcon(c,i,x,y,d){
    c.save();c.translate(x,y);c.scale(d/40,d/40);c.rotate([-.12,.1,-.12][i]);
    if(i===0){
      for(let j=-1;j<=1;j++){
        c.beginPath();const l=j*11-5,b=j===0?-3:3;
        c.moveTo(l,-13+b);c.lineTo(l+11,-13-b);c.lineTo(l+11,14-b);c.lineTo(l,14+b);c.fillStyle=['#4d9d78','#ffe198','#89b97b'][j+1];c.fill();
      }
      line(c,'#df532f',3,-10,6,-6,10,7,-4);dot(c,8,-6,6,6,'#ec6540');dot(c,8,-6,2.4,2.4,cream);
    }else if(i===1){
      c.beginPath();c.roundRect(-17,-16,34,32,9);c.fillStyle='#e75c34';c.fill();
      for(const [a,b] of [[-9,-8],[9,-8],[0,0],[-9,8],[9,8]])dot(c,a,b,3,3,cream);
    }else{
      for(let j=0;j<5;j++)dot(c,cos(j*tau/5-1.54)*10,sin(j*tau/5-1.54)*10,9,9,'#ffbb1d');
      dot(c,0,0,12,12,'#ffbc15');dot(c,-5,-2,1.7,2.2,'#674613');dot(c,5,-2,1.7,2.2,'#674613');
      c.beginPath();c.arc(0,0,5,.42,2.72);c.strokeStyle='#674613';c.lineWidth=1.8;c.stroke();
    }
    c.restore();
  }
  function paint(c,m,s,t){
    const {grid,dock,tabs,hero:z,port,small}=m,vi=s.vi;
    const {width:a,height:b,x,y}=z;
    const wide=port||a>b*1.55;
    const D=wide?min(.426*a,.865*b):min(a*.76,b*.59);
    const pw=wide?min(a*.47,b*1.67):min(a*.80,b*.79,310);
    const ph=min(pw*.331,wide?b*.53:b*.19,78);
    const px=x+(wide?a*.194:0),py=y+(wide?0:b*.287);
    const gx=x-(wide?.263*a:0),gy=wide?y:y+b*.15-D*.435;
    dot(c,gx,gy+D*.434,D*.238,D*.033,'#88723344');
    c.drawImage(assets.mascot,gx-D/2,gy-D/2,D,D);
    pill(c,px,py,pw,ph,s.hot===8?'#c34520':'#e35225','#ae3a1b');
    c.save();c.translate(px,py);
    c.fillStyle=cream;c.beginPath();c.moveTo(-pw*.379,-ph*.165);c.lineTo(-pw*.379,ph*.165);c.lineTo(-pw*.379+ph*.255,0);c.fill();
    text(c,vi?'Chơi hôm nay':'Play today',pw*.079,1,min(ph*.43,pw*.128),cream,pw*.65);
    c.restore();
    const cap=tabs[0],r=cap.height;
    pill(c,cap.x+cap.width/2,cap.y,cap.width*2,r,'#f2ead6');
    tabs.forEach((v,i)=>{
      const on=m.page===i;
      if(on)pill(c,v.x,v.y,v.width-4,r-5,ink);
      const k=min(r*.52,v.width*.198),x=v.x-v.width*.30,y=v.y;
      c.save();c.translate(x,y);c.scale(k,k);
      if(!i){
        dot(c,0,0,.259,.259,'#ffbf37');
        for(let j=0;j<8;j++){c.rotate(PI/4);line(c,'#ffb731',.075,0,-.379,0,-.48)}
      }else{
        c.fillStyle=on?'#fff2cc':'#fffcf0';c.fillRect(-.315,-.11,.63,.488);
        c.fillStyle='#ea7542';c.beginPath();c.moveTo(-.48,-.05);c.lineTo(0,-.48);c.lineTo(.48,-.05);c.fill();
        c.fillStyle=ink;c.fillRect(-.088,.091,.176,.287);
      }
      c.restore();
      text(c,(vi?['Ngoài trời','Trong nhà']:['Outside','Inside'])[i],v.x+v.width*.085,v.y+1,min(r*.41,v.width*.132,23),on?cream:ink,v.width*.608);
    });
    for(const z of grid){
      const {x,y,width:w,height:h,id}=z,entry=entries[s.order[id]];
      const fs=max(12,min(27,small*.049,h*.178,w*.142));
      const side=h<97&&w/h>1.63;
      const room=h-fs*1.6;
      const d=side?min(w*.37,h*.75):min(w*.72,room*.81);
      c.save();
      if(s.hot===id||s.target===id){
        panel(c,z,'#ffffff40');c.lineWidth=min(4,h*.035);c.strokeStyle='#4b8d74';c.stroke();
      }
      if(s.drag?.id===id)c.globalAlpha=.25;
      sprite(c,entry[3],entry[4],x-(side?w*.263:0),y-(side?0:fs*.82),d,d);
      text(c,entry[vi?2:1],x+(side?w*.186:0),y+(side?0:h*.5-fs*1.05),fs,ink,w*(side?.52:.868));
      c.restore();
    }
    if(s.drag){
      const p=s.drag,k=grid.find(v=>v.id===p.id),d=min(k.width,k.height)*.58,def=entries[s.order[p.id]];
      sprite(c,def[3],def[4],p.x,p.y,d,d,-.06);
    }
    const labels=vi?['Chủ đề','Trò chơi','Sticker']:['Topics','Games','Stickers'];
    dock.forEach(({x,y,width:a,height:b},i)=>{
      const fs=min(23,b*.356,a*.139),d=min(b*.59,a*.255);
      if(i)line(c,'#e4d9bc',1.4,x-a*.522,y-b*.204,x-a*.522,y+b*.204);
      dockIcon(c,i,x-a*.30,y,d);
      text(c,labels[i],x+a*.098,y+1,fs,ink,a*.56);
      if(i===2&&s.got)dot(c,x-a*.30+d*.38,y-d*.35,d*.113,d*.113,orange);
    });
  }

  // Overlay real buttons for focus, screen readers and keyboard input.
  function layer(root){
    const canvas=document.createElement('canvas'), controls=document.createElement('div');
    canvas.setAttribute('aria-hidden','true');canvas.className='matCanvas';controls.className='matControls';
    root.replaceChildren(canvas,controls);
    const c=canvas.getContext('2d',{alpha:false});
    let dispose=false,raf=0;
    function resize(){
      const {width:w,height:h}=root.getBoundingClientRect();
      const dpi=min(2,window.devicePixelRatio||1,2200/max(w,h,1));
      canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);
      c.setTransform(dpi,0,0,dpi,0,0);
      return {w,h,dpi};
    }
    function button(label,box,fn){
      const b=document.createElement('button');b.className='matHit';b.type='button';
      b.setAttribute('aria-label',label);
      b.addEventListener('click',e=>{if(!e.detail)fn()});
      controls.appendChild(b);position(b,box);return b;
    }
    function position(b,{x,y,width,height}){
      Object.assign(b.style,{left:x-width*.5+'px',top:y-height*.5+'px',width:width+'px',height:height+'px'});
    }
    function watch(fn){
      const o=new ResizeObserver(()=>{if(!dispose&&root.clientWidth)fn(resize())});
      o.observe(root);return ()=>o.disconnect();
    }
    function loop(draw){
      let prev=0;
      function frame(ms){
        if(dispose)return;
        if(ms-prev>=32){draw(ms*.001,min((ms-prev)*.001,.08));prev=ms}
        raf=requestAnimationFrame(frame);
      }
      raf=requestAnimationFrame(frame);
    }
    function stop(){dispose=true;cancelAnimationFrame(raf)}
    return {canvas,c,controls,button,position,resize,watch,loop,stop,dead:()=>dispose};
  }
  function hit(m,x,y){
    for(const z of [...m.grid,...m.tabs,m.hero,...m.dock]){
      if(abs(x-z.x)<=z.width*.5&&abs(y-z.y)<=z.height*.5)return z.id;
    }
    return -1;
  }
  function getOrder(arr){
    return Array.isArray(arr)&&arr.length===8&&new Set(arr).size===8&&arr.every(n=>Number.isInteger(n)&&entries[n])?arr.slice():entries.map((_,i)=>i);
  }
  function swap(order,from,to){
    if(from<0||to<0||from>7||to>7||from===to)return false;
    [order[from],order[to]]=[order[to],order[from]];return true;
  }
  const reduced=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fonts=()=>Promise.allSettled([document.fonts.load('700 21px Round'),document.fonts.load('italic 700 28px Story')]);
  function mount(root,handlers){
    const {S,Snd}=BE, s={vi:S.plang==='vi',order:getOrder(S.matOrder),got:min(24,S.stickers)+Object.keys(S.matStamps||{}).length,hot:-1,target:-1,reduced:reduced()};
    // Respect the saved order within each group, including older eight-tile layouts.
    const saved=s.order.slice();
    for(const group of groups){
      const sorted=saved.filter(i=>group.includes(i));
      group.forEach((id,index)=>s.order[id]=sorted[index]);
    }
    const ui=layer(root),bg=document.createElement('canvas');
    let m,pressed,unwatch,revision=0;
    const nav=['daily','map','games','album'];
    const labels=s.vi?['Chơi hôm nay','Tất cả chủ đề','Trò chơi','Sổ sticker']:["Today's adventure",'All topics','Games','Sticker book'];
    function open(id){
      if(id<0||ui.dead())return;
      if(id>=12){
        if(m.page===id-12)return;
        const focused=ui.controls.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
        currentPage=id-12;
        Snd.click();size(ui.resize());
        if(focused)ui.controls.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
        return;
      }
      handlers(id<8?entries[s.order[id]][0]:nav[id-8]);
    }
    function buttons(){
      ui.controls.replaceChildren();
      const pages=s.vi?['Ngoài trời','Trong nhà']:['Outside','Inside'];
      for(const z of [m.hero,...m.tabs,...m.grid,...m.dock]){
        const i=z.id;
        const label=i<8?entries[s.order[i]][s.vi?2:1]:i<12?labels[i-8]:pages[i-12];
        const b=ui.button(label,z,()=>open(i));
        if(i>=12)b.setAttribute('aria-pressed',String(i===m.page+12));
        b.dataset.scene=i<8?entries[s.order[i]][0]:i<12?nav[i-8]:['outside','inside'][i-12];
      }
    }
    function size({w,h,dpi}){
      cancel();m=layout(w,h);m.revision=++revision;
      bg.width=ui.canvas.width;bg.height=ui.canvas.height;
      const g=bg.getContext('2d');g.scale(dpi,dpi);backdrop(g,m,S.pal==='lemon',s.order);buttons();
    }
    function point(e){
      const rect=root.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
      return {x,y,id:m?hit(m,x,y):-1};
    }
    function cancel(){pressed=null;s.drag=null;s.hot=s.target=-1}
    const el=ui.controls;
    el.onpointerdown=e=>{
      if(pressed||!m||e.button!==0)return;
      const p=point(e);if(p.id<0)return;
      Snd.unlock();el.setPointerCapture(e.pointerId);pressed={...p,pid:e.pointerId,at:e.timeStamp};s.hot=p.id;
    };
    el.onpointermove=e=>{
      if(!m)return;
      const p=point(e);
      if(!pressed){s.hot=p.id;return}
      if(pressed.pid!==e.pointerId||pressed.id>7)return;
      if(!s.drag&&hypot(p.x-pressed.x,p.y-pressed.y)<max(14,m.small*.046))return;
      if(!s.drag&&e.timeStamp-pressed.at<280){pressed.swipe=true;return}
      if(pressed.swipe)return;
      s.drag={...p,id:pressed.id};s.target=p.id<8&&p.id!==pressed.id?p.id:-1;
    };
    el.onpointerup=e=>{
      if(!pressed||pressed.pid!==e.pointerId)return;
      const p=point(e),start=pressed,drag=s.drag;cancel();
      if(start.swipe){
        const delta=p.x-start.x;
        if(abs(delta)>max(34,m.small*.12)&&abs(delta)>abs(p.y-start.y)*1.35)open(delta<0?13:12);
      }else if(drag){
        if(swap(s.order,start.id,p.id)){S.matOrder=s.order.slice();BE.save();size(ui.resize());Snd.marimba(659)}
        else Snd.pop(1);
      }else if(p.id===start.id||hypot(p.x-start.x,p.y-start.y)<18)open(start.id);
    };
    el.onpointercancel=el.onlostpointercapture=cancel;
    el.onpointerleave=()=>{if(!pressed)s.hot=-1};
    function ready(){
      if(ui.dead())return;
      unwatch=ui.watch(size);
      let prev='';
      ui.loop(t=>{
        if(!m||document.hidden)return;
        const key=[m.revision,m.w,m.h,m.page,s.hot,s.target,s.drag?.x,s.drag?.y,s.order].join(':');
        if(prev===key)return;prev=key;
        const c=ui.c;
        c.save();c.resetTransform();c.drawImage(bg,0,0);c.restore();
        paint(c,m,s,s.reduced?0:t);
      });
    }
    Promise.all([load(basics),fonts(),load(['pocket_land']).catch(()=>{})]).then(ready,()=>{if(!ui.dead())handlers('fallback')});
    return ()=>{unwatch?.();ui.stop()};
  }
  BE.Mat={assets,source,load,basics,sprite,gecko,text,dot,line,pill,star,paper,layout,backdrop,paint,layer,hit,getOrder,swap,mount,reduced,entries};
})();
