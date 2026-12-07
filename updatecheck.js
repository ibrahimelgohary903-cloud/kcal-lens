/* Update check, 2.0.7.
   The app already checked once, 1.5 seconds after the page loaded. That is why a release that
   appeared while he was using the app never reached him until he pressed "check for update".
   This adds the check on the way back into the app and a slow one while it stays open, so the
   notice arrives without a tap. */
(function(){
if(window.__klUpd)return;window.__klUpd=1;
var MIN=3*60*1000,last=Date.now();
function go(){
  var t=Date.now();
  if(t-last<MIN)return;
  last=t;
  try{if(window.checkUp)checkUp(false)}catch(e){}
}
document.addEventListener('visibilitychange',function(){if(!document.hidden)go()});
window.addEventListener('focus',go);
window.addEventListener('pageshow',go);
setInterval(go,30*60*1000);
})();
