/* English play mat. Artwork, lettering and paper from Little Play · Sunny Hills. */
(function () {
  'use strict';
  const { min,max,abs,sin,cos,hypot,PI,sqrt } = Math;
  const tau=2*PI, ink='#194f46', cream='#fff9e9', orange='#e45c2c';
  const glyphs={"glyph0":[423,293,142,209,3,4],"glyph1":[556,348,90,140,174,4],"glyph2":[630,317,96,167,345,4],"glyph3":[717,315,93,167,516,4],"glyph4":[807,290,70,192,687,4],"glyph5":[870,345,112,137,858,4],"glyph6":[1008,284,131,203,1029,4],"glyph7":[1128,289,74,194,1200,4],"glyph8":[1191,345,124,126,1371,4],"glyph9":[1289,335,134,195,1542,4],"sub":[558,496,725,106]};
  const toys=[[12,45,351,291],[365,42,313,282],[690,38,266,275],[993,69,287,249],[1315,49,256,266],[34,363,286,256],[390,361,247,247],[667,350,294,264],[972,385,294,227],[1301,338,281,290],[41,669,303,244],[398,638,198,298],[660,652,280,267],[980,671,279,249],[1340,679,217,215]];
  const house=[[120,4,303,329],[562,66,388,250],[1120,4,302,333],[122,384,310,291],[594,351,312,328],[1069,371,371,298],[107,696,310,320],[585,700,356,315],[1050,736,424,248]];
function smoothPath(c,pts){
 const n=pts.length;c.beginPath();c.moveTo(...pts[0]);
 for(let i=0;i<n;i++){
  const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];
  c.bezierCurveTo(b[0]+(d[0]-a[0])*.17,b[1]+(d[1]-a[1])*.17,d[0]-(e[0]-b[0])*.17,d[1]-(e[1]-b[1])*.17,d[0],d[1])
 }
 c.closePath()
}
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
          img.src=source((/^(tk_|v_)/.test(k)?'img/':'sunny/')+k+'.webp');
        });
      }
      return pending[k];
    }));
  }
  const basics=['garden','friends','neighbors','paper','logo','tk_wave'];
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
  // Each island is a soft union of ellipses. Trim its outline against nearby
  // islands in screen coordinates so the paper gaps survive rotation.
  const forms=[
    [195,221,'#94cda8',[125,158,275,348],[263,253,175,219]],
    [214,726,'#93cae8',[147,799,309,359],[165,640,258,242]],
    [566,292,'#ffaf8b',[534,311,224,298],[655,18,219,204]],
    [593,770,'#f5acbc',[590,792,205,231],[486,926,160,155]],
    [1432,224,'#9edbd3',[1458,210,241,291],[1306,18,145,163]],
    [1410,710,'#afaadf',[1398,704,224,251],[1337,991,203,264]],
    [1790,273,'#bad684',[1833,174,260,305],[1816,363,215,251]],
    [1783,782,'#fca581',[1836,802,281,334],[1701,726,151,230]],
    [999,511,'#ffcf57',[1010,482,323,430],[957,699,235,292]]
  ];
  function shapeMap(w,h,port){
    const X=(port?h:w)/2000,Y=(port?w:h)/1000,unit=sqrt(X*Y);
    const transform=(x,y)=>port?[y*Y,x*X]:[x*X,y*Y];
    const soft=(a,b,k)=>min(a,b)-max(0,k-abs(a-b))**2/(4*k);
    const cells=forms.map(([cx,cy,col,...blobs],id)=>{
      const [x,y]=transform(cx,cy);
      const ellipses=blobs.map(([a,b,d,e])=>{
        const [rx,ry]=transform(d,e);return [...transform(a,b),rx,ry,sqrt(rx*ry)];
      });
      function distance(xx,yy){
        let dist=1e9;
        for(const [a,b,rx,ry,k] of ellipses){
          dist=soft(dist,(sqrt(((xx-a)/rx)**2+((yy-b)/ry)**2)-1)*k,unit*104);
        }
        return dist;
      }
      return {x,y,id,col,distance};
    });
    for(const cell of cells){
      const pts=[];
      for(let i=0;i<56;i++){
        const angle=i*tau/56,dx=cos(angle),dy=sin(angle);
        let lo=0,hi=max(w,h);
        for(let j=0;j<13;j++){
          const r=(lo+hi)/2,x=cell.x+r*dx,y=cell.y+r*dy,s=cell.distance(x,y);
          let near=1e9;
          for(const n of cells)if(n!==cell)near=soft(near,n.distance(x,y),unit*85);
          const edge=-soft(-s,(near-s-unit*34)/2,unit*65);
          if(edge>0)hi=r;else lo=r;
        }
        pts.push([cell.x+dx*lo,cell.y+dy*lo]);
      }
      cell.points=pts;
      const reach=(i)=>hypot(pts[i][0]-cell.x,pts[i][1]-cell.y);
      cell.width=min(reach(0),reach(28))*2;
      cell.height=min(reach(14),reach(42))*2;
    }
    return cells;
  }
  function layout(w,h){
    const port=w<h,small=min(w,h);
    const top=min(h*.174,max(52,min(small*.198,118))),foot=min(h*.175,max(58,min(small*.153,102)));
    const pad=min(w*.025,h*.02,17),bH=h-top-foot,bW=min(w-2*pad,bH*3.15);
    const left=(w-bW)/2,grid=shapeMap(bW,bH,port);
    for(const z of grid){
      z.x+=left;z.y+=top;z.points=z.points.map(([x,y])=>[x+left,y+top]);
    }
    const dockWidth=min(w*.965,max(480,foot*9.35));
    const dock=[0,1,2].map(i=>({x:w/2+(i-1)*dockWidth/3,y:h-foot*.485,width:dockWidth*.312,height:min(foot*.68,66)}));
    const logoSize=min(w*.485,top*2.31);
    return {w,h,top,foot,pad,small,grid,dock,logoSize,port,left,bW,bH};
  }
  function backdrop(c,m,alt){
    const {w,h,top,left,grid,logoSize,bW,bH}=m;
    c.fillStyle='#fff9e9';c.fillRect(0,0,w,h);
    wordmark(c,w*.5,top*.47,logoSize);
    for(let side of [-1,1]){
      const x=w/2+side*logoSize*.63;
      if(w*.5-logoSize*.63>108){
        star(c,x,top*.41,top*.106,side>0?'#ec8a6a':'#f7ae33',.23);
        star(c,x+side*top*.15,top*.6,top*.059,'#83b9a4');
      }
    }
    c.save();c.beginPath();c.roundRect(left,top,bW,bH,min(46,bW*.068,bH*.084));c.clip();
    for(const z of grid){
      smoothPath(c,z.points);c.fillStyle=alt?['#85d3c8','#f7c376','#a3d7ed','#e4afd3','#ffad99','#8dc9e2','#b6d687','#edafcd','#ffe082'][z.id]:z.col;c.fill();
    }
    c.restore();paper(c,w,h,.45);
  }
  function ornament(c,x,y,r,kind){
    if(kind===0){for(let i=0;i<6;i++)dot(c,x+cos(i*tau/6)*r*.68,y+sin(i*tau/6)*r*.68,r*.49,r*.43,cream);dot(c,x,y,r*.45,r*.45,'#ffa626')}
    if(kind===1){star(c,x,y,r*1.3,'#fff9e2');star(c,x-r*1.3,y-r,r*.5,'#fff5b3')}
    if(kind===2){for(let i=-1;i<2;i++)line(c,cream,r*.27,x+i*.55*r,y+abs(i)*r*.18,x+i*.98*r,y-(.8-abs(i)*.4)*r)}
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
    const {grid,dock,w,h,small}=m,vi=s.vi;
    for(const z of grid){
      const {x,y,width:a,height:b,id}=z;
      const daily=id===8,active=s.hot===id,held=s.drag?.id===id;
      const d=min(a*.797,b*.744,small*.323),size=max(10,min(a*.161,b*.151,small*.042,27));

      if(s.target===id){
        c.save();smoothPath(c,z.points);c.strokeStyle='#fff4b8';c.lineWidth=6;c.stroke();c.restore();
      }
      c.save();c.translate(x,y);
      if(daily){
        const D=min(a*.795,b*.659),k=min(a*.87,b*.86);
        ornament(c,-D*.421,-D*.31,D*.068,1);ornament(c,D*.42,D*.06,D*.076,1);
        gecko(c,'wave',0,-k*.166+sin(t*2)*D*.012,D,t,s.reduced);
        const pw=min(a*.887,max(104,k*.85)),ph=min(b*.222,pw*.315,small*.096);
        const py=k*.38;
        pill(c,0,py,pw,ph,'#ec5829','#bb4629');
        c.fillStyle='#fff8de';c.beginPath();c.moveTo(-pw*.367,py-ph*.197);c.lineTo(-pw*.367,py+ph*.197);c.lineTo(-pw*.258,py);c.fill();
        text(c,vi?'Hôm nay':'Play today',pw*.104,py+1,ph*.448,'#fffcef',pw*.595);
      }else{
        const target=entries[s.order[id]],turn=sin(t*1.6+id*2.4)*.027;
        const ty=-d*.11;
        if(held)c.globalAlpha=.33;
        const sc=active&&!held?1.055:1;
        sprite(c,target[3],target[4],0,ty+sin(t*2+id)*d*.015,d*sc,d*.91*sc,turn);
        text(c,target[vi?2:1],0,d*.493,size,ink,a*.918);
        ornament(c,(id%2?1:-1)*d*.522,-d*.426,d*.073,id%3);
      }
      c.restore();
    }
    if(s.drag){
      const p=s.drag,z=grid[p.id],d=min(z.width*.88,z.height*.83,small*.37),def=entries[s.order[p.id]];
      sprite(c,def[3],def[4],p.x,p.y,d,d,-.12);
    }
    const labels=vi?['Chủ đề','Trò chơi','Sticker']:['Topics','Games','Stickers'];
    dock.forEach(({x,y,width:a,height:b},i)=>{
      const fs=min(b*.401,a*.137,24);
      pill(c,x,y,a,b,['#d9ecdf','#ffe2cd','#ffecaf'][i],['#b5d9c6','#efbea4','#f4d186'][i]);
      dockIcon(c,i,x-a*.302,y,min(b*.68,a*.229));
      text(c,labels[i],x+a*.105,y+1,fs,ink,a*.55);
      if(i===2&&s.got){
        const k=min(16,b*.255);dot(c,x+a*.417,y-b*.34,k,k,orange);
        text(c,String(s.got),x+a*.417,y-b*.34+1,k*1.15,'#fff');
      }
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
    return {canvas,c,controls,button,position,watch,loop,stop,dead:()=>dispose};
  }
  function hit(m,x,y){
    for(let i=0;i<3;i++){
      const k=m.dock[i];if(abs(x-k.x)<=k.width*.53&&abs(y-k.y)<=max(22,k.height*.57))return i+9;
    }
    if(y<m.top||y>m.h-m.foot)return -1;
    let best=-1,dist=1e9;
    for(const z of m.grid){
      const d=z.distance(x-m.left,y-m.top);
      if(d<dist){best=z.id;dist=d}
    }
    return best;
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
    const ui=layer(root),bg=document.createElement('canvas');
    let m,pressed,unwatch;
    const nav=['daily','map','games','album'];
    const labels=s.vi?['Chơi hôm nay','Tất cả chủ đề','Trò chơi','Sổ sticker']:["Today's adventure",'All topics','Games','Sticker book'];
    function open(id){
      if(id<0||ui.dead())return;
      handlers(id<8?entries[s.order[id]][0]:nav[id-8]);
    }
    function buttons(){
      ui.controls.replaceChildren();
      for(const z of [...m.grid,...m.dock]){
        const i=ui.controls.childElementCount;
        ui.button(i<8?entries[s.order[i]][s.vi?2:1]:labels[i-8],{...z,width:z.width*.86,height:z.height*.87},()=>open(i));
      }
    }
    function size({w,h,dpi}){
      cancel();m=layout(w,h);
      bg.width=ui.canvas.width;bg.height=ui.canvas.height;
      const g=bg.getContext('2d');g.scale(dpi,dpi);backdrop(g,m,S.pal==='lemon');buttons();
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
      Snd.unlock();el.setPointerCapture(e.pointerId);pressed={...p,pid:e.pointerId};s.hot=p.id;
    };
    el.onpointermove=e=>{
      if(!m)return;
      const p=point(e);
      if(!pressed){s.hot=p.id;return}
      if(pressed.pid!==e.pointerId||pressed.id>7)return;
      if(!s.drag&&hypot(p.x-pressed.x,p.y-pressed.y)<max(14,m.small*.046))return;
      s.drag={...p,id:pressed.id};s.target=p.id<8&&p.id!==pressed.id?p.id:-1;
    };
    el.onpointerup=e=>{
      if(!pressed||pressed.pid!==e.pointerId)return;
      const p=point(e),start=pressed,drag=s.drag;cancel();
      if(drag){
        if(swap(s.order,start.id,p.id)){S.matOrder=s.order.slice();BE.save();buttons();Snd.marimba(659)}
        else Snd.pop(1);
      }else if(p.id===start.id||hypot(p.x-start.x,p.y-start.y)<18)open(start.id);
    };
    el.onpointercancel=el.onlostpointercapture=cancel;
    el.onpointerleave=()=>{if(!pressed)s.hot=-1};
    function ready(){
      if(ui.dead())return;
      unwatch=ui.watch(size);
      ui.loop(t=>{
        if(!m||document.hidden)return;
        const c=ui.c;
        c.save();c.resetTransform();c.drawImage(bg,0,0);c.restore();
        paint(c,m,s,s.reduced?0:t);
      });
    }
    Promise.all([load(basics),fonts()]).then(ready,()=>{if(!ui.dead())handlers('fallback')});
    return ()=>{unwatch?.();ui.stop()};
  }
  BE.Mat={assets,source,load,basics,sprite,gecko,text,dot,line,pill,star,paper,layout,backdrop,paint,layer,hit,getOrder,swap,mount,reduced,entries};
})();
