/* Refresh, 2.0.3.
   - the day can change while the app is open: on resume, on visibilitychange and once a minute,
     if Today was showing the old "today", it moves to the new day and repaints
   - pulling down on Today or Progress re-reads the saved state and repaints that tab */
(function(){
if(window.__klRefresh)return;window.__klRefresh=1;
function AR(){try{return String((window.__L&&window.__L())||document.documentElement.lang||'en').indexOf('ar')===0}catch(e){return false}}
function L(a,e){return AR()?a:e}
function key(){try{return window.Data?Data.key():''}catch(e){return ''}}
function vd(){try{return window.__viewDate?window.__viewDate():''}catch(e){return ''}}

/* 1. the day rolled over while the app was open */
var seen=key();
function checkDay(){
  var t=key();if(!t||t===seen)return;
  var was=seen;seen=t;
  if(vd()===was){                        /* he was looking at the old today, follow it */
    if(window.__setViewDate)window.__setViewDate(t);
    if(window.renderToday)renderToday();
    if(window.renderAddCtx)renderAddCtx();
  }
}
document.addEventListener('visibilitychange',function(){if(!document.hidden)checkDay()});
window.addEventListener('focus',checkDay);
window.addEventListener('pageshow',checkDay);
setInterval(checkDay,60000);
if(window.goTab){var g=window.goTab;window.goTab=function(){checkDay();return g.apply(null,arguments)}}

/* 2. pull down to refresh, on Today and Progress only */
var TH=70,startY=0,dy=0,on=false,hold=false,ind=null;
function tab(){var b=document.querySelector('#tabbar button.on');return b&&b.dataset.t?b.dataset.t:'today'}
function want(){var t=tab();return t==='today'||t==='progress'}
function box(){
  if(ind&&ind.parentNode)return ind;
  ind=document.createElement('div');ind.id='klpull';
  ind.style.cssText='position:fixed;left:50%;top:8px;z-index:9999;padding:9px 18px;border-radius:999px;'+
   'background:#fff;color:#111;font:600 13px system-ui,-apple-system,sans-serif;'+
   'box-shadow:0 6px 20px rgba(0,0,0,.18);opacity:0;pointer-events:none;'+
   'transform:translate(-50%,-56px);transition:opacity .15s,transform .15s;direction:inherit';
  document.body.appendChild(ind);return ind;
}
function show(d){
  var e=box(),p=Math.min(1,d/TH);
  e.style.opacity=String(p);
  e.style.transform='translate(-50%,'+Math.round(-56+56*p)+'px)';
  e.textContent=d>=TH?L('سيب عشان تحدّث','Release to refresh'):L('اسحب للتحديث','Pull to refresh');
}
function hide(){if(ind){ind.style.opacity='0';ind.style.transform='translate(-50%,-56px)'}}
function top(){var s=document.scrollingElement||document.documentElement;return (s.scrollTop||0)<=0&&(window.scrollY||0)<=0}

document.addEventListener('touchstart',function(e){
  if(!want()||hold||e.touches.length!==1||!top())return;
  startY=e.touches[0].clientY;dy=0;on=true;
},{passive:true});
document.addEventListener('touchmove',function(e){
  if(!on)return;
  if(!e.touches[0]){on=false;hide();return}
  dy=e.touches[0].clientY-startY;
  if(dy<=0){on=false;hide();return}
  show(dy);
},{passive:true});
document.addEventListener('touchend',function(){
  if(!on)return;on=false;var d=dy;dy=0;
  if(d>=TH){
    hold=true;var e=box();e.textContent=L('بنحدّث…','Refreshing…');e.style.opacity='1';e.style.transform='translate(-50%,0)';
    setTimeout(function(){try{refresh()}finally{hide();hold=false}},200);
  }else hide();
},{passive:true});
document.addEventListener('touchcancel',function(){on=false;dy=0;hide()},{passive:true});

/* re-read what is saved, then repaint the tab he is on */
function refresh(){
  try{
    var raw=localStorage.getItem('mm.state.v1'),o=raw?JSON.parse(raw):null;
    if(o&&o.v===1&&o.days&&typeof o.days==='object'&&Array.isArray(o.weights)&&Array.isArray(o.favs)&&Array.isArray(o.recents)&&window.Data)Data.setState(o);
  }catch(e){}
  checkDay();
  if(window.goTab)goTab(tab());            /* repaints the tab he is on */
  else if(window.renderToday)renderToday();
  if(window.toast)toast(L('اتحدّث','Updated'));
}
window.__klPull={refresh:refresh,checkDay:checkDay,show:show,hide:hide,seen:function(){return seen}};
})();
