/* Control Tower shell: rearranges a Freightworks game into the shared layout.
   Works on the game's existing elements (#stats, .adv clock, #nav, #map, #dmk, #feed, .lower),
   so game rules, numbers and saves are untouched. */
(function(){
'use strict';
var cs=document.currentScript,ds=(cs&&cs.dataset)||{};
var LABELS={};try{LABELS=JSON.parse(ds.labels||'{}')}catch(e){}
var ROOT=(cs&&cs.src||'').replace(/shell\/control-tower\.js.*$/,'');
var I={
 map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
 fleet:'<rect x="2" y="7" width="12" height="9" rx="1"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
 crew:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
 cars:'<rect x="3" y="6" width="18" height="10" rx="1"/><path d="M3 11h18"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
 work:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM8 11h8M8 15h6"/>',
 places:'<path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 money:'<path d="M3 17l5-5 4 4 8-9"/><path d="M15 7h5v5"/>',
 bell:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/>',
 home:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
};
var KIND={dash:'map',fleet:'fleet',drivers:'crew',captains:'crew',cars:'cars',jobs:'work',cargo:'work',locations:'places',lanes:'places'};
var svg=function(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[k]+'</svg>'};
var $=function(s,r){return (r||document).querySelector(s)};

function font(){if($('link[data-ct-font]'))return;var l=document.createElement('link');l.rel='stylesheet';l.dataset.ctFont='1';
 l.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap';document.head.appendChild(l)}

function init(){
 var b=document.body;b.classList.add('ct');if(ds.accent)b.style.setProperty('--ct-accent',ds.accent);font();
 var nav=$('#nav'),top=$('.top'),clk=$('.adv.clk');if(!nav||!top||!clk)return;
 // Inbox: the wire moves into a drawer opened from a bell in the top bar
 var feed=$('#feed'),fpanel=feed&&feed.closest('.panel'),wireName=fpanel&&fpanel.querySelector('h2')?fpanel.querySelector('h2').textContent:'Inbox';
 var drawer=document.createElement('aside');drawer.className='ct-drawer';drawer.id='ct-inbox';drawer.setAttribute('aria-label','Inbox');drawer.setAttribute('aria-hidden','true');
 drawer.innerHTML='<header><h2>Inbox · '+wireName+'</h2><button class="btn sm" type="button" data-ct="close">Close</button></header>';
 var scrim=document.createElement('div');scrim.className='ct-scrim';scrim.dataset.ct='close';
 if(feed){drawer.appendChild(feed)}if(fpanel)fpanel.remove();
 document.body.append(scrim,drawer);
 var bell=document.createElement('button');bell.type='button';bell.className='ct-bell';bell.dataset.ct='inbox';bell.setAttribute('aria-controls','ct-inbox');
 bell.innerHTML=svg('bell')+'<b></b>';top.appendChild(bell);
 var seen=feed?feed.children.length:0;
 function unread(){if(!feed)return;var n=Math.max(0,feed.children.length-seen);if(drawer.classList.contains('on')){seen=feed.children.length;n=0}
  bell.querySelector('b').textContent=n?(n>99?'99+':n):'';bell.setAttribute('aria-label','Inbox'+(n?', '+n+' new':''))}
 if(feed)new MutationObserver(unread).observe(feed,{childList:true});unread();
 function inbox(on){drawer.classList.toggle('on',on);scrim.classList.toggle('on',on);drawer.setAttribute('aria-hidden',!on);bell.setAttribute('aria-expanded',on);
  if(on){seen=feed?feed.children.length:0;unread();drawer.querySelector('button').focus()}else bell.focus()}

 // Money: the lower half of the old dashboard becomes its own section
 var lower=$('#pg-dash .lower');
 if(lower){var mh=document.createElement('div');mh.className='ct-moneyhead';mh.innerHTML='<h2>Money</h2><p>Margins, cash and the ledger. The market and rates stay in the inspector on the map.</p>';
  $('#pg-dash').insertBefore(mh,lower)}
 function money(on){b.classList.toggle('ct-money',on);decorate()}

 // Rail: icons, game words, a Money slot and a way back to all games
 var busy=false;
 function decorate(){if(busy)return;busy=true;
  nav.querySelectorAll('button.t').forEach(function(t){var id=(t.dataset.act||'').split(':')[1];
   if(!t.querySelector('svg')){var chip=t.querySelector('.chip');var label=LABELS[id]||(id==='dash'?'Map':t.childNodes[0].textContent.trim());
    t.innerHTML=svg(KIND[id]||'work')+'<span>'+label+'</span>';if(chip)t.appendChild(chip)}
   if(b.classList.contains('ct-money'))t.setAttribute('aria-selected','false')});
  var m=nav.querySelector('[data-ct=money]');
  if(!m){m=document.createElement('button');m.className='t';m.type='button';m.setAttribute('role','tab');m.dataset.ct='money';m.innerHTML=svg('money')+'<span>Money</span>';
   var sp=nav.querySelector('.sp');nav.insertBefore(m,sp||null)}
  m.setAttribute('aria-selected',b.classList.contains('ct-money'));
  if(!nav.querySelector('.ct-home')){var h=document.createElement('a');h.className='ct-home';h.href=ROOT||'../';h.innerHTML=svg('home')+'<span>Games</span>';nav.appendChild(h)}
  busy=false}
 new MutationObserver(function(){if(!busy)decorate()}).observe(nav,{childList:true});decorate();

 // Clock dock: short mode labels and seven day cells
 clk.querySelectorAll('.tmode .btn').forEach(function(x){x.setAttribute('aria-label',x.textContent);x.textContent=/live/i.test(x.textContent)?'Live':'Weekly'});
 var days=document.createElement('div');days.className='ct-days';days.setAttribute('aria-hidden','true');
 days.innerHTML='FSSMTWT'.split('').map(function(d){return '<i>'+d+'</i>'}).join('');
 var when=clk.querySelector('.when');if(when)when.after(days);
 var nextB=clk.querySelector('[data-act=next]');
 function dayCells(){var d=($('#clkD')||{}).textContent||'',t=($('#clkT')||{}).textContent||'';
  var m=/day (\d) of 7/.exec(d),day=m?+m[1]-1:0,hm=/(\d\d):(\d\d)/.exec(t),frac=hm&&!b.classList.contains('wk')?(+hm[1]*60+ +hm[2])/1440:0;
  days.querySelectorAll('i').forEach(function(c,i){c.className=i<day?'done':i===day&&(m||frac)?'now':'';c.style.setProperty('--f',i<day?'100%':i===day?Math.round(frac*100)+'%':'0%')});
  if(nextB&&!nextB.disabled)nextB.textContent=m&&b.classList.contains('wk')?'Finish week ▸':'Next week ▸'}
 ['#clkD','#clkT'].forEach(function(s){var e=$(s);if(e)new MutationObserver(dayCells).observe(e,{childList:true,characterData:true,subtree:true})});
 new MutationObserver(dayCells).observe(b,{attributes:true,attributeFilter:['class']});dayCells();

 // Clicks and keys
 document.addEventListener('click',function(e){var t=e.target.closest('[data-ct],[data-act^="tab:"],[data-act="guide"]');if(!t)return;
  var c=t.dataset.ct;
  if(c==='inbox'){inbox(!drawer.classList.contains('on'));return}
  if(c==='close'){inbox(false);return}
  if(c==='money'){var dash=nav.querySelector('[data-act="tab:dash"]');if(dash&&dash.getAttribute('aria-selected')!=='true')dash.click();money(true);window.scrollTo({top:0});return}
  if(t.dataset.act&&t.dataset.act.indexOf('tab:')===0)b.classList.remove('ct-money')},true);
 document.addEventListener('keydown',function(e){var a=document.activeElement;if(a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)||e.metaKey||e.ctrlKey||e.altKey)return;
  if($('.modal.on')||$('.fwa-ov'))return;
  if(e.key==='Escape'&&drawer.classList.contains('on')){inbox(false);return}
  if(e.key==='i'||e.key==='I'){inbox(!drawer.classList.contains('on'));return}
  if(e.key===' '&&(!a||a===document.body)){e.preventDefault();var wk=b.classList.contains('wk');
   if(wk){var n=clk.querySelector('[data-act=next]');if(n&&!n.disabled)n.click()}
   else{var p=clk.querySelector('[data-act="clk:0"]'),on=p&&p.classList.contains('on');var go=on?clk.querySelector('[data-act="clk:'+(b.dataset.ctSpeed||'60')+'"]'):p;
    if(!on){var cur=clk.querySelector('.lvb.on');if(cur)b.dataset.ctSpeed=cur.dataset.act.split(':')[1]}if(go)go.click()}return}
  if(/^[1-9]$/.test(e.key)){var items=nav.querySelectorAll('button.t');var it=items[+e.key-1];if(it)it.click()}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
