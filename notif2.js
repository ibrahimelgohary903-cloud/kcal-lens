/* Notifications with no setup at all.
   - first run: the three meal reminders are switched on at their default times (09:00, 14:00, 20:00)
   - a card on Today asks for the phone's notification permission, in Arabic, and opens the system
     settings directly when the system will not ask again
   - the same card reports whether a test notification was actually posted, or why it was not
   - a one-time power-saving prompt on phones that stop background apps
   - a quiet notice on the App notices channel after an analysis is saved */
(function(){
var AP=window.AndroidApp;
function AR(){try{return String((window.__L&&window.__L())||document.documentElement.lang||'en').indexOf('ar')===0}catch(e){return false}}
function L(a,e){return AR()?a:e}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function flag(k){try{return localStorage.getItem(k)==='1'}catch(e){return false}}
function setFlag(k){try{localStorage.setItem(k,'1')}catch(e){}}
function st(){var s={allowed:false,meals:[]};try{if(AP&&AP.notifState)s=JSON.parse(AP.notifState())||s}catch(e){}return s}
function dg(){var d={};try{if(AP&&AP.notifDiag)d=JSON.parse(AP.notifDiag())||d}catch(e){}return d}
function hasAS(){try{return !!(AP&&AP.hasAutostart&&String(AP.hasAutostart())==='1')}catch(e){return false}}

/* 1. first run: arm the three meals, once */
function firstRun(){
 if(!AP||!AP.setMeal||flag('kl.n2'))return;
 try{AP.setMeal('b',true,9,0);AP.setMeal('l',true,14,0);AP.setMeal('d',true,20,0)}catch(e){}
 setFlag('kl.n2');
}

var busy=false,lastTest=null;
/* No notification card on the home screen any more. If a notification really fails to post,
   the app says it once, in Arabic, at that moment. */
function failNote(){
 if(flag('kl.nfail'))return;
 var W=document.getElementById('tab-today')||document.body;if(!W)return;
 if(document.getElementById('nt2f'))return;
 var b=el('div','card');b.id='nt2f';
 b.appendChild(el('b',null,L('الإشعارات مش واصلة','Notifications are not arriving')));
 b.appendChild(el('p','note',L('التطبيق حاول يبعتلك إشعار ومش عارف. افتح إعدادات إشعارات التطبيق من هنا مرة واحدة، وبعدها هتوصل عادي.','The app tried to send you a notification and could not. Open the app notification settings here once, and they will arrive after that.')));
 var g=el('button','btn',L('افتح الإعدادات','Open settings'));
 g.onclick=function(){try{if(AP&&AP.openChannel)AP.openChannel();else if(AP&&AP.openNotifSettings)AP.openNotifSettings()}catch(e){}setFlag('kl.nfail');try{b.remove()}catch(e){}};
 b.appendChild(g);
 var n=el('button','btn ghost',L('خلاص','Dismiss'));
 n.onclick=function(){setFlag('kl.nfail');try{b.remove()}catch(e){}};
 b.appendChild(n);
 W.insertBefore(b,W.firstChild);
}
function card(){
 var W=document.getElementById('tab-today');if(!W||!AP||!AP.notifState)return;
 var o2=document.getElementById('nt2pw');if(o2)o2.remove();
 var d=dg();
/* 3. the power-saving prompt, once, only when the phone needs it */
 if(!flag('kl.pw')&&(d.battery===false||hasAS())){
  setFlag('kl.pw');   /* shown once in its life: never on a later launch */
  var pb=el('div','card');pb.id='nt2pw';
  pb.appendChild(el('b',null,L('الموبايل ده بيوقف التطبيقات في الخلفية','This phone stops apps in the background')));
  pb.appendChild(el('p','note',L('وساعتها التنبيه مش هيوصل. افتح الإعدادين دول مرة واحدة وخلاص.','Then the reminder never arrives. Open these two once and you are done.')));
  var row=el('div','row');
  if(d.battery===false){var b3=el('button','btn ghost',L('توفير البطارية','Battery saving'));b3.onclick=function(){try{AP.openBattery()}catch(e){}};row.appendChild(b3)}
  if(hasAS()){var b4=el('button','btn ghost',L('التشغيل التلقائي','Autostart'));b4.onclick=function(){try{AP.openAutostart()}catch(e){}};row.appendChild(b4)}
  pb.appendChild(row);
  var done=el('button','btn ghost',L('تمام، اخفي ده','Done, hide this'));
  done.onclick=function(){setFlag('kl.pw');pb.remove()};
  pb.appendChild(done);
  W.insertBefore(pb,W.firstChild);
 }
}

/* 4. after an analysis is saved, one quiet line on the App notices channel */
window.__kcalSaved=function(){var r={ok:true};try{if(AP&&AP.notifyAnalysis)r=JSON.parse(AP.notifyAnalysis()||'{}')||r}catch(e){}if(r&&r.ok===false)failNote()};

/* 5. keep the card honest when the app comes back to the front */
var prevPerm=window.onNotifPerm;
window.onNotifPerm=function(ok){try{if(prevPerm)prevPerm(ok)}catch(e){}card()};
document.addEventListener('visibilitychange',function(){if(!document.hidden)card()});
window.addEventListener('focus',function(){card()});

/* 6. Diagnostics is hidden: long-press the version line in Settings to show it */
function revealDiag(){
 var d=document.getElementById('sec-diag');if(!d)return;
 d.style.display='';
 try{if(window.__settingsPaint)window.__settingsPaint()}catch(e){}
 try{window.renderDiag&&window.renderDiag()}catch(e){}
}
function wireVersion(){
 var host=document.querySelector('#tab-settings [data-sec="app"] .gbody');
 if(!host)return;
 var line=document.getElementById('verline');
 if(!line){
  var v='';try{v=AP&&AP.versionName?AP.versionName():''}catch(e){}
  if(!v)return;                       /* no bridge, no version: nothing to show, and nothing to long-press */
  line=el('p','note','Kcal Lens '+v);
  line.id='verline';
  host.appendChild(line);
 }
 if(line.__lp)return;line.__lp=1;
 var t=null;
 function down(){t=setTimeout(revealDiag,700)}
 function up(){if(t){clearTimeout(t);t=null}}
 line.addEventListener('touchstart',down,{passive:true});
 line.addEventListener('touchend',up);line.addEventListener('touchmove',up);
 line.addEventListener('mousedown',down);line.addEventListener('mouseup',up);line.addEventListener('mouseleave',up);
}

/* wrap the Today render so the card survives every re-render */
function wrap(){
 if(window.renderToday&&!window.__rtWrapped){
  var f=window.renderToday;
  window.renderToday=function(){f.apply(null,arguments);try{card()}catch(e){}};
  window.__rtWrapped=1;
 }
 try{card()}catch(e){}
 try{wireVersion()}catch(e){}
}
function boot(){
 firstRun();
 wrap();
 setTimeout(wireVersion,1200);
 setTimeout(function(){if(window.renderNotif)try{window.renderNotif()}catch(e){}},400);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
