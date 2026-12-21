/* Little Play · Sunny Hills — farm, street and countryside animation. */
(function(){
"use strict";
const clips=[[26,46,324,321],[392,46,308,325],[721,38,365,333],[8,411,342,319],[379,408,320,320],[718,392,343,343],[0,785,350,258],[351,762,355,279],[710,775,376,265],[6,1100,344,297],[354,1098,336,297],[705,1112,381,270],[39,82,431,382],[579,79,411,366],[1081,95,410,354],[48,558,396,416],[555,605,396,357],[1053,581,450,389]];
const {max,min,sin,cos,abs,PI,exp,round,hypot}=Math;
const sat=(x,a=0,b=1)=>max(a,min(b,x));
const duration=[1.10,1.25,2.12,2.45,1.48,2.11,1.98,2.92,2.76,3.12,3.2,3.76,1.70,2.80,3.44,1.89,2.35,1.88];
const cream='#fff9e7',rust='#dc5827',green='#136652',honey='#ffba1a',tau=2*PI;
function create(mode,c,art,reduce) {
 const village=mode==='village',zoo=mode!=='street',base=village?12:zoo?0:6;
 let w,h,v,small,kids=[],clock=0,held=null,hint=-1;
 function resize(W,H){
  w=W;h=H;small=W/H<1.05;
  v=min(w/(small?685:1270),h/(small?968:720));
  held=null;
  const farm=small?
   [[.249,.458,188],[.744,.453,195],[.758,.686,223],[.242,.686,209],[.31,.911,196],[.714,.916,196]]:
   [[.17,.537,173],[.337,.837,198],[.484,.525,237],[.79,.511,201],[.628,.85,196],[.873,.794,163]];
  const street=small?
   [[.166,.64,198],[.485,.64,205],[.824,.64,216],[.62,.854,260],[.227,.32,228],[.766,.292,244]]:
   [[.179,.642,216],[.492,.642,235],[.807,.642,252],[.572,.89,216],[.162,.306,214],[.824,.292,238]];
  const rural=small?
   [[.244,.653,214],[.244,.91,189],[.741,.899,222],[.748,.655,194],[.251,.398,168],[.743,.398,185]]:
   [[.154,.695,208],[.373,.91,177],[.797,.91,214],[.502,.695,178],[.245,.39,145],[.788,.39,166]];
  kids=(village?rural:zoo?farm:street).map(([x,y,size],n)=>{
   let i=n+base,b=clips[i],width=size*v,hh=width*b[3]/b[2];
   let fy=y*h;if(!zoo&&i===9)fy=h*.897;
   return {i,x:x*w,y:fy,ox:x*w,oy:fy,w:width,h:hh,px:x*w,py:fy-hh/2,start:-100,no:-100,dx:0,dy:0}
  });

 }
 function dot(x,y,a,b,col,angle=0){
  c.beginPath();c.ellipse(x,y,max(.01,a),max(.01,b),angle,0,tau);c.fillStyle=col;c.fill()
 }
 function path(pts,col,d=0){
  c.beginPath();c.moveTo(...pts[0]);for(let j=1;j<pts.length;j++){
   let q=pts[j];if(q.length===2)c.lineTo(...q);else c.quadraticCurveTo(...q)
  }
  if(d){c.lineCap='round';c.strokeStyle=col;c.lineWidth=d;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function rect(x,y,a,b,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()}
 function star(x,y,r,col){
  path([[x,y-r],[x+r*.11,y-r*.13,x+r*.88,y],[x+r*.1,y+r*.12,x,y+r],[x-r*.1,y+r*.1,x-r*.88,y],[x-r*.12,y-r*.11,x,y-r]],col)
 }
 function show(i,x,y,width,tilt=0,flip=false){
  let p=clips[i],hh=p[3]/p[2]*width;
  c.save();c.translate(x,y);c.rotate(tilt);if(flip)c.scale(-1,1);
  c.drawImage(art.friends,...p,-width/2,-hh/2,width,hh);c.restore()
 }
 function find(x,y){
  let best=1.06,p=null;
  for(const k of kids){
   const d=hypot((x-k.px)/(k.w*.565),(y-k.py)/(k.h*.58));
   if(d<best){best=d;p=k}
  }
  if(!p&&!zoo&&abs(y-h*.823)<h*.072&&x<kids[3].px&&x>kids[3].px-kids[3].w*1.95)p=kids[3];
  return p
 }
 function move(x,y){
  if(!held)return;const {k,x:a,y:b}=held;
  if(!held.moved&&hypot(x-a,y-b)<7*v)return;
  held.moved=true;k.x=sat(k.ox+x-a,k.w*.54,w-k.w*.54);
  if(zoo||k.i>=10)k.y=sat(k.oy+y-b,zoo?max(k.h+h*.14,h*.4):h*.175,zoo?h*.924:h*.411)
 }
 function up(){held=null}
 function step(dt){
  dt=min(dt,.06);clock+=dt;
  for(const k of kids)if(!held||held.k!==k){
   let q=reduce?1:1-exp(-dt*7);k.x+=q*(k.ox-k.x);k.y+=q*(k.oy-k.y)
  }
 }
 function rail(){
  const y=h*.901;
  c.fillStyle='#9c8f778c';c.fillRect(0,y-11*v,w,26*v);
  for(let j=-1;j<w/(38*v);j++)rect(j*38*v,y-12*v,18*v,29*v,3*v,'#986648');
  for(let i of [-1,1]){c.fillStyle='#635241';c.fillRect(0,y+i*7*v,w,6*v);c.fillStyle='#ead6ac';c.fillRect(0,y+i*7*v,w,1.7*v)}
 }
 function coach(k,x,y){
  const b=k.w,flip=small?1:2;
  for(let i=1;i<=flip;i++){
   const xx=x-b*(.80+(i-1)*.72),s=b*.638,ht=s*.41;
   rect(xx+s*.38,y-s*.214,s*.31,s*.074,3*v,'#6e492b');
   dot(xx-s*.29,y-s*.099,s*.103,s*.103,'#543b1f');dot(xx+s*.29,y-s*.099,s*.103,s*.103,'#543b1f');
   for(let j of [-1,1])dot(xx+s*.29*j,y-s*.099,s*.05,s*.05,'#fcb930');
   show(i===1?0:4,xx,y-ht*1.58,s*.64,.036*sin(clock*2.3+i));
   rect(xx-s*.5,y-ht*1.34,s,ht,s*.084,i===1?'#168c82':'#e85b26');
   rect(xx-s*.52,y-ht*1.37,s*1.04,s*.075,s*.032,i===1?'#39b3a1':'#f5802f');
   star(xx,y-.79*ht,ht*.33,'#ffce42')
  }
  if(!reduce)for(let j=0;j<4;j++){
   const u=(j/4+clock*.41)%1;
   c.save();c.globalAlpha=sin(u*PI)*.75;dot(x+b*(.27-u*.87),y-k.h*(.94+.49*u),b*(.024+.066*u),b*(.025+.061*u),cream);c.restore()
  }
 }
 function paint(k){
  let i=k.i,t=reduce?0:clock,age=clock-k.start;
  let play=age<duration[i],lifted=held?.k===k&&held.moved;
  const amp=reduce?0:sin(PI*sat(age/duration[i]));
  let step=amp*sin(age*15),b=k.w;
  let dx=reduce?0:9*v*sin((clock-k.no)*33)*sat(1-(clock-k.no)*2.9);
  let swing=0,rise=0,ang=0;
  if(zoo){
   rise=amp*b*(.074+.104*abs(sin(age*8)))+(lifted?.134*b:0);
   swing=step*.032*b;ang=.016*sin(t*2+i*4)+step*.104
  }else{
   swing=lifted?0:b*amp*(i>=10?.17:.28);
   rise=(i>=10?sin(t*1.9+i)*b*.035+amp*b*.083:abs(step)*b*.035);
   ang=i>=10?.033*sin(t*2+i)-.119*amp:step*.02
  }
  if(village){
   if(i===13||i===14){
    rise=b*(i===13?.34:.26)*amp*abs(sin(age*5))+(lifted?.15*b:0);
    swing=.081*b*amp*sin(age*5);
   }else if(i===12){
    swing=step*.047*b;ang=step*.057;rise=b*(lifted?.12:.027*amp)
   }else if(i===15){ang=-.15*abs(step);rise=b*(lifted?.12:.035*abs(step))}
   else{rise=amp*b*.17+(lifted?.12*b:0);ang=.088*step}
  }
  let x=k.x+dx+swing,y=k.y-rise;let f=k.h*(1+.009*sin(t*2+i)+step*.023);
  k.px=x;k.py=y-f/2;
  if(village){
   if(i===14&&!reduce&&play){
    c.save();
    for(let j of [0,.5]){
     const fr=(age*1.05+j)%1;
     c.beginPath();c.ellipse(x,k.y-3*v,b*(.36+.36*fr),b*(.06+.084*fr),0,0,tau);
     c.globalAlpha=(1-fr)*.82;c.strokeStyle=cream;c.lineWidth=4*v;c.stroke()
    }c.restore()
   }
   if(i<16)dot(x,k.y-5*v,b*.365,b*.055,i===14?'#225a6260':'#66703336')
  }
  if(i<10)dot(x,k.y-2*v,b*.462,b*(i<6?.07:.042),i<6?'#576e243a':'#35424d44');
  if(i===9)coach(k,x,y);
  if(hint===i||play||lifted){
   c.save();c.globalAlpha=hint===i?.41+.24*sin(clock*5):.47;
   dot(x,y-f*.49,b*.56,f*.59,cream);end()
  }
  c.save();c.translate(x,y);c.rotate(ang);
  if((zoo&&[1,2,5].includes(i))||i===11)c.scale(-1,1);
  c.drawImage(i>=12?art.neighbors:art.friends,...clips[i],-b/2,-f,b,f);end();
  if(i===7&&play)for(let j=-1;j<=1;j++){
   let a=sin(t*17+j);star(x+v*29*j,y-f-v*(8+8*a),v*(11+4*a),j?cream:'#f4522e')
  }
  if(play||hint===i){
   let u=reduce?0:sin(t*11);
   for(const j of [-1,0,1]){
    let side=x>w*.7?-1:1;let xx=x+side*b*.477,yy=y-f*.77;
    path([[xx,yy+j*b*.07],[xx+side*(14+4*u)*v,yy+j*b*.119]],cream,5.2*v);
    path([[xx,yy+j*b*.07],[xx+side*(14+4*u)*v,yy+j*b*.119]],rust,2.71*v)
   }
  }
 }
 function end(){c.restore()}
 function perches(){
  // Both birds return to the same wire after the child lets go.
  const a=kids[4],b=kids[5],y=a.oy-11*v,sag=min(h*.022,w*.026);
  const curve=(t)=>y+sag*4*((t-a.ox)/(b.ox-a.ox))*((b.ox-t)/(b.ox-a.ox));
  const lead=curve(0),end=curve(w);
  path([[0,lead],[w/2,2*curve(w/2)-(lead+end)/2,w,end]],'#735542',max(1.7,4*v));
  path([[0,lead-1.7*v],[w/2,2*curve(w/2)-(lead+end)/2-1.7*v,w,end-1.7*v]],'#a77747',max(.55,v));
  // A resting pad remains on the water while the frog jumps.
  const frog=kids[2],x=frog.ox,p=frog.oy-frog.w*.041,r=frog.w*.542;
  dot(x,p+4*v,r*1.04,r*.211,'#22786a62',-.054);
  c.save();c.translate(x,p);c.rotate(-.054);c.scale(1,.195);
  c.beginPath();
  c.ellipse(0,0,r,r,0,2.42,2.16+tau);
  c.lineTo(-r*.15,r*.15);c.closePath();c.fillStyle='#75a745';c.fill();
  c.beginPath();c.ellipse(0,-3*v,r*.976,r*.96,0,2.42,2.16+tau);c.lineTo(-r*.15,r*.15);
  c.fillStyle='#afd04c';c.fill();
  for(let n=0;n<9;n++){
    const ang=(n+.5)*tau/9;
    path([[0,0],[.91*r*cos(ang),.91*r*sin(ang)]],'#89b33e',1.9*v)
  }
  c.restore()
 }
 function draw(){
  c.save();
  const bg=art.fields;
  let dw=max(w,min(h*1.98,w*(small?1.51:1.13)));
  if(village){
   c.drawImage(art.village,(w-dw)*.5,0,dw,h);perches()
  }else if(small&&zoo){
   // Give the animals a strip of grass above the first row on portrait phones.
   c.drawImage(bg,1,78,1252,545,(w-dw)/2,0,dw,h)
  }else c.drawImage(bg,1,zoo?1:627,1252,zoo?622:625,(w-dw)/2,0,dw,h);
  if(!zoo)rail();
  const order=kids.slice().sort((a,b)=>a.y-b.y);
  if(held?.moved){order.splice(order.indexOf(held.k),1);order.push(held.k)}
  order.forEach(paint);
  end();
 }
 return {resize, step, draw, find, move, up, kids:()=>kids,
   hold(i,x,y){held={k:kids[i],x,y,moved:false}},
   cue(i){hint=i<0?-1:i+base},
   react(i,good){kids[i][good?'start':'no']=clock}
 };
}
BE.Fields={create,clips};
})();
