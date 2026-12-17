/* The finale follows the existing smoothed scroll clock and the same GPS node. */
(() => {
 'use strict';
 const init=()=>{
  const section=document.querySelector('.lup-finale');if(!section)return;
  const stage=section.querySelector('.lup-finale-stage'),globe=section.querySelector('.lup-finale-globe'),street=section.querySelector('.lup-finale-street'),route=street.querySelector('.lup-finale-route'),chat=street.querySelector('.lup-finale-chat'),pulse=street.querySelector('.lup-place-pulse');
  const articles=[...section.querySelectorAll('article')],dots=[...section.querySelectorAll('.lup-finale-progress i')];
  const earth=document.querySelector('.lup-earth-scene'),earthHome=earth?.parentElement;
  const heading=section.querySelector('.lup-finale-heading');
// Fixed location in the existing equirectangular Black Marble texture.
// The close-up is an illustrated city, not a reconstruction of Tokyo.
const approach=document.createElement('div');
approach.className='night-approach';approach.setAttribute('aria-hidden','true');
document.body.append(approach);
let layers=[];
const streaks=document.createElement('div');streaks.className='airflow';
approach.append(streaks);
for(let j=0;j<52;j++){
 const line=document.createElement('i');
 line.style.setProperty('--angle',j*137.5+'deg');
 line.style.setProperty('--delay',(j*13%31)/31);
 streaks.append(line);
}
function landscape(){
 let seed=903;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const width=Math.min(3840,Math.ceil(innerWidth*devicePixelRatio*1.35));
 const height=Math.min(2160,Math.ceil(innerHeight*devicePixelRatio*1.25));
 const make=(w,h)=>{
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');return [canvas,c];
 };
 const [town,c]=make(width,height);
 c.scale(height/900,height/900);c.translate(width/height*450,0);
 const edge=width/height*450;
 const sky=c.createLinearGradient(0,0,0,900);
 ['#081530','#41519b','#efa28b','#303766','#0a122d'].forEach((col,i)=>sky.addColorStop([0,.23,.365,.47,1][i],col));
 c.fillStyle=sky;c.fillRect(-edge,0,edge*2,900);
 for(let j=0;j<320;j++){c.fillStyle='rgba(200,233,255,'+random()+')';c.fillRect(random()*edge*2-edge,random()*255,1,1)}
 // Stagger the skyline around a clear avenue.
 for(let plane=0;plane<3;plane++){
  for(let x=-edge-35;x<edge;){
   const w=12+random()*34;
   const h=(46+random()**2*141)*(1-plane*.21)*Math.min(1,.32+Math.abs(x)/108);
   const y=390-h;
   c.fillStyle=['#635c89','#374671','#25365d'][plane];
   c.fillRect(x,y,w,h);
   c.fillRect(x+w*.16,y-7,w*.68,9);
   c.fillStyle='#192d5066';c.fillRect(x+w*.73,y,w*.27,h);
   c.fillStyle=random()>.5?'#ffcd91':'#87cff9';
   c.fillRect(x,y,w,1.3);
   for(let j=6;j<h;j+=5)for(let k=3;k<w-2;k+=5){
    if(random()>.64)c.fillRect(x+k,y+j,2,1.6);
   }
   x+=w+random()*10;
  }
 }
 // Successive blocks, atmospheric perspective, lit windows and roads.
 for(let row=0;row<14;row++){
  const depth=row/13,base=370+590*depth*depth;
  const scale=.1+depth*depth*1.35;
  const lane=3+depth*depth*96;
  const vanishing=0;
  for(const sign of [-1,1]){
   c.save();c.translate(vanishing,base);c.scale(sign,1);
   c.fillStyle='#ffbf86';c.fillRect(lane,0,edge,scale*1.1);
   for(let x=lane;x<edge+65;){
    const w=scale*(18+random()*54),h=scale*(36+random()*169);
    const y=-h;
    c.fillStyle=['#121d3c','#1d294b','#283658','#142141'][Math.floor(random()*4)];c.fillRect(x,y,w,h);
    c.fillStyle='#0a1331';c.fillRect(x+w*.7,y,w*.3,h);
    c.fillStyle='#7695bd';c.fillRect(x,y,w,scale*1.5);
    if(random()>.65)c.fillRect(x+w*.4,y-15*scale,scale,15*scale);
    for(let b=5;b<h/scale-3;b+=7)for(let a=3;a<w/scale-3;a+=6){
     const n=random();c.fillStyle=n<.48?'#36466a':n<.67?'#86cbef':n<.88?'#ffc791':'#ffe6c5';
     c.fillRect(x+a*scale,y+b*scale,3.2*scale,2.4*scale);
    }
    c.fillStyle='rgba(132,131,186,'+(.55*(1-depth))+')';c.fillRect(x,y,w,h);
    x+=w+scale*(2+random()*5);
   }
   c.restore();
  }
 }
 // Highway projected to the same vanishing point as the GPS approach.
 c.save();
 const road=(x,t)=>[x*t,347+553*t];
 function stripe(x,a,b,color,width){
  c.beginPath();c.moveTo(...road(x,a));c.lineTo(...road(x,b));
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 c.beginPath();c.moveTo(0,347);c.lineTo(-98,900);c.lineTo(98,900);c.closePath();
 c.fillStyle='#182038';c.fill();
 for(const side of [-1,1]){
  for(const x of [3,85,96])stripe(side*x,0,1,'#edad74',1.25);
  for(let t=.03;t<1;t*=1.14){
   for(const x of [30,57])stripe(side*x,t,t*1.065,'#f1e7c7',t*2);
   const [x,y]=road(side*91,t);
   c.strokeStyle='#7d92ac';c.beginPath();c.moveTo(x,y);c.lineTo(x,y-50*t);c.lineTo(x-side*9*t,y-51*t);c.stroke();
   c.shadowColor='#ffce79';c.shadowBlur=10;c.fillStyle='#fffab8';c.fillRect(x-side*10*t,y-52*t,t*5,t*3);c.shadowBlur=0;
  }
  for(let lane=0;lane<3;lane++){
   for(let t=.028;t<1;t*=1.07+random()*.2){
    const l=side*(16+lane*27),[x,y]=road(l,t);
    c.fillStyle=['#455d78','#2a354e','#f3ac47','#ece4dc'][Math.floor(random()*4)];
    c.fillRect(x-9*t,y-12*t,18*t,12*t);
    c.fillStyle='#0e1b31';c.fillRect(x-7*t,y-10*t,14*t,5*t);
    c.shadowBlur=8;c.shadowColor=side>0?'#ff3b4e':'#87dfff';
    for(const light of [-6,6])stripe(l+light,t,t+.012*t,side>0?'#ff5547':'#cefbff',3*t);
    c.shadowBlur=0;
   }
  }
 }
 c.restore();
 approach.append(town);layers.push(town);
 // Two wispy translucent cloud banks made of seeded, soft particles.
 for(const side of [-1,1]){
  const [cloud,f]=make(960,840);
  for(let n=0;n<820;n++){
   const x=145+random()*670,y=414+Math.sin(x*.01)*95+(random()+random()-1)*260,r=9+random()**2*83;
   const g=f.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,y<420?'#eaf6ff50':'#a0b7ec36');g.addColorStop(1,'#9ccfff00');
   f.fillStyle=g;f.fillRect(x-r,y-r,r*2,r*2);
  }
  f.globalCompositeOperation='destination-in';
  const fade=f.createRadialGradient(480,420,130,480,420,419);
  fade.addColorStop(0,'black');fade.addColorStop(1,'transparent');
  f.fillStyle=fade;f.fillRect(0,0,960,840);
  cloud.style.left=side<0?'-23%':'23%';cloud.style.top=side<0?'-12%':'9%';
  approach.append(cloud);layers.push(cloud);
 }
}
function descend(p,still){
 if(!still&&p>.02&&p<.12&&!layers.length)landscape();
 const active=!still&&p>.124&&p<.343;
 approach.hidden=!active;
 if(!active)return;
 if(!layers.length)landscape();
 const dive=ease((p-.16)/.158),wind=ease((p-.146)/.081);
 const rush=ease((p-.142)/.042)*(1-ease((p-.208)/.06));
 streaks.style.opacity=rush;
 streaks.style.setProperty('--flight',clamp((p-.14)/.13));
 layers[0].style.opacity=ease((p-.15)/.046)*(1-ease((p-.246)/.079));
 layers[0].style.transform='scale('+(1+.18*dive+3.75*dive**4)+')';
 for(let i=1;i<=2;i++){
  layers[i].style.opacity=.84*ease((p-.124)/.046)*(1-ease((p-.196)/.056));
  layers[i].style.transform='translate3d('+((i===1?-1:1)*wind*109)+'%,'+(-wind*46)+'%,0) scale('+(1+wind*1.8)+')';
 }
}

let resetLandscape,lastWidth=innerWidth;
addEventListener('resize',()=>{
 if(lastWidth===innerWidth)return;lastWidth=innerWidth;clearTimeout(resetLandscape);
 resetLandscape=setTimeout(()=>{
  if(!layers.length)return;
  layers.forEach(el=>el.remove());layers=[];landscape();
  window.dispatchEvent(new Event('scroll'));
 },180);
});

  let carried=false;
  globe.classList.add('lup-foreground-earth');document.body.append(globe);
  const visual=section.querySelector('.lup-finale-visual');
  visual.append(chat);chat.classList.add('lup-cafe-conversation');
  chat.innerHTML='<span>CAFÉ AM PARK · BEISPIELCHAT</span><b>Aus einem Ort wird ein Gespräch.</b><p class="lup-chat-message">Ist noch ein Platz frei?</p><p class="lup-chat-message">Ja, am Fenster. Wir winken!</p><p class="lup-chat-message">Ich seh euch! Bin gleich da.</p>';
  const messages=[...chat.querySelectorAll('.lup-chat-message')];
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t;
  let top=0,length=1;const measure=()=>{top=section.getBoundingClientRect().top+scrollY-(innerWidth<761?76:80);length=Math.max(1,section.offsetHeight-stage.offsetHeight);};
  new ResizeObserver(measure).observe(section);addEventListener('resize',measure,{passive:true});document.fonts?.ready.then(measure);measure();
  const routeLength=route.getTotalLength(),blocks=[...street.querySelectorAll('.lup-street-block')];
  const visits=blocks.map(block=>{
   const x=Number(block.dataset.centerX),y=Number(block.dataset.centerY);let best=Infinity,at=0;
   for(let n=0;n<=240;n++){const q=route.getPointAtLength(routeLength*n/240),d=(q.x-x)**2+(q.y-y)**2;if(d<best){best=d;at=n/240;}}
   return .32+at*.16;
  });
  document.addEventListener('lup:finale-frame',({detail:{scroll:s,still}})=>{
   const p=clamp((s-top)/length),zoom=ease((p-.104)/.1),reveal=ease((p-.254)/.084),walking=clamp((p-.32)/.16)*(1-ease((p-.884)/.09));
   const inside=ease((p-.49)/.065)*(1-ease((p-.84)/.055));
   // Move the existing globe node, never manufacture a second earth.
   const carryAt=top-innerHeight*.35,shouldCarry=!still&&s>=carryAt;
   if(earth&&shouldCarry!==carried){(shouldCarry?globe:earthHome).append(earth);carried=shouldCarry;}
   // Animate in viewport coordinates; the scrolling section must not move the start point.
   const falling=ease((s-carryAt)/Math.max(1,innerHeight*.35+length*.07));
   globe.style.transform=`scale(${mix(1,earth?.dataset.zoomReady==='true'?5.5:1,zoom)})`;
   heading.style.opacity=String(still?1:ease((p-.26)/.08));
   const viewport=visual.getBoundingClientRect(),diameter=innerWidth<761?210:250;
   globe.style.left=(viewport.left+viewport.width/2-diameter/2)+'px';globe.style.top=mix(-diameter-32,innerHeight*.43-diameter/2,falling)+'px';
   globe.dataset.longitudePhase=String(mix(1,(139.76-14.4)/152,ease((falling*.78+p*2.15))));
   globe.style.opacity=String(carried?1-ease((p-.151)/.045):0);
   descend(p,still);
   document.querySelector('.lup-unified-pin')?.classList.toggle('in-descent',!still&&s>=top&&p<.36);
   street.style.transform=`scale(${mix(.12,1,reveal)*(1+inside*.65)})`;street.style.opacity=String(reveal*(1-inside));
   route.style.opacity='0'; // Geometry only: the café approach must not leave a visible line.
   blocks.forEach((block,i)=>{
    const visit=visits[i],active=ease(clamp(1-Math.abs(p-visit)/.13));
    const cx=Number(block.dataset.centerX),cy=Number(block.dataset.centerY),size=still?1:1+active*.24;
    block.setAttribute('transform',`translate(${cx} ${cy}) scale(${size}) translate(${-cx} ${-cy})`);
    block.style.opacity=String(still?1:.58+active*.42);
   });
   const chatOpen=ease((p-.55)/.035)*(1-ease((p-.82)/.035));chat.style.opacity=String(still?0:chatOpen);chat.style.transform=`translate(-50%,-50%) translateY(${(1-chatOpen)*14}px) scale(${.97+chatOpen*.03})`;
   messages.forEach((message,i)=>{const show=ease((p-(.58+i*.07))/.035);message.style.opacity=String(show);message.style.transform=`translateY(${(1-show)*10}px)`;});
   pulse.style.opacity='0';

   const index=p<.43?0:p<.62?1:p<.83?2:3;
   articles.forEach((el,i)=>{el.classList.toggle('is-current',i===index);el.style.opacity=String(still?1:i===index?ease((p-.28)/.07):0);el.setAttribute('aria-hidden',String(!still&&i!==index));});
   dots.forEach((el,i)=>el.classList.toggle('is-current',i===index));
   const pin=document.querySelector('.lup-unified-pin'),trail=document.querySelector('.lup-adventure-trail');
   if(trail)trail.style.visibility=!still&&s>=top&&s<=top+length?'hidden':'';
   if(still||s<top||s>top+length||!pin)return;
   // Use the transformed SVG path itself, so street and pin cannot drift apart.
   const point=route.getPointAtLength(routeLength*walking),matrix=route.getScreenCTM();if(!matrix)return;
   const target=new DOMPoint(point.x,point.y).matrixTransform(matrix);
   const main=document.querySelector('main.lup-arrival').getBoundingClientRect(),rail=main.left+Math.max(18,(main.width-1160)/2+14);
   // Wait beside the descending earth, then enter from the street edge.
   const join=ease((p-.28)/.08),x=mix(rail,target.x,join),y=mix(innerHeight*.55,target.y-16,join);
   if(p<.36){
    const flight=ease(p/.105),depart=ease((p-.248)/.112);
    const ball=globe.getBoundingClientRect();
    const lat=(35.68-34)*Math.PI/180;
    const px=mix(mix(rail,ball.left+ball.width*.5,flight),target.x,ease((p-.228)/.132));
    const ground=ball.top+ball.height*(.5-.5*Math.sin(lat));
    const close=ease((p-.254)/.048)*(1-ease((p-.302)/.055));
    const size=1.3+Math.sin(flight*Math.PI)*.72-.55*ease((p-.11)/.064)*(1-depart);
    const py=mix(mix(innerHeight*.55,ground-16*size,flight),target.y-16,depart)-Math.sin(flight*Math.PI)*Math.min(126,innerHeight*.14);
    pin.style.transform=`translate3d(${px-12}px,${py-16}px,0) rotate(${360*flight+close*9}deg) scale(${size+close*.48})`;
    pin.style.opacity='1';
    return;
   }
   const exit=ease((p-.975)/.025);
   pin.style.transform=`translate3d(${mix(x,rail,exit)-12}px,${mix(y,innerHeight*.55,exit)-16}px,0) scale(${mix(1.3,1,exit)})`;
   pin.style.opacity=String(1-inside);pin.style.setProperty('--walking',String(1-inside));
  });
 };
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
