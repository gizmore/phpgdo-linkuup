(()=>{
 const init=()=>{
  const form=document.querySelector('#form form');
  const head=document.querySelector('#form .card-title');
  const path=form && new URL(form.action,location.href).pathname;
  if(head && path && /\/(login|register)\.form\.html$/.test(path)){
   const reg=path.endsWith('/register.form.html');
   document.body.classList.add('studio-auth');
   head.insertAdjacentHTML('beforebegin','<div class="auth-orbit"><svg viewBox="0 0 160 68" aria-hidden="true"><ellipse cx="88" cy="33" rx="74" ry="17" transform="rotate(-19 88 33)"/><circle cx="87" cy="33" r="31"/><circle cx="139" cy="7" r="4" fill="#bef4ff"/></svg><span>LinkUUp</span></div>');
   head.insertAdjacentHTML('afterend','<div class="auth-switch">'+(reg?'Schon dabei? <a href="/login.form.html">Einloggen</a>':'Neu hier? <a href="/register.form.html">Registrieren</a>')+'</div>');
  }
  const up=document.querySelector('.lup-back-top');
  if(up)up.addEventListener('click',()=>document.querySelector('#sidebarToggle')?.focus({preventScroll:true}));
  const fitButton=button=>{
   const panel=button.closest('.local-guide');
   if(panel){
    panel.style.removeProperty('top');
    panel.style.removeProperty('bottom');
   }

   const rect=button.getBoundingClientRect();
   const top=72, bottom=window.innerHeight-16;
   if(rect.top>=top && rect.bottom<=bottom)return;
   if(!panel){
    button.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    return;
   }
   // Scrolling the document would change the active category in this pinned scene.
   const delta=rect.top<top ? top-rect.top : bottom-rect.bottom;
   panel.style.top=delta+'px';
   panel.style.bottom=-delta+'px';
  };
  const places=document.querySelectorAll('.lup-destination');
  places.forEach(button=>button.addEventListener('focus',()=>fitButton(button)));
  if(places.length)window.addEventListener('resize',()=>{
   const focused=document.activeElement;
   if(focused?.matches('.lup-destination'))fitButton(focused);
   else document.querySelectorAll('.local-guide').forEach(panel=>{
    panel.style.removeProperty('top');
    panel.style.removeProperty('bottom');
   });
  });
 };
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
document.addEventListener('DOMContentLoaded',()=>{
 const fill=(selector,rows)=>document.querySelectorAll(selector).forEach((el,i)=>{
  el.querySelectorAll('span,h3,p').forEach((node,j)=>{if(rows[i]?.[j])node.textContent=rows[i][j]});
 });
 fill('.lup-arrival-flow li',[['Entdecken','Sieh, was in deiner Nähe los ist.'],['Wählen','Wähle einen Ort für heute.'],['Losgehen','Öffne den Chat vor Ort.']]);
 fill('.lup-finale-copy article',[
 ['01 / AUF DEM WEG','Kaffeeduft um die Ecke.','Du entdeckst das Café am Park. Heute hast du Lust auf Gesellschaft.'],
 ['02 / VOR ORT','Die Tür geht auf.','Jetzt kannst du den Chat des Cafés öffnen. Wer ist gerade hier?'],
 ['03 / IM CHAT','Ein freier Stuhl.','Eine kurze Frage reicht. Vom Fenster winkt dir schon jemand zu.'],
 ['04 / AM FENSTER','Das Handy bleibt in der Tasche.','Du setzt dich dazu. Den Rest erzählt ihr euch am Tisch.']]);
});
