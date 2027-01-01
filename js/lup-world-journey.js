// Earth texture credit: NASA Earth Observatory, Joshua Stevens, Black Marble 2016, Suomi NPP VIIRS.
/* Globe atlas renderer; the shared route controller supplies scroll progress. */
(() => {
    'use strict';
    const init=()=>{
        const chapter=document.querySelector('#lup-arrival-journey');
        const sphere=chapter?.querySelector('.lup-world-sphere');
        const source=chapter?.querySelector('.lup-world-pin');
        if(!sphere||!source)return;
        // PHP supplies the module URL. currentScript points into /assets in
        // production and cannot be used to resolve module images.
        const atlasURL=sphere.dataset.atlasUrl;
        if(!atlasURL)return;
        const scene=document.createElement('div');scene.className='lup-earth-scene';scene.setAttribute('aria-hidden','true');

        scene.innerHTML='<canvas width="840" height="840"></canvas>';
        scene.dataset.zoomReady='true';
        sphere.replaceChildren(scene);sphere.classList.add('lup-earth-real');
    // Orthographic sphere. Latitude, light and limb are fixed, only longitude changes.
const globe = (() => {
 const canvas=scene.querySelector('canvas'), ctx=canvas.getContext('2d',{alpha:false});
 const image=new Image(), size=canvas.width, pi=Math.PI;
 let map, pixels,offsets,shading,phase=0,previous=-1;
 function paint(value){
   phase=value;
   const shift=Math.round(value*1520);
   if(!map||previous===shift)return;
   previous=shift;
   const out=pixels.data;
   for(let j=0;j<offsets.length;j++){
     if(offsets[j]<0)continue;
     const u=(offsets[j]+shift)*4,k=j*4;
     const blue=map[u+2], light=map[u], green=map[u+1];
     const land=Math.max(0,blue-14), lamps=Math.max(0,light-28)*1.27;
     const lit=shading[k],rim=shading[k+1], glint=shading[k+2];
     out[k]=3+land*.13*lit+lamps*1.25+rim*.50+glint*.3;
     out[k+1]=10+13*lit+land*1.35*lit+lamps*.75+rim+glint;
     out[k+2]=22+28*lit+land*1.34*lit+lamps*.32+rim+glint*1.28;
     out[k+3]=255;
   }
   ctx.putImageData(pixels,0,0);
 }
 image.onload=()=>{
   const aux=document.createElement('canvas'),w=image.width,h=image.height;
   aux.width=2*w;aux.height=h;
   const c=aux.getContext('2d');c.drawImage(image,0,0);c.drawImage(image,w,0);
   map=c.getImageData(0,0,2*w,h).data;aux.width=aux.height=1;
   offsets=new Int32Array(size*size).fill(-1);
   shading=new Float32Array(size*size*4);pixels=ctx.createImageData(size,size);
   const t=34*pi/180,ct=Math.cos(t),st=Math.sin(t);
   for(let j=0;j<size*size;j++){
     const x=2*((j%size)+.5)/size-1,y=1-2*(Math.floor(j/size)+.5)/size,r=x*x+y*y;
     if(r>1)continue;
     const z=Math.sqrt(1-r),lat=Math.asin(y*ct+z*st),lng=Math.atan2(x,z*ct-y*st);
     offsets[j]=Math.floor((.5-lat/pi)*h)*w*2+Math.floor((.5+lng/(2*pi)+.04)*w+w)%w;
     const k=j*4,light=Math.max(0,.64*z-.47*x+.6*y);
     shading[k]=.26+light;
     shading[k+1]=Math.pow(1-z,3)*(75+155*light);
     shading[k+2]=Math.pow(light,8)*28;
   }
   paint(phase);
 };
 image.src=atlasURL;
 return paint;
})();

        let phase=0;
        document.addEventListener('lup:finale-frame',()=>{
            const street=document.querySelector('.lup-finale-street');
            const globeBox=scene.closest('.lup-finale-globe');
            if(!globeBox)return;
            if(globeBox.style.opacity!=='0'){
                const scale=parseFloat(globeBox.style.transform.slice(6))||1;
                globe(Number(globeBox.dataset.longitudePhase ?? phase));
            }
            const door=street?.querySelector('.classic-door');
            if(!door || street.style.opacity==='0')return;
            const size=parseFloat(street.style.transform.slice(6))||0;
            const pin=street.querySelector('.lup-finale-route');
            const near=pin?.getPointAtLength(pin.getTotalLength());
            const gps=document.querySelector('.lup-unified-pin');
            if(!gps||!near||!pin.getScreenCTM())return;
            const end=new DOMPoint(near.x,near.y).matrixTransform(pin.getScreenCTM());
            const pos=gps.getBoundingClientRect();
            const distance=Math.abs(end.x-pos.left-pos.width/2);
            const open=Math.min(1,Math.max(0,1-distance/70));
            door.style.transform='scaleX('+(1-.94*(size>1?1:open))+')';
        });
        document.addEventListener('lup:route-frame',event=>{
            const {progress:p,still}=event.detail;
            phase=p;
            if(!scene.closest('.lup-finale-globe'))globe(p);
                const current=Math.min(2,Math.floor(p*3));
            chapter.querySelectorAll('.lup-arrival-flow li').forEach((li,i)=>{
                const reveal=still?1:Math.max(0,Math.min(1,(p-i*.26)/.2));
                li.style.setProperty('--step-reveal',String(reveal*reveal*(3-2*reveal)));
                li.classList.toggle('lup-step-current',still||i===current);
            });
        });
    };
    document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
