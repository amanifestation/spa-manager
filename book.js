/* LUUNA booking pop-up — paste once on the website:
   <script src="https://app.luuna.my/book.js" data-branch="BRANCH_ID" defer></script>
   Then any link to the booking page, or any element with data-luuna-book, opens the booking form
   (a page with its own buttons can call LuunaBook.open({url:'https://app.luuna.my/?book=…'}) too)
   in a pop-up on the same page. Optional on a button: data-consult (straight to the free
   consultation), data-service="ID" (straight to one treatment). Optional on the script tag:
   data-float="Tempah Sekarang" (a floating button), data-color="#14120F".
   When a booking is sent the page receives a "luuna:booked" event, and Meta Pixel / Google tags
   on the website (if any) are told about it. */
(function(){
 if(window.LuunaBook)return;
 var S=document.currentScript||{getAttribute:function(){return null;},src:''};
 var A=function(k){return S.getAttribute?S.getAttribute(k):null;};
 var base=A('data-base')||(S.src?S.src.replace(/book\.js(\?.*)?$/,''):'');
 var BR=A('data-branch')||'',FLOAT=A('data-float'),COL=A('data-color')||'#14120F';
 var ov=null,box=null,fr=null,src='',done=false,keepOverflow='',lastFocus=null;
 var host;try{host=new URL(base,location.href).host;}catch(e){host='';}
 var CSSON=false;
 function css(){
  if(CSSON)return;CSSON=true;var s=document.createElement('style');
  s.textContent='.lnb-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(15,13,10,.55);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}'+
  '.lnb-ov.lnb-on{opacity:1}.lnb-box{position:relative;width:min(460px,94vw);height:min(760px,92vh);background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.35);transform:translateY(14px);transition:transform .22s}'+
  '.lnb-on .lnb-box{transform:none}.lnb-box iframe{position:relative;z-index:1;width:100%;height:100%;border:0;display:block;background:#fff;transition:opacity .2s}'+
  '.lnb-x{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#14120F;font:22px/36px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15);z-index:2;padding:0}'+
  '.lnb-x:focus-visible{outline:2px solid '+COL+';outline-offset:2px}'+
  '.lnb-load{position:absolute;inset:0;display:grid;place-items:center;font:14px system-ui,sans-serif;color:#8a8275}'+
  '.lnb-fab{position:fixed;right:18px;bottom:18px;z-index:2147482999;border:0;border-radius:999px;padding:14px 22px;background:'+COL+';color:#fff;font:600 15px system-ui,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.25);cursor:pointer}'+
  '@media (max-width:560px){.lnb-box{width:100vw;height:100%;max-height:none;border-radius:0}.lnb-ov{align-items:stretch}}';
  document.head.appendChild(s);
 }
 function pass(){var q,o=[];try{q=new URLSearchParams(location.search);}catch(e){return '';}
  ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid','ttclid','ref'].forEach(function(k){var v=q.get(k);if(v)o.push(k+'='+encodeURIComponent(v));});
  return o.length?'&'+o.join('&'):'';}
 function url(o){if(o.url){var x=String(o.url);if(!/[?&]embed=1/.test(x))x+=(x.indexOf('?')<0?'?':'&')+'embed=1';return x;}var u=base+'?book='+encodeURIComponent(o.branch||BR)+'&embed=1';if(o.consult)u+='&c=1';if(o.service)u+='&svc='+encodeURIComponent(o.service);return u+pass();}
 function build(){
  if(ov)return;css();
  ov=document.createElement('div');ov.className='lnb-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Tempahan');ov.style.display='none';
  box=document.createElement('div');box.className='lnb-box';
  var x=document.createElement('button');x.className='lnb-x';x.type='button';x.setAttribute('aria-label','Tutup');x.innerHTML='&times;';x.onclick=close;
  var ld=document.createElement('div');ld.className='lnb-load';ld.textContent='Memuatkan…';
  box.appendChild(ld);box.appendChild(x);ov.appendChild(box);document.body.appendChild(ov);
  ov.addEventListener('click',function(e){if(e.target===ov)close();});
 }
 function open(o){
  o=o||{};build();var u=url(o);lastFocus=document.activeElement;
  if(!fr||done||u!==src){if(fr)fr.remove();fr=document.createElement('iframe');fr.title='Tempahan';fr.setAttribute('allow','clipboard-write');fr.style.opacity='0';fr.onload=function(){this.style.opacity='1';};fr.src=u;src=u;done=false;box.insertBefore(fr,box.lastChild);}
  keepOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
  var fb=document.querySelector('.lnb-fab');if(fb)fb.style.display='none';
  ov.style.display='flex';requestAnimationFrame(function(){ov.classList.add('lnb-on');});
  setTimeout(function(){var x=box.querySelector('.lnb-x');if(x)x.focus();},60);
 }
 function close(){
  if(!ov||ov.style.display==='none')return;ov.classList.remove('lnb-on');
  setTimeout(function(){ov.style.display='none';var fb=document.querySelector('.lnb-fab');if(fb)fb.style.display='';},200);document.documentElement.style.overflow=keepOverflow;
  try{if(lastFocus&&lastFocus.focus)lastFocus.focus();}catch(e){}
 }
 window.addEventListener('message',function(e){
  var d=e.data;if(!d||!d.luuna||!fr||e.source!==fr.contentWindow)return;
  if(d.type==='close')close();
  if(d.type==='booked'){done=true;
   try{if(window.fbq)window.fbq('track','Schedule',{content_name:d.service,value:d.value||0,currency:'MYR'});}catch(x){}
   try{if(window.gtag)window.gtag('event','generate_lead',{event_category:'booking',event_label:d.service,value:d.value||0,currency:'MYR'});}catch(x){}
   try{(window.dataLayer=window.dataLayer||[]).push({event:'luuna_booking',luuna_service:d.service,luuna_value:d.value||0,luuna_consult:!!d.consult});}catch(x){}
   try{if(window.ttq)window.ttq.track('PlaceAnOrder',{content_name:d.service,value:d.value||0,currency:'MYR'});}catch(x){}
   try{window.dispatchEvent(new CustomEvent('luuna:booked',{detail:d}));}catch(x){}}
 });
 document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
 document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target.closest('[data-luuna-book],.luuna-book,a[href*="?book="]'):null;if(!t)return;
  var o={consult:t.hasAttribute('data-consult'),service:t.getAttribute('data-service')||''};
  if(t.tagName==='A'&&!t.hasAttribute('data-luuna-book')&&!t.classList.contains('luuna-book')){
   var h;try{h=new URL(t.href,location.href);}catch(x){return;}
   if(host&&h.host!==host)return;
   o.branch=h.searchParams.get('book')||BR;if(h.searchParams.get('svc'))o.service=h.searchParams.get('svc');if(h.searchParams.get('c')==='1')o.consult=true;
   if(h.searchParams.get('m'))return;}
  e.preventDefault();open(o);
 },true);
 if(FLOAT){var go=function(){var b=document.createElement('button');b.className='lnb-fab';b.type='button';b.textContent=FLOAT;b.onclick=function(){open({});};css();document.body.appendChild(b);};
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);}
 window.LuunaBook={open:open,close:close};
})();
