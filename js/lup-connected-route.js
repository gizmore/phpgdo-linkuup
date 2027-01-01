/* One reversible scroll timeline: button → city → globe → categories → principles. */
(() => {
 'use strict';
 const init=()=>{
  const main=document.querySelector('main.lup-arrival'),pin=main?.querySelector('.lup-scroll-traveller'),source=main?.querySelector('.lup-world-pin'),chapter=main?.querySelector('#lup-arrival-journey');
  if(!pin||!source||!chapter)return;
  const sphere=chapter.querySelector('.lup-world-sphere'),stage=chapter.querySelector('.lup-journey-stage'),map=main.querySelector('.lup-scroll-map'),cta=main.querySelector('.lup-arrival-actions > a'),hero=main.querySelector('.lup-arrival-hero');
  const buildings=[...main.querySelectorAll('.lup-city-anchor')].sort((a,b)=>Number(a.dataset.route)-Number(b.dataset.route)),categories=[...main.querySelectorAll('.lup-destination')],categorySection=main.querySelector('#lup-arrival-categories'),invitation=chapter.querySelector('.lup-world-invitation');
  pin.innerHTML=source.outerHTML.replace('class="lup-world-pin"','class="lup-route-symbol"').replaceAll('lup-pin-gradient','lup-route-gradient');
  const symbol=pin.firstElementChild,shell=document.createElement('span');shell.className='lup-pin-button-shell';pin.append(shell);
  const ns='http://www.w3.org/2000/svg',morphSVG=document.createElementNS(ns,'svg');morphSVG.classList.add('lup-button-morph');
  morphSVG.innerHTML='<defs><linearGradient id="lup-morph-fill" x2="1" y2="1"><stop stop-color="#d3c4ef"/><stop offset="1" stop-color="#d3c4ef"/></linearGradient></defs><path fill="url(#lup-morph-fill)"/><circle fill="#171b35"/>';
  shell.append(morphSVG);const outline=morphSVG.querySelector('path'),eye=morphSVG.querySelector('circle'),label=document.createElement('span');label.className='lup-morph-label';label.innerHTML=cta.innerHTML;shell.append(label);
  const targetPath=source.querySelector('path'),targetLength=targetPath.getTotalLength();
  const targetPoints=Array.from({length:80},(_,i)=>{const q=targetPath.getPointAtLength(targetLength*i/80);return {x:(q.x-100)*32/270,y:(q.y-135)*32/270};});
  let buttonPoints=[],finalPoints=[],labelAtFinal=null,firstFont,finalFont;
  const finalCTA=main.querySelector('.lup-arrival-invitation > a');
  const feet=document.createElement('span');feet.className='lup-pin-feet';pin.append(feet);document.body.append(pin);pin.classList.add('lup-unified-pin');
  // The old trail put frozen soles directly underneath the animated feet.
  // Keep one pair on the traveller; planted footprints belong to the globe.
  const globeSteps=document.createElement('div');globeSteps.className='lup-globe-steps';globeSteps.setAttribute('aria-hidden','true');sphere.append(globeSteps);
  const prints=Array.from({length:48},()=>{const e=document.createElement('i');globeSteps.append(e);return e;});
  const icons=[...main.querySelectorAll('.lup-arrival-principle-flow > div > i')];
  const explanations=['Entdecke, welche Orte sich in deiner Nähe befinden.','Wähle den Ort und die Begegnung, die zu dir passen.','Begegne anderen aufmerksam und respektvoll.'];
  const notes=icons.map((el,i)=>{el.classList.add('lup-route-dock');const n=document.createElement('small');n.className='lup-principle-note';n.textContent=explanations[i];el.parentElement.append(n);return n;});
  const story=categorySection.querySelector('.lup-destination-story');
  story.setAttribute('aria-live','off'); // Scroll previews must not announce every category.
const intro=hero.querySelector('.lup-arrival-copy'),guideBox=document.createElement('section');
const buttons=categorySection.querySelector('.lup-destinations'),home=buttons.parentNode;
const marker=document.createComment('place controls');home.insertBefore(marker,buttons);
const pinMode=matchMedia('(min-height:620px) and (prefers-reduced-motion:no-preference)');
guideBox.className='local-guide';
guideBox.innerHTML='<h2>Finde den Ort, der zu dir passt.</h2><div class="guide-detail"><b></b><p></p></div><div class="guide-track"></div>';
guideBox.hidden=true;intro.append(guideBox);
const steps=[...chapter.querySelectorAll('.lup-arrival-flow li')];
function syncMode(){
 hero.classList.toggle('joined',pinMode.matches);
 categorySection.hidden=pinMode.matches;
 if(pinMode.matches)guideBox.append(buttons);else marker.after(buttons);
 guideBox.hidden=true;
}
syncMode();pinMode.addEventListener('change',syncMode);
const openGuide=hero.querySelector('[href="#lup-arrival-categories"]');
function seekPlace(index){
 const destination=g.heroEnd*(.15+.74*(index+.67)/8);
 window.scrollTo({top:destination,behavior:'instant'});
 shown=destination;schedule();
}
openGuide.addEventListener('click',e=>{
 // The opening link becomes inert when the pinned guide takes its place.
 // Wait for followPlaces to reveal the controls before moving focus.
 if(pinMode.matches){
  e.preventDefault();
  e.stopImmediatePropagation();
  seekPlace(0);
 }
 requestAnimationFrame(()=>{
  const button=categories.find(b=>b.getAttribute('aria-pressed')==='true') || categories[0];
  if(!button?.getClientRects().length)return;
  button.focus({preventScroll:true});
 });
},true);
categories.forEach((b,index)=>b.addEventListener('click',()=>{
 if(pinMode.matches)seekPlace(houses.findIndex(h=>h.index===index));
}));
let lastCategory=-1;
function followPlaces(){
 const part=clamp((shown-g.heroStart)/Math.max(1,g.heroEnd-g.heroStart));
 const progress=clamp((part-.15)/.74)*8;
 const current=Math.min(7,Math.floor(progress));
 const idx=houses[current].index;
 const progressMix=pinMode.matches?ease((part-.028)/.098):0;
 const reading=progressMix>=.5;
 const reveal=clamp(2*progressMix-1);
 intro.style.setProperty('--reading',reveal);
 intro.style.setProperty('--opening',clamp(1-2*progressMix));
 if(guideBox.hidden===reading)guideBox.hidden=!reading;
 for(const el of intro.children)if(el!==guideBox&&el.inert!==reading)el.inert=reading;
 if(pinMode.matches){
  guideBox.style.setProperty('--distance',progress/8);
  if(lastCategory!==idx){
   lastCategory=idx;
   const b=categories[idx];
   guideBox.querySelector('b').textContent=b.lastElementChild.textContent;
   guideBox.querySelector('p').textContent=b.dataset.description;
   guideBox.style.setProperty('--tone',b.style.getPropertyValue('--place-color'));
   categories.forEach(el=>{
    el.classList.toggle('is-selected',el===b);
    el.setAttribute('aria-pressed',String(el===b));
   });
  }
 }
 const rotation=clamp(((shown-g.start)/g.length-.14)/.7);
 steps.forEach((el,k)=>{
  const active=!reduced.matches&&rotation>0&&Math.min(2,Math.floor(rotation*3))===k;
  el.classList.toggle('step-lit',active);
  el.style.setProperty('--done',clamp(rotation*3-k));
 });
}

  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t;
  // Shared tilted-sphere projection for the traveller and every planted footprint.
  const surface=(longitude,latitude=0)=>{const c=Math.cos(latitude),z=Math.cos(longitude)*c;return {x:Math.sin(longitude)*c*.46,y:(Math.sin(latitude)*.94-z*.342)*.46,front:z*.94+Math.sin(latitude)*.342};};
const tour=document.createElement('div'),city=hero.querySelector('.lup-city-scene');
tour.className='visit-wrap';hero.before(tour);tour.append(hero);
if(buildings.length===8)[buildings[6],buildings[7]]=[buildings[7],buildings[6]];
const cap=document.createElementNS(ns,'svg');
cap.setAttribute('viewBox','0 0 42 23');cap.classList.add('visit-cap');
cap.innerHTML='<path fill="#101022" stroke="#dacfff" d="M10 9v9q10-6 22 0V9M1 8 21 1 41 8 21 15Z"/><path fill="none" stroke="#ffcf72" stroke-width="2" d="M21 8l15 3v10"/>';
pin.append(cap);
const district=city.querySelector('.lup-neighbourhood');
const houses=buildings.map(a=>{
 const group=a.parentNode,body=group.querySelector('.lup-building-body');
 // The staggered street follows the individual building heights.
 const lot=[[14,172],[145,131],[281,169],[409,124],[443,320],[313,373],[177,339],[47,379]];
 const [x,base]=lot[+a.dataset.route],h=+a.getAttribute('cy'),y=base-h;
 group.setAttribute('transform','translate('+x+' '+y+')');
 const name=body.querySelector('text');
 name.setAttribute('y',base+50);
 name.setAttribute('x',x+54);
 district.append(name);
 const signs=['M-8-6H8L0 2Z M0 2V7M-5 7H5','M-7-3H5V2Q0 10-7 2Z M5-2Q13-3 5 3M-3-7V-9M1-7V-9','M-4 4V-5L6-8V1M-4 4a3 2 0 1 1-1-2M6 1a3 2 0 1 1-1-2','M-8-3L0-8 8-3ZM-6 0V5M0 0V5M6 0V5M-8 7H8','M-7 6V-2H-2V6M-2 6V-8H4V6M4 6V0H8V6','M-7 0H7M0-7V7','M-8-2L0-7 8-2 0 2ZM-5 1V5Q0 8 5 5V1','M-7 0H7M-7-4V4M7-4V4M-4-6V6M4-6V6'];
 body.insertAdjacentHTML('beforeend','<g transform="translate(82 '+(h-50)+') skewY(-26)"><rect x="-13" y="-13" width="26" height="26" rx="6" fill="#14182b" stroke="var(--building-color)"/><path d="'+signs[buildings.indexOf(a)]+'" fill="none" stroke="var(--building-color)" stroke-width="2.4" stroke-linecap="round"/></g>');
 body.insertAdjacentHTML('beforeend','<path d="M9 24l36 18v18L9 42Z" fill="var(--building-color)" style="opacity:calc(.24 + var(--landed,0)*.62)"/><path d="M9 24l36 18M9 42l36 18" stroke="#fff" opacity=".48"/>');
 const index=categories.findIndex(b=>b.style.getPropertyValue("--place-color").trim()===group.style.getPropertyValue("--building-color").trim());
 group.addEventListener("click",()=>{if(pinMode.matches)seekPlace(buildings.indexOf(a));else categories[index].click()});
 return {group,x,y,h,index,light:0};
});
district.querySelectorAll(':scope > path').forEach(p=>p.remove());
district.querySelector('.lup-city-building').insertAdjacentHTML('beforebegin','<path d="M18 248C110 268 145 177 249 215S409 259 537 188" fill="none" stroke="#abd3fa" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round" opacity=".38"/>');
let visiting=false;
function visit(progress){
 const focus=ease((progress-.065)/.12)*(1-ease((progress-.91)/.09));
 const q=8*clamp((progress-.15)/.74),i=Math.min(7,Math.floor(q)),t=q-i;
 // Read screen geometry once before painting. Window and door share this matrix.
 const m=district.getScreenCTM(),rect=cta.getBoundingClientRect();
 const origin={x:rect.left+rect.width/2,y:rect.top+rect.height/2};
 visiting=progress<1;
 cap.style.opacity=ease((q-6.57)/.13)*(1-ease((q-7.32)/.14));
 houses.forEach((house,k)=>{
  const u=q-k,light=focus*ease((u+.04)/.48)*(1-ease((u-.76)/.55));
  if(house.light===light)return;
  house.light=light;
  house.group.style.setProperty('--landed',light);
 });
 const anchor=(k,windowExit)=>{
  const {x,y,h}=houses[k];
  return {x:m.e+(x+(windowExit?33:82))*m.a,
          y:m.f+(y+h-(windowExit?26:0))*m.d};
 };
 const morph=ease(progress/.075);
 const aim=anchor(0,false);
 const launch={x:aim.x-23,y:aim.y-54};
 const drift=ease((progress-.03)/.057);
 if(progress<.15)return {x:mix(origin.x,launch.x,drift),y:mix(origin.y-12*morph,launch.y,drift),morph,rotation:0,scale:1,opacity:1};
 const leave=progress>=.89;
 const from=leave?anchor(7,true):i?anchor(i-1,true):launch;
 const to=leave?{x:g.rail,y:innerHeight*.55}:anchor(i,false);
 const e=leave?ease((progress-.89)/.11):ease(t/.45),arc=4*e*(1-e);
 const out=!leave&&t>.54,win=out?anchor(i,true):null;
 const inside=leave?0:ease((t-.36)/.15)*(1-ease((t-.54)/.18));
 return {x:out?win.x:mix(from.x,to.x,e),y:out?win.y-19*ease((t-.55)/.44):mix(from.y,to.y,e)-19*(i||leave?1-e:0)-arc*(i||leave?Math.min(90,innerHeight*.1):18),
 morph,rotation:out?-14*Math.sin(t*Math.PI):Math.sign(to.x-from.x)*arc*16,scale:(1+.54*arc+.32*(out?ease((t-.54)/.25):(i||leave?1-e:0)))*(1-inside*.76),opacity:1-inside};
}

const principles=main.querySelector('#lup-arrival-principles');
const panel=document.createElement('div'),scrollSpace=document.createElement('div');
panel.className='control-panel';scrollSpace.className='control-distance';
panel.append(...principles.children);
principles.append(panel,scrollSpace);
const lines=icons.map((icon,i)=>{
 const row=icon.parentElement;
 row.style.setProperty('--tone',['#86caff','#bdabff','#78e2c6'][i]);
 row.dataset.seq='0'+(i+1);
 const ring=document.createElementNS(ns,'svg');
 ring.setAttribute('viewBox','0 0 90 90');ring.classList.add('control-ring');
 ring.setAttribute('aria-hidden','true');
 ring.innerHTML='<circle cx="45" cy="45" r="39" fill="none" stroke="currentColor" stroke-width="1.8" pathLength="1" stroke-dasharray="1" stroke-linecap="round"/>';
 row.append(ring);
 return ring.firstChild;
});
function aroundControls(s,rail){
 const top=principles.getBoundingClientRect().top+scrollY;
 const travel=scrollSpace.offsetHeight;
 const start=top+scrollSpace.offsetTop-panel.offsetHeight-(parseFloat(getComputedStyle(panel).top)||0);
 const p=clamp((s-start)/Math.max(travel,1));
 const q=p*icons.length,idx=Math.min(icons.length-1,Math.floor(q)),u=q-idx;
 icons.forEach((icon,i)=>{
   const strength=travel?ease((q-i)/.24)*(1-ease((q-i-.8)/.2)):0;
   icon.parentElement.style.setProperty('--shine',strength);
   icon.style.setProperty('--dock',strength);
   lines[i].style.strokeDashoffset=1-ease((q-i-.22)/.56);
 });
 if(!travel||s<start||s>start+travel)return null;
 const box=icons[idx].getBoundingClientRect(),cx=box.left+box.width/2,cy=box.top+box.height/2;
 const a=Math.PI+(idx%2?-1:1)*2*Math.PI*ease((u-.22)/.56);
 const join=ease(u/.22)*(1-ease((u-.78)/.22));
 const prev=icons[Math.max(0,idx-1)].getBoundingClientRect();
 const next=icons[Math.min(2,idx+1)].getBoundingClientRect();
 const first=idx?(prev.top+prev.height/2+cy)/2:innerHeight*.55;
 const last=idx===2?innerHeight*.55:(next.top+next.height/2+cy)/2;
 const spine=mix(first,last,ease(u));
 return [mix(rail,cx+39*Math.cos(a),join),mix(spine,cy+39*Math.sin(a),join),Math.sin(a)*10*join];
}

  let previousGlobe=null;
  let raf=0,shown=scrollY,last=0,g;
  const center=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+scrollY+r.height/2};};
  const measureFinalAnchor=()=>{
   // The carried earth and responsive copy can move this target without
   // resizing the whole main element. Read its real position before painting.
   g.finalButton=center(finalCTA);
   g.finalEnd=Math.min(document.documentElement.scrollHeight-innerHeight-12,g.finalButton.y-innerHeight*.58);
   g.finalStart=g.finalEnd-Math.min(440,innerHeight*.52);
  };
  const layout=()=>{
   const r=main.getBoundingClientRect(),c=chapter.getBoundingClientRect(),button=cta.getBoundingClientRect(),hr=hero.getBoundingClientRect(),cr=categorySection.getBoundingClientRect();
   const sample=document.createElementNS(ns,'path'),w=button.width/2,h=button.height/2,corner=Math.min(h,16);
   sample.setAttribute('d',`M0 ${-h} H${w-corner} Q${w} ${-h} ${w} ${-h+corner} V${h-corner} Q${w} ${h} ${w-corner} ${h} H${-w+corner} Q${-w} ${h} ${-w} ${h-corner} V${-h+corner} Q${-w} ${-h} ${-w+corner} ${-h} Z`);
   const perimeter=sample.getTotalLength();buttonPoints=targetPoints.map((_,i)=>sample.getPointAtLength(perimeter*i/80));
   const endRect=finalCTA.getBoundingClientRect(),fw=endRect.width/2,fh=endRect.height/2,fc=Math.min(fh,16);
   sample.setAttribute('d',`M0 ${-fh} H${fw-fc} Q${fw} ${-fh} ${fw} ${-fh+fc} V${fh-fc} Q${fw} ${fh} ${fw-fc} ${fh} H${-fw+fc} Q${-fw} ${fh} ${-fw} ${fh-fc} V${-fh+fc} Q${-fw} ${-fh} ${-fw+fc} ${-fh} Z`);
   const finalLength=sample.getTotalLength();finalPoints=targetPoints.map((_,i)=>sample.getPointAtLength(finalLength*i/80));
   firstFont=getComputedStyle(cta).font;finalFont=getComputedStyle(finalCTA).font;label.style.font=firstFont;label.style.gap=getComputedStyle(cta).gap;
   const rail=r.left+Math.max(18,(r.width-1160)/2+14);
   g={rail,start:c.top+scrollY-(innerWidth<761?76:90),length:Math.max(1,chapter.offsetHeight-stage.offsetHeight),bottom:r.bottom+scrollY,top:r.top+scrollY,button:center(cta),buttonWidth:button.width,buttonHeight:button.height,heroStart:0,heroEnd:tour.offsetHeight-hero.offsetHeight,buildings:buildings.map(center),catStart:cr.top+scrollY-innerHeight*.5,catLength:Math.max(360,cr.height*.7),stops:icons.map(el=>({...center(el),el,t:center(el).y-innerHeight*.55}))};
   measureFinalAnchor();
   const x=rail-r.left,mapHeight=main.offsetHeight;let path=`M ${x} 0`;for(let y=0;y<mapHeight;y+=320)path+=` C ${x+10} ${y+100},${x-10} ${y+220},${x} ${y+320}`;
   map.setAttribute('viewBox',`0 0 ${r.width} ${mapHeight}`);map.querySelectorAll('path').forEach(p=>p.setAttribute('d',path));schedule();
  };
  const pose=(s,b)=>{
   const p=clamp((s-g.start)/g.length),hp=clamp((s-g.heroStart)/Math.max(1,g.heroEnd-g.heroStart));
   let final=false,finalProgress=0;
   let x=g.rail+6*Math.sin(s/210),y=Math.min(innerHeight*.55,100+s*.45),scale=1,rotation=6*Math.cos(s/210),opacity=1,walk=0,morph=1;
   if(s<g.heroEnd&&buildings.length===8){
    ({x,y,morph,opacity,scale,rotation}=visit(hp));
   }else if(visiting){visit(1);}
   if(s>=g.start&&s<=g.start+g.length){
    const q=clamp((p-.14)/.7),a=Math.PI-q*Math.PI*2.5,join=ease(p/.14)*(1-ease((p-.84)/.16));
    const projected=surface(a),dx=projected.x*b.width,dy=projected.y*b.height;
    const ox=b.left+b.width/2+dx,oy=b.top+b.height/2+dy;
    x=mix(x,ox,join);y=mix(y,oy-14-Math.sin(q*Math.PI*48)**2*1.5,join);scale=mix(1,1.18+Math.cos(a)*.16,join);rotation=mix(rotation,Math.sin(q*Math.PI*48)*3,join);walk=join;
    opacity*=1-.22*ease((.04-projected.front)/.18)*join;
   }
   const point=aroundControls(s,g.rail);
   if(point){[x,y,rotation]=point;scale=1.1;}
   if(s>=g.finalStart){
    final=true;finalProgress=clamp((s-g.finalStart)/Math.max(1,g.finalEnd-g.finalStart));
    const travel=ease((finalProgress-.28)/.52),arc=Math.sin(finalProgress*Math.PI);
    // Descend beside the heading first, then turn into the button's own row.
    // Expand only after arrival so neither the label nor its shell cover copy.
    x=mix(g.rail,g.finalButton.x,travel)+Math.sin(finalProgress*Math.PI*2)*18*(1-travel);
    y=mix(innerHeight*.55,g.finalButton.y-scrollY,ease(finalProgress/.28));
    rotation=360*ease(finalProgress/.8);scale=1+arc*.12*(1-travel);
    morph=1-ease((finalProgress-.8)/.2);opacity=finalProgress>=1?0:1;
   }
   opacity*=ease((g.bottom-scrollY-90)/160);return {x,y,scale,rotation,opacity,walk,morph,p,hp,final,finalProgress};
  };
  const draw=time=>{
   raf=0;if(document.hidden||!g)return;const still=reduced.matches||innerHeight<=480,dt=last?Math.min(48,time-last):16;last=time;
   shown=still?scrollY:shown+(scrollY-shown)*(1-Math.exp(-dt/160));if(Math.abs(shown-scrollY)<.03)shown=scrollY;
   const b=sphere.getBoundingClientRect();measureFinalAnchor();const v=pose(shown,b);
   document.dispatchEvent(new CustomEvent('lup:route-frame',{detail:{progress:still?.3:v.p,still}}));
   pin.style.transform=`translate3d(${v.x-12}px,${v.y-16}px,0) rotate(${v.rotation}deg) scale(${v.scale})`;pin.style.opacity=String(still?0:v.opacity);
   // One continuous outline, not a squeezed label crossfading with another icon.
   const m=v.morph,finish=ease((m-.96)/.04);
   if(labelAtFinal!==v.final){label.innerHTML=v.final?finalCTA.innerHTML:cta.innerHTML;label.style.font=v.final?finalFont:firstFont;label.style.color=v.final?'#fff':'#202935';labelAtFinal=v.final;}
   finalCTA.style.opacity=still||!v.final||v.finalProgress>=1?'1':'0';
   outline.setAttribute('d',(v.final?finalPoints:buttonPoints).map((pt,i)=>`${i?'L':'M'}${mix(pt.x,targetPoints[i].x,m).toFixed(2)} ${mix(pt.y,targetPoints[i].y,m).toFixed(2)}`).join(' ')+' Z');
   eye.setAttribute('cx','0');eye.setAttribute('cy',String((98-135)*32/270));eye.setAttribute('r',String(39*32/270*ease((m-.48)/.4)));
   eye.style.opacity=String(ease((m-.48)/.4));
   const stops=morphSVG.querySelectorAll('stop'),tint=ease((m-.35)/.65);
   const color=(a,b)=>'#'+a.map((v,i)=>Math.round(mix(v,b[i],tint)).toString(16).padStart(2,'0')).join('');
   stops[0].setAttribute('stop-color',color(v.final?[122,92,255]:[211,196,239],[179,160,255]));stops[1].setAttribute('stop-color',color(v.final?[43,157,244]:[211,196,239],[69,187,235]));
   shell.style.opacity=String(1-finish);symbol.style.opacity=String(finish);
   label.style.opacity=String(1-ease(m/.3));label.style.transform=`translate(-50%,-50%) translateY(${-m*5}px)`;
   cta.style.opacity=still||shown<=g.heroStart?'1':'0';

   // One reversible stride clock from the first houses through the finale.
   // Previously the globe-only progress froze the feet in all later sections.
   pin.style.setProperty('--walking',String(still?0:ease((v.morph-.8)/.2)));
   pin.style.setProperty('--step',Math.sin(shown * Math.PI / 26)*2.1+'px');
   const globeQ=clamp((v.p-.14)/.7);
   if(v.p!==previousGlobe || still)prints.forEach((el,i)=>{
    const birth=(i+1)/49,birthProgress=.14+birth*.7;
    // Remain fixed on the rotating globe after the foot has touched down.
    const longitude=Math.PI-birth*Math.PI*2.5+(v.p-birthProgress)*Math.PI*2;
    const point=surface(longitude,i%2?.012:-.012),age=globeQ-birth;
    el.style.transform=`translate3d(${(point.x+.5)*b.width}px,${(point.y+.5)*b.height}px,0) translate(-50%,-50%) rotate(${Math.sin(longitude)*20}deg) scale(${Math.max(.12,Math.abs(point.front))},1)`;
    el.style.opacity=String(still?0:(1-ease((v.p-.84)/.14))*ease(age/.018)*ease((point.front-.02)/.18)*.7*(1-ease((age-.3)/.3)));
   });
   previousGlobe=still?null:v.p;
   const arrival=ease((v.p-.2)/.24);invitation.style.setProperty('--arrival',String(still?1:arrival));invitation.inert=!still&&arrival<.1;
   followPlaces();
   document.dispatchEvent(new CustomEvent('lup:finale-frame',{detail:{scroll:shown,still}}));
   if(!still&&shown!==scrollY)raf=requestAnimationFrame(draw);
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(draw);};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',layout,{passive:true});reduced.addEventListener('change',layout);document.addEventListener('visibilitychange',schedule);new ResizeObserver(layout).observe(main);document.fonts?.ready.then(layout);layout();
 };
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
