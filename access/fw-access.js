/* Freightworks access: free sample vs paid licence.
   Shared by every game and by the pricing, checkout and activate pages.
   TEST MODE: licences are made and checked in the browser only. This keeps honest
   players honest but is not real protection; see access/README.md for going live. */
(function(){
'use strict';
var LKEY='freightworks-license-v1';
var FREE_WEEKS=8;
var TEST_MODE=true;
var PLANS={
  student:{id:'student',name:'Full unlock',tag:'STU',seats:1,price:12,studentPrice:6},
  classroom:{id:'classroom',name:'Classroom',tag:'CLS',seats:40,seatPrice:6,minSeats:20},
  campus:{id:'campus',name:'Campus',tag:'CAM',seats:0}
};
var TAGS={STU:'student',CLS:'classroom',CAM:'campus'};
var AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
// Root of the site, worked out from this script's own address, so links work from any folder
var cs=document.currentScript,me=cs&&cs.src||'',IN_GAME=!!(cs&&cs.hasAttribute('data-game'));
var ROOT=me?me.replace(/access\/fw-access\.js.*$/,''):'/';

function sum(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%1000003;return AL[h%AL.length]}
function makeCode(plan){var t=PLANS[plan].tag,b='';
  var r=new Uint32Array(8);(window.crypto||{getRandomValues:function(a){for(var i=0;i<a.length;i++)a[i]=Math.random()*4e9;return a}}).getRandomValues(r);
  for(var i=0;i<8;i++)b+=AL[r[i]%AL.length];
  var body='FW-'+t+'-'+b.slice(0,4)+'-'+b.slice(4);return body+'-'+sum(body)}
function parseCode(c){c=String(c||'').trim().toUpperCase().replace(/\s+/g,'');
  var m=/^FW-(STU|CLS|CAM)-([A-Z2-9]{4})-([A-Z2-9]{4})-([A-Z2-9])$/.exec(c);if(!m)return null;
  var body='FW-'+m[1]+'-'+m[2]+'-'+m[3];if(sum(body)!==m[4])return null;
  return {code:c,plan:TAGS[m[1]]}}
function read(){try{var l=JSON.parse(localStorage.getItem(LKEY)||'null');if(!l||!parseCode(l.code))return null;
  if(l.expires&&Date.now()>l.expires)return Object.assign(l,{expired:true});return l}catch(e){return null}}
function write(l){try{localStorage.setItem(LKEY,JSON.stringify(l))}catch(e){}return l}
function licensed(){var l=read();return !!(l&&!l.expired)}
function yearFromNow(){return Date.now()+365*864e5}
// One-time unlocks never expire; only a Campus site licence runs by the year
function expiry(plan){return plan==='campus'?yearFromNow():null}
// Student email: .edu, or a college domain abroad such as .ac.uk or .edu.au
function isStudentEmail(e){return /@([a-z0-9-]+\.)*([a-z0-9-]+\.(edu|ac\.[a-z]{2}|edu\.[a-z]{2}))$/i.test(String(e||'').trim())}
// UConn offer (marketing and testing): any @uconn.edu address, including subdomains such as alumni or students, unlocks free
function isUconnEmail(e){return /@([a-z0-9-]+\.)*uconn\.edu$/i.test(String(e||'').trim())}
function priceFor(plan,info){info=info||{};var p=PLANS[plan];if(plan==='student')return isUconnEmail(info.email)?0:isStudentEmail(info.email)?p.studentPrice:p.price;
  if(plan==='classroom')return p.seatPrice*seatCount(info.seats);return null}
// Classroom seats: whole students from the minimum up to 500, the same number the summary, the price and the licence use
function seatCount(v){return Math.max(PLANS.classroom.minSeats,Math.min(500,Math.round(+v||PLANS.classroom.minSeats)))}

// Buying: in test mode this only records the purchase in this browser
function purchase(plan,info){var p=PLANS[plan];if(!p)throw new Error('Unknown plan');
  var code=makeCode(plan),l={code:code,plan:plan,role:plan==='student'?'student':'admin',name:info.name||'',email:info.email||'',
    school:info.school||'',seats:plan==='classroom'?seatCount(info.seats||p.seats):p.seats,paid:priceFor(plan,info),studentEmail:isStudentEmail(info.email),offer:plan==='student'&&isUconnEmail(info.email)?'uconn':undefined,
    bought:Date.now(),expires:expiry(plan),test:TEST_MODE};
  return write(l)}
// Redeeming a code: a student code, or a class or campus code from an instructor
function redeem(code,info){var c=parseCode(code);if(!c)return {ok:false,why:'That code is not valid. Check it against the email or slip from your instructor.'};
  // The same code again keeps its end date: re-entering an expired Campus code must not restart the year
  var cur=read();if(cur&&cur.code===c.code){if(cur.expired)return {ok:false,why:'That code has expired. See plans to renew, or ask your instructor for a new code.'};return {ok:true,license:cur}}
  var l=write({code:c.code,plan:c.plan,role:c.plan==='student'?'student':'member',name:(info&&info.name)||'',school:(info&&info.school)||'',
    redeemed:Date.now(),expires:expiry(c.plan),test:TEST_MODE});return {ok:true,license:l}}
// What to call a licence in a sentence: the Student plan is now a one-time Full unlock, not a 'plan'
var LABELS={student:'Full unlock',classroom:'Classroom licence',campus:'Campus licence'};
function planLabel(plan){return LABELS[plan]||'Freightworks licence'}
function clear(){try{localStorage.removeItem(LKEY)}catch(e){}}

/* ---------- in-game gate ---------- */
var css='.fwa-pill{position:fixed;left:12px;bottom:12px;z-index:8;display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:999px;background:#14181e;color:#f2efe8;border:1px solid #4a5666;font:600 13px/1.2 Inter,system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.35)}'+
 '.fwa-pill a{color:#ff9f43;text-decoration:none;font-weight:700}.fwa-pill a:focus-visible{outline:2px solid #ffd23f;outline-offset:2px}'+
 '.fwa-pill button{background:none;border:0;color:#aeb8c4;font:inherit;cursor:pointer;padding:0 2px;min-height:24px}'+
 '.fwa-ov{position:fixed;inset:0;z-index:9999;background:rgba(10,13,18,.82);display:flex;align-items:center;justify-content:center;padding:16px}'+
 '.fwa-box{max-width:520px;width:100%;background:#232a33;color:#f2efe8;border:1px solid #4a5666;border-radius:16px;padding:26px 24px;font:15px/1.5 Inter,system-ui,sans-serif}'+
 '.fwa-box h2{font:800 26px/1.1 Inter,system-ui,sans-serif;letter-spacing:-.02em;margin:0 0 10px}.fwa-box p{margin:0 0 12px;color:#d5dbe2}'+
 '.fwa-box ul{margin:0 0 18px;padding-left:20px;color:#d5dbe2}.fwa-row{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px}'+
 '.fwa-b{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border-radius:10px;font-weight:700;text-decoration:none;border:1px solid #4a5666;color:#f2efe8;background:#2d3641;font-size:16px;cursor:pointer}'+
 '.fwa-b.y{background:#ff7a1a;border-color:#ff7a1a;color:#1b1205}.fwa-b:focus-visible{outline:3px solid #fff;outline-offset:2px}.fwa-s{font-size:13px;color:#aeb8c4;margin-top:14px}';
var shown=false,ov=null,pill=null,game=(cs&&cs.getAttribute('data-game'))||document.title;
function style(){if(document.getElementById('fwa-css'))return;var s=document.createElement('style');s.id='fwa-css';s.textContent=css;document.head.appendChild(s)}
function back(){return encodeURIComponent(location.pathname+location.search)}
function paywall(){if(ov)return;style();ov=document.createElement('div');ov.className='fwa-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','fwa-h');
  ov.innerHTML='<div class="fwa-box"><h2 id="fwa-h">Your free sample is over</h2>'+
   '<p>You have played the first '+FREE_WEEKS+' weeks of '+(game||'this game')+'. Your company is saved, so you can pick up right here.</p>'+
   '<ul><li>One payment unlocks full seasons in every game, for good</li><li>$12, or $6 with a student email</li><li>UConn students and alumni: free with your @uconn.edu email</li><li>Or enter a class code from your instructor</li></ul>'+
   '<div class="fwa-row"><a class="fwa-b y" href="'+ROOT+'pricing/?from='+back()+'">Unlock for $12 ($6 students)</a><a class="fwa-b" href="'+ROOT+'activate/?from='+back()+'">I have a code</a></div>'+
   '<p class="fwa-s">Starting a new company is still free, and you can replay the first '+FREE_WEEKS+' weeks as often as you like.</p>'+
   '<div class="fwa-row" style="margin-top:6px"><button class="fwa-b" type="button" data-fwa="close">Back to my company</button></div></div>';
  var was=document.activeElement;document.body.appendChild(ov);ov.querySelector('a').focus();
  // One close path: drop the key listener and give focus back to the button that was pressed (Next week), so keyboard play carries on
  function close(){if(!ov)return;ov.remove();ov=null;document.removeEventListener('keydown',k,true);if(was&&was.focus&&document.contains(was))was.focus()}
  function k(e){if(!ov)return;if(e.key==='Escape'){e.preventDefault();close();return}
    if(e.key==='Tab'){var f=ov.querySelectorAll('a,button'),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}
  ov.addEventListener('click',function(e){if(e.target===ov||e.target.dataset.fwa==='close')close()});
  document.addEventListener('keydown',k,true)}
function showPill(week){if(licensed()){if(pill){pill.remove();pill=null}return}style();
  if(!pill){pill=document.createElement('div');pill.className='fwa-pill';pill.setAttribute('role','status');document.body.appendChild(pill)}
  lift();var left=Math.max(0,FREE_WEEKS-(week||1)+1);if(pill._w===week)return;pill._w=week;
  pill.innerHTML='<span>Free sample'+(week?' · '+(left?left+' week'+(left===1?'':'s')+' left':'finished'):'')+'</span><a href="'+ROOT+'pricing/?from='+back()+'">Unlock</a>'}
// Keep the pill clear of a game's own bottom bar (tab bar, Next week dock) so it never covers a button.
// It sits under game dialogs (z-index 8) and only looks at short fixed bars, not full-screen overlays.
function lift(){if(!pill)return;var b=12,x=Math.min(60,innerWidth/2),y=innerHeight-4;
  pill.style.visibility='hidden';var els=document.elementsFromPoint?document.elementsFromPoint(x,y):[];pill.style.visibility='';
  for(var i=0;i<els.length;i++){for(var e=els[i];e&&e!==document.body;e=e.parentElement){var st=getComputedStyle(e);
    if(st.position==='fixed'||st.position==='sticky'){var r=e.getBoundingClientRect();if(r.height>0&&r.height<innerHeight*.4)b=Math.max(b,innerHeight-r.top+8);break}}}
  pill.style.bottom=b+'px'}
var lt;function relift(){clearTimeout(lt);lt=setTimeout(lift,150)}addEventListener('resize',relift);document.addEventListener('click',relift,true);
// Games call ok(week) before playing into a new week. week is the week about to be played (1-based).
function ok(week){if(licensed())return true;showPill(week);if(!week||week<=FREE_WEEKS)return true;
  if(!shown||!ov){shown=true;paywall()}return false}

window.FWAccess={FREE_WEEKS:FREE_WEEKS,TEST_MODE:TEST_MODE,PLANS:PLANS,ROOT:ROOT,ok:ok,licensed:licensed,license:read,
  purchase:purchase,redeem:redeem,priceFor:priceFor,planLabel:planLabel,seatCount:seatCount,isStudentEmail:isStudentEmail,isUconnEmail:isUconnEmail,clear:clear,parseCode:parseCode,pill:showPill};
if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
function init(){if(IN_GAME&&!pill)showPill(0)} // the game may already have shown its week
})();
