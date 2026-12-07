(function(){
var $=function(i){return document.getElementById(i)},r=Math.round;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var MEALS=[['breakfast','Breakfast'],['lunch','Lunch'],['dinner','Dinner'],['snack','Snack']];
var openMeals={};try{openMeals=JSON.parse(localStorage.getItem('kl.meals')||'{}')||{}}catch(e){openMeals={}}
function saveMeals(){try{localStorage.setItem('kl.meals',JSON.stringify(openMeals))}catch(e){}}
var viewDate=Data.key(),curMeal=(function(){var h=new Date().getHours();return h<11?'breakfast':h<16?'lunch':h<21?'dinner':'snack'})(),curTab='today';
function mealName(k){return MEALS.filter(function(m){return m[0]===k})[0][1]}
function dloc(){return (window.__L&&window.__L()==='ar')?'ar-EG':'en-GB'}
function dlabel(k){var t=Data.key();if(k===t)return (window.__L&&window.__L()==='ar')?'النهاردة':'Today';var d=new Date(k+'T12:00:00'),y=new Date();y.setDate(y.getDate()-1);if(k===Data.key(y))return (window.__L&&window.__L()==='ar')?'امبارح':'Yesterday';return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}
function shiftDay(n){var d=new Date(viewDate+'T12:00:00');d.setDate(d.getDate()+n);var k=Data.key(d);if(k>Data.key())return;viewDate=k;renderToday();renderAddCtx()}
function toast(t){var T=$('toast');T.textContent=t;T.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(function(){T.hidden=true},1800)}
/* tabs */
var backStack=[],backGuard=0;
function goTab(t){if(!backGuard&&t!==curTab&&typeof curTab!=='undefined'){backStack.push(curTab);if(backStack.length>12)backStack.shift()}curTab=t;document.querySelectorAll('.tab').forEach(function(s){s.hidden=s.id!=='tab-'+t});document.querySelectorAll('#tabbar button').forEach(function(b){b.classList.toggle('on',b.dataset.t===t)});window.scrollTo(0,0);if(t==='today')renderToday();if(t==='progress')renderProgress();if(t==='profile')renderProfile();if(t==='add')renderAddCtx();if(t==='settings')renderSettings();if(window.__translate)window.__translate()}
window.goTab=goTab;window.toast=toast;window.__viewDate=function(){return viewDate};window.__setViewDate=function(k){if(k)viewDate=k};window.renderToday=renderToday;window.renderProgress=renderProgress;window.renderAddCtx=renderAddCtx;
document.querySelectorAll('#tabbar button').forEach(function(b){b.onclick=function(){goTab(b.dataset.t)}});
/* add context */
function renderAddCtx(){var ar=(window.__L&&window.__L()==='ar');$('addto').textContent=(ar?'بيتضاف على ':'Adding to ')+dlabel(viewDate)+(ar?'، على إنه:':', as:');var C=$('mealchips');C.innerHTML='';MEALS.forEach(function(m){var b=el('button','chip'+(m[0]===curMeal?' on':''),m[1]);b.onclick=function(){curMeal=m[0];renderAddCtx()};C.appendChild(b)})}
window.addItem=function(it,food,silent){var rec=food;Data.mutate(function(S,day){day(viewDate).items.push({id:(window.__lastId=Data.uid()),meal:curMeal,name:it.name,u:it.u||'g',g:it.g,kcal:it.kcal,p:it.p,c:it.c,f:it.f,n:it.n||null,uk:it.uk||null,en:it.en||null,ar:it.ar||'',t:Date.now(),th:it.th||null,hh:it.hh||null});
  if(rec&&rec.name){S.recents=S.recents.filter(function(x){return x.name!==rec.name});S.recents.unshift({name:rec.name,ar:rec.ar||'',kcal:rec.kcal,p:rec.p,c:rec.c,f:rec.f,unit:rec.unit,unitName:rec.unitName,uk:rec.uk||'',ug:rec.ug||0,l:rec.l?1:0});S.recents=S.recents.slice(0,12)}});
  var _ar=(window.__L&&window.__L()==='ar'),_T=window.__t||function(x){return x};
  toast(_ar?('اتضاف لـ'+_T(mealName(curMeal))+' ('+dlabel(viewDate)+')'):('Added to '+mealName(curMeal)+' ('+dlabel(viewDate)+')'));renderToday()};
/* favorites button in manual */
function favState(){var f=window.__curFood&&window.__curFood();return f}
$('fav').onclick=function(){var f=window.__curFood();var S=Data.get(),has=S.favs.some(function(x){return x.name===f.name});Data.mutate(function(S){if(has)S.favs=S.favs.filter(function(x){return x.name!==f.name});else S.favs.unshift({name:f.name,ar:f.ar||'',kcal:f.kcal,p:f.p,c:f.c,f:f.f,unit:f.unit,unitName:f.unitName,uk:f.uk||'',ug:f.ug||0,l:f.l?1:0,note:f.note||''})});refFav()};
function refFav(){var f=window.__curFood&&window.__curFood();if(!f)return;var fv=$('fav');if(!fv)return;var has=Data.get().favs.some(function(x){return x.name===f.name});$('fav').innerHTML=has?'&#9733;':'&#9734;';$('fav').classList.toggle('on',has)}
window.refFav=refFav;setInterval(refFav,600);
/* today */
function ring(eaten,goal){var AC=window.__accColors?window.__accColors():{a1:'#2aa8ff',a2:'#7b5cff',a3:'#ff7a3d'};var R=54,C=2*Math.PI*R,p=Math.min(1,eaten/goal),over=eaten>goal;return '<svg viewBox="0 0 140 140" width="132" height="132"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+AC.a1+'"/><stop offset=".55" stop-color="'+AC.a2+'"/><stop offset="1" stop-color="'+AC.a3+'"/></linearGradient></defs><circle cx="70" cy="70" r="'+R+'" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="12"/><circle cx="70" cy="70" r="'+R+'" fill="none" stroke="'+(over?'#ff7a3d':'url(#rg)')+'" stroke-width="12" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-p)).toFixed(1)+'" transform="rotate(-90 70 70)"/></svg>'}
function bar(lbl,v,t,col){var p=Math.min(100,t?v/t*100:0);return '<div class="mb"><div class="mbh"><span>'+lbl+'</span><span dir="ltr">'+r(v)+' / '+t+' g</span></div><div class="mbt"><i style="width:'+p+'%;background:'+col+'"></i></div></div>'}
function renderToday(){var AC=window.__accColors?window.__accColors():{a1:'#2aa8ff',a2:'#7b5cff',a3:'#ff7a3d'};var P=Data.get().profile,T=Data.targets(),tt=Data.totals(viewDate),D=Data.getDay(viewDate),W=$('tab-today');W.innerHTML='';
 $('hello').textContent=P&&P.name?'Hi '+P.name:'';
 var nav=el('div','dnav');var pb=el('button','ic sm','');pb.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';pb.onclick=function(){shiftDay(-1)};var nb=el('button','ic sm','');nb.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';nb.onclick=function(){shiftDay(1)};nb.disabled=viewDate>=Data.key();nb.style.opacity=nb.disabled?.35:1;
 nav.appendChild(pb);nav.appendChild(el('b',null,dlabel(viewDate)));
 var nr=el('div','row');nr.style.gap='8px';nr.style.alignItems='center';nr.appendChild(nb);
 if(D.items.length){var db=el('button','ic sm itv','');db.innerHTML=SVV.trash;db.setAttribute('aria-label','Remove the whole day');db.title='Remove the whole day';db.onclick=function(){confirmClearDay()};nr.appendChild(db)}
 nav.appendChild(nr);W.appendChild(nav);
 var c=el('div','card');var top=el('div','sumrow');var rg=el('div','rg');rg.innerHTML=ring(tt.k,T.kcal)+'<div class="rgc"><b>'+r(tt.k)+'</b><span>kcal</span></div>';top.appendChild(rg);
 var rt=el('div','sumr');var left=T.kcal-r(tt.k);rt.innerHTML='<div class="big">'+(left>=0?left:-left)+'</div><div class="note">'+(left>=0?'kcal left of '+T.kcal:'kcal over '+T.kcal)+'</div>'+bar('Protein',tt.p,T.p,AC.a1)+bar('Carbs',tt.c,T.c,AC.a2)+bar('Fat',tt.f,T.f,'#ff7a3d');top.appendChild(rt);c.appendChild(top);
 if(!T.set){var b=el('button','btn ghost','Set up your profile for a daily target');b.onclick=function(){goTab('profile')};c.appendChild(b)}
 W.appendChild(c);
 MEALS.forEach(function(m){var its=D.items.filter(function(i){return i.meal===m[0]}),k=0;its.forEach(function(i){k+=i.kcal});
  var op=openMeals[m[0]]===undefined?its.length>0:!!openMeals[m[0]];
  var cd=el('div','card tight');var h=el('div','mh');h.appendChild(el('b',null,m[1]));h.appendChild(el('span','note',its.length>1?r(k)+' kcal':''));   /* a one-item meal already shows its number on the line itself */
  var tg=el('button','ic sm mtg','');tg.innerHTML=op?'<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';tg.setAttribute('aria-label',(op?'Hide ':'Show ')+m[1]);
  tg.onclick=function(){openMeals[m[0]]=!op;saveMeals();renderToday()};h.appendChild(tg);
  var ad=el('button','ic sm','');ad.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';ad.setAttribute('aria-label','Add to '+m[1]);ad.onclick=function(){curMeal=m[0];goTab('add')};h.appendChild(ad);cd.appendChild(h);
  if(op)its.forEach(function(i){var d=el('div','it row2');var l=el('span',null,i.name);var _am=(i.n&&i.uk&&window.KU)?(KU.phrase(i.n,i.uk)+' \u00b7 '+KU.gtxt(i.g,i.u==='ml')):(i.g+' '+(i.u||'g'));l.appendChild(el('small',null,_am+(i.vsecs?' \u00b7 voice '+i.vsecs+'s':'')));d.appendChild(l);
   var rt2=el('div','row');rt2.style.gap='8px';rt2.style.alignItems='center';rt2.appendChild(el('span','k',i.kcal+' kcal'));
   if(i.vsecs&&window.VoiceStore){var pb=el('button','ic sm itv','');pb.innerHTML=SVV.play;pb.setAttribute('aria-label','Play the voice note');pb.title='Play the voice note';
    pb.onclick=function(ev){ev.stopPropagation();playItemVoice(i.id,pb)};rt2.appendChild(pb)}
   var xb=el('button','ic sm itv','');xb.innerHTML=SVV.trash;xb.setAttribute('aria-label','Delete the entry');xb.title='Delete the entry';
   xb.onclick=function(ev){ev.stopPropagation();deleteEntry(i)};rt2.appendChild(xb);
   d.appendChild(rt2);d.onclick=function(){openEdit(i.id)};cd.appendChild(d)});W.appendChild(cd)});
 var wc=el('div','card');var wh=el('div','mh');wh.appendChild(el('b',null,'Water'));wh.appendChild(el('span','note',(D.water||0)+' of 8 glasses'));wc.appendChild(wh);
 var wr=el('div','row');wr.style.justifyContent='space-between';var wm=el('button','ic sm','');wm.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>';wm.onclick=function(){Data.mutate(function(S,day){var d=day(viewDate);d.water=Math.max(0,(d.water||0)-1)});renderToday()};
 var dr=el('div','glasses');var wn=D.water||0;for(var n=0;n<Math.max(8,wn);n++){(function(n){var s=el('button','gl'+(n<wn?' on':''));s.setAttribute('aria-label','Glass '+(n+1));s.innerHTML='<svg viewBox="0 0 24 32"><path class="wf" d="M5.2 12h13.6l-1.5 15.2a2 2 0 0 1-2 1.8H8.7a2 2 0 0 1-2-1.8z"/><path class="wo" d="M3.5 4h17l-2.1 22.8a3 3 0 0 1-3 2.7H8.6a3 3 0 0 1-3-2.7z"/></svg>';s.onclick=function(){var v=(n+1===wn)?n:n+1;Data.mutate(function(S,day){day(viewDate).water=v});renderToday()};dr.appendChild(s)})(n)}
 var wp=el('button','ic sm','');wp.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';wp.onclick=function(){Data.mutate(function(S,day){var d=day(viewDate);d.water=(d.water||0)+1});renderToday()};var hb=el('div','row');hb.style.gap='8px';hb.appendChild(wm);hb.appendChild(wp);wh.appendChild(hb);wc.appendChild(dr);W.appendChild(wc)}
/* delete one entry from the day, with an undo bar */
var undoH=null;
function undoBar(title,note,fn){var b=$('undobar');b.hidden=false;b.innerHTML='';
 var t=el('div','at');t.appendChild(el('b',null,title));if(note)t.appendChild(el('span','note',note));b.appendChild(t);
 var row=el('div','row');var u=el('button','btn','Undo');u.onclick=function(){b.hidden=true;clearTimeout(undoH);fn()};row.appendChild(u);b.appendChild(row);
 clearTimeout(undoH);undoH=setTimeout(function(){b.hidden=true},6000)}
function deleteEntry(it){var D=Data.getDay(viewDate),idx=-1;D.items.forEach(function(x,n){if(x.id===it.id)idx=n});if(idx<0)return;
 Data.mutate(function(S,day){var d=day(viewDate);d.items=d.items.filter(function(x){return x.id!==it.id})});renderToday();
 undoBar('Deleted',it.name+' \u00b7 '+it.kcal+' kcal',function(){
  Data.mutate(function(S,day){var d=day(viewDate);if(d.items.filter(function(x){return x.id===it.id}).length)return;d.items.splice(Math.min(idx,d.items.length),0,it)});
  renderToday();toast('Restored')})}
/* the whole day at once, behind a confirm that names the day and counts the entries */
function confirmClearDay(){var D=Data.getDay(viewDate),n=D.items.length;if(!n)return;var S=$('sheet');S.innerHTML='';
 S.appendChild(el('h2',null,'Remove the whole day?'));
 var dl2=el('div','row');dl2.style.alignItems='baseline';dl2.style.gap='8px';var d=el('b',null,dlabel(viewDate));d.style.fontSize='17px';dl2.appendChild(d);dl2.appendChild(el('span','note',n+' items'));S.appendChild(dl2);
 S.appendChild(el('p','note','This removes every food entry from that day. Water and your goal stay.'));
 var acts=el('div','row');
 var ok=el('button','btn danger','Remove all');ok.onclick=function(){
  D.items.forEach(function(i){if(window.VoiceStore)VoiceStore.del(i.id)});
  Data.mutate(function(S2,day){day(viewDate).items=[]});close();renderToday();toast('Removed '+n+' items')};
 var cl=el('button','btn ghost','Cancel');cl.onclick=close;acts.appendChild(ok);acts.appendChild(cl);S.appendChild(acts);$('edit').hidden=false}
window.deleteEntry=deleteEntry;window.confirmClearDay=confirmClearDay;
/* the phone's back button: leave the screen you are on, and only exit when there is nowhere left */
window.__back=function(){try{
 if(!$('edit').hidden){close();return true}
 if($('rscr')&&!$('rscr').hidden){if(window.closeReview)window.closeReview();return true}
 if($('kscr')&&!$('kscr').hidden){$('kscr').hidden=true;return true}
 if($('sscr')&&!$('sscr').hidden){$('sscr').hidden=true;return true}
 if($('upscr')&&!$('upscr').hidden){$('upscr').hidden=true;return true}
 if($('undobar')&&!$('undobar').hidden){$('undobar').hidden=true;return true}
 if($('addedbar')&&!$('addedbar').hidden){$('addedbar').hidden=true;return true}
 if(backStack.length){backGuard=1;goTab(backStack.pop());backGuard=0;return true}
 if(curTab!=='today'){backGuard=1;goTab('today');backGuard=0;return true}
 }catch(e){}return false};
/* voice notes kept with a meal */
var SVV={play:'<svg viewBox="0 0 24 24"><path d="M8.6 5.4v13.2L18.4 12z" fill="currentColor" stroke="none"/></svg>',
 pause:'<svg viewBox="0 0 24 24"><rect x="7.4" y="5.4" width="3.4" height="13.2" rx="1.5" fill="currentColor" stroke="none"/><rect x="13.2" y="5.4" width="3.4" height="13.2" rx="1.5" fill="currentColor" stroke="none"/></svg>',
 trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M9.5 7V4.8h5V7M6.6 7l.9 12.1a2 2 0 0 0 2 1.9h5a2 2 0 0 0 2-1.9L17.4 7"/><path d="M10.2 11v6M13.8 11v6"/></svg>'};
var itvEl=null,itvId=null;
function stopItemVoice(){if(itvEl){try{itvEl.pause()}catch(e){}itvEl=null}itvId=null}
function playItemVoice(id,btn){
 if(itvId===id&&itvEl&&!itvEl.paused){stopItemVoice();btn.innerHTML=SVV.play;btn.setAttribute('aria-label','Play the voice note');return}
 stopItemVoice();
 var b64=window.VoiceStore?VoiceStore.get(id):'';
 if(!b64){if(window.toast)toast('That voice note is not on this phone any more');return}
 try{itvEl=new Audio('data:audio/wav;base64,'+b64)}catch(e){return}
 itvId=id;btn.innerHTML=SVV.pause;btn.setAttribute('aria-label','Pause the voice note');
 itvEl.onended=itvEl.onpause=function(){stopItemVoice();btn.innerHTML=SVV.play;btn.setAttribute('aria-label','Play the voice note')};
 try{var pr=itvEl.play();if(pr&&pr.catch)pr.catch(function(){stopItemVoice();btn.innerHTML=SVV.play;btn.setAttribute('aria-label','Play the voice note')})}catch(e){stopItemVoice();btn.innerHTML=SVV.play}}
function delItemVoice(id){
 stopItemVoice();
 if(window.VoiceStore)VoiceStore.del(id);
 Data.mutate(function(S2,day){var d=day(viewDate);d.items.forEach(function(x){if(x.id===id)delete x.vsecs})});
 if(window.toast)toast('Voice note deleted');renderToday()}
/* edit sheet */
function openEdit(id){var D=Data.getDay(viewDate),it=D.items.filter(function(x){return x.id===id})[0];if(!it)return;var S=$('sheet');S.innerHTML='';var base={g:it.g,kcal:it.kcal,p:it.p,c:it.c,f:it.f},g=it.g,meal=it.meal;
 S.appendChild(el('h2',null,it.name));var inf=el('div','note');S.appendChild(inf);
 var row=el('div','row');row.style.alignItems='center';var m=el('button','ic sm','');m.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>';var gi=el('input');gi.type='number';gi.inputMode='numeric';gi.style.cssText='width:100px;text-align:center';var p=el('button','ic sm','');p.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';row.appendChild(m);row.appendChild(gi);row.appendChild(el('span','note',it.u==='ml'?'ml':'grams'));row.appendChild(p);S.appendChild(row);
 function sc(v){return base.g?v*g/base.g:v}
 function ui(){gi.value=g;inf.textContent=r(sc(base.kcal))+' kcal  ·  P '+r(sc(base.p))+'  C '+r(sc(base.c))+'  F '+r(sc(base.f))}
 m.onclick=function(){g=Math.max(5,g-10);ui()};p.onclick=function(){g+=10;ui()};gi.oninput=function(){var v=parseInt(gi.value,10);if(v>0){g=v;inf.textContent=r(sc(base.kcal))+' kcal  ·  P '+r(sc(base.p))+'  C '+r(sc(base.c))+'  F '+r(sc(base.f))}};
 var ch=el('div','chips');function rc(){ch.innerHTML='';MEALS.forEach(function(x){var b=el('button','chip'+(x[0]===meal?' on':''),x[1]);b.onclick=function(){meal=x[0];rc()};ch.appendChild(b)})}rc();S.appendChild(ch);
 var acts=el('div','row');var sv=el('button','btn','Save');sv.onclick=function(){Data.mutate(function(S2,day){var d=day(viewDate);d.items.forEach(function(x){if(x.id===id){x.g=g;x.kcal=r(sc(base.kcal));x.p=r(sc(base.p));x.c=r(sc(base.c));x.f=r(sc(base.f));x.meal=meal}})});close();renderToday()};
 if(it.vsecs){var rv=el('button','btn ghost','Remove the voice note');rv.style.marginBottom='8px';rv.onclick=function(){stopItemVoice();if(window.VoiceStore)VoiceStore.del(id);Data.mutate(function(S2,day){var d=day(viewDate);d.items.forEach(function(x){if(x.id===id)x.vsecs=0})});close();renderToday()};S.appendChild(rv)}
 var dl=el('button','btn ghost','Delete');dl.onclick=function(){stopItemVoice();if(window.VoiceStore)VoiceStore.del(id);Data.mutate(function(S2,day){var d=day(viewDate);d.items=d.items.filter(function(x){return x.id!==id})});close();renderToday()};
 var cl=el('button','btn ghost','Cancel');cl.onclick=close;acts.appendChild(sv);acts.appendChild(dl);acts.appendChild(cl);S.appendChild(acts);ui();$('edit').hidden=false}
function close(){$('edit').hidden=true}$('edit').onclick=function(e){if(e.target===$('edit'))close()};
/* progress */
function renderProgress(){var AC=window.__accColors?window.__accColors():{a1:'#2aa8ff',a2:'#7b5cff',a3:'#ff7a3d'};var W=$('tab-progress');W.innerHTML='';var T=Data.targets(),days=[],today=new Date();
 /* doctor summary */
 var dc=el('div','card');dc.appendChild(el('h2',null,'Doctor summary'));
 dc.appendChild(el('p','note','One page for your doctor in Arabic or English: daily averages, carbs per meal in Egyptian units, your heaviest days and your weight trend. Information only, not medical advice.'));
 var dA=el('p','note','ملخص للدكتور بالعربي أو بالإنجليزي لآخر أسبوع أو أسبوعين، جاهز تبعته على واتساب.');dA.dir='rtl';dA.style.textAlign='right';dc.appendChild(dA);
 var dl0='ar';try{dl0=localStorage.getItem('kl.doclang')==='en'?'en':'ar'}catch(e){}
 var dlg=el('div','seg2');dlg.style.marginBottom='10px';
 [['English','en'],['العربية','ar']].forEach(function(x){var b=el('button',x[1]===dl0?'on':'',x[0]);b.onclick=function(){try{localStorage.setItem('kl.doclang',x[1])}catch(e){};Array.prototype.forEach.call(dlg.children,function(c3){c3.classList.toggle('on',c3===b)})};dlg.appendChild(b)});
 dc.appendChild(dlg);
 var dn=7,sg=el('div','seg2');
 [['Last 7 days',7],['Last 14 days',14]].forEach(function(x){var b=el('button',x[1]===7?'on':'',x[0]);b.onclick=function(){dn=x[1];Array.prototype.forEach.call(sg.children,function(c2){c2.classList.toggle('on',c2===b)})};sg.appendChild(b)});
 dc.appendChild(sg);
 var gb=el('button','btn','Create summary');gb.style.marginTop='10px';gb.onclick=function(){window.makeSummary(dn)};dc.appendChild(gb);
 W.appendChild(dc);
 for(var n=6;n>=0;n--){var d=new Date();d.setDate(today.getDate()-n);var k=Data.key(d);days.push({k:k,l:d.toLocaleDateString(dloc(),{weekday:'short'}).slice(0,2),v:r(Data.totals(k).k)})}
 var mx=Math.max(T.kcal*1.15,Math.max.apply(null,days.map(function(x){return x.v}))),W2=300,H=130,bw=26,svg='<svg viewBox="0 0 '+W2+' '+(H+22)+'" width="100%">';
 var gy=H-T.kcal/mx*H;svg+='<line x1="0" x2="'+W2+'" y1="'+gy+'" y2="'+gy+'" stroke="rgba(255,255,255,.25)" stroke-dasharray="4 4"/>';
 days.forEach(function(x,i){var h=x.v/mx*H,xx=i*(W2/7)+(W2/7-bw)/2;svg+='<rect x="'+xx+'" y="'+(H-h)+'" width="'+bw+'" height="'+Math.max(h,x.v?3:0)+'" rx="6" fill="'+(x.v>T.kcal?'#ff7a3d':AC.a2)+'"/><text x="'+(xx+bw/2)+'" y="'+(H+15)+'" fill="#8d94a8" font-size="11" text-anchor="middle">'+x.l+'</text>'+(x.v?'<text x="'+(xx+bw/2)+'" y="'+(H-h-4)+'" fill="#f4f6fb" font-size="9" text-anchor="middle">'+x.v+'</text>':'')});svg+='</svg>';
 var logged=days.filter(function(x){return x.v>0}),avg=logged.length?r(logged.reduce(function(a,x){return a+x.v},0)/logged.length):0;
 var c=el('div','card');c.appendChild(el('h2',null,'Last 7 days'));var cv=el('div');cv.innerHTML=svg;c.appendChild(cv);c.appendChild(el('p','note','Daily average '+avg+' kcal. Dashed line is your goal ('+T.kcal+').'));W.appendChild(c);
 var S=Data.get(),ws=S.weights.slice().sort(function(a,b){return a.d<b.d?-1:1}),wc=el('div','card');wc.appendChild(el('h2',null,'Weight'));
 wc.appendChild(el('p','note','Log your weight here to see how it changes over time. It is also what your daily targets are worked out from.'));
 var wa=el('p','note','\u0633\u062c\u0651\u0644 \u0648\u0632\u0646\u0643 \u0647\u0646\u0627 \u0645\u0631\u0629 \u0641\u064a \u0627\u0644\u0623\u0633\u0628\u0648\u0639 \u0639\u0634\u0627\u0646 \u062a\u0634\u0648\u0641 \u0627\u062a\u062c\u0627\u0647 \u0648\u0632\u0646\u0643\u060c \u0648\u0645\u0646\u0647 \u0628\u0646\u062d\u0633\u0628 \u0627\u062d\u062a\u064a\u0627\u062c\u0643 \u0627\u0644\u064a\u0648\u0645\u064a.');wa.dir='rtl';wa.style.textAlign='right';wc.appendChild(wa);
 if(ws.length>1){var lo=Math.min.apply(null,ws.map(function(x){return x.kg}))-1,hi=Math.max.apply(null,ws.map(function(x){return x.kg}))+1,pts=ws.slice(-14).map(function(x,i,a){return (a.length>1?i/(a.length-1)*280:140)+10+','+(100-(x.kg-lo)/(hi-lo)*90)}).join(' ');var lc=el('div');lc.innerHTML='<svg viewBox="0 0 300 110" width="100%"><polyline points="'+pts+'" fill="none" stroke="'+AC.a1+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>';wc.appendChild(lc)}
 var cur=ws.length?ws[ws.length-1]:null;wc.appendChild(el('p','note',cur?'Latest: '+cur.kg+' kg ('+cur.d+')':'No weight logged yet.'));
 var row=el('div','row');var wi=el('input');wi.type='number';wi.step='0.1';wi.inputMode='decimal';wi.placeholder='kg';wi.style.width='110px';var wb=el('button','btn','Add today');wb.onclick=function(){var v=parseFloat(wi.value);if(!(v>20&&v<400))return;Data.mutate(function(S2){S2.weights=S2.weights.filter(function(x){return x.d!==Data.key()});S2.weights.push({d:Data.key(),kg:Math.round(v*10)/10});if(S2.profile)S2.profile.weight=Math.round(v*10)/10});renderProgress()};row.appendChild(wi);row.appendChild(wb);wc.appendChild(row);
 ws.slice(-5).reverse().forEach(function(x){var it=el('div','it');it.appendChild(el('span',null,x.d));var rb=el('button','chip',x.kg+' kg  ✕');rb.onclick=function(){Data.mutate(function(S2){S2.weights=S2.weights.filter(function(z){return z.d!==x.d})});renderProgress()};it.appendChild(rb);wc.appendChild(it)});W.appendChild(wc)}
/* settings: everything about the app itself */
function renderSettings(){var C=$('setcard');if(!C)return;C.innerHTML='';
 var c2=el('div','card pc');   /* the section header above already says Appearance; no second title here */
 var apseg=el('div','seg3');
 [['dark','Dark'],['light','Light'],['system','Phone']].forEach(function(x){var b=el('button','gopt'+(window.__theme&&window.__theme()===x[0]?' on':''));b.appendChild(el('b',null,x[1]));b.onclick=function(){if(window.__setTheme)window.__setTheme(x[0]);renderSettings()};apseg.appendChild(b)});
 c2.appendChild(apseg);
 c2.appendChild(el('div','sect','Accent colour'));
 var ar=el('div','accrow');
 (window.ACCENTS||[]).forEach(function(a){
  var b=el('button','accdot'+(window.__accent&&window.__accent()===a.id?' on':''));
  b.style.background='linear-gradient(135deg,'+a.a1+','+a.a2+')';
  b.setAttribute('aria-label',a.name);b.title=a.name;
  b.onclick=function(){if(window.__setAccent)window.__setAccent(a.id);renderSettings()};
  ar.appendChild(b)});
 c2.appendChild(ar);
 var cur=window.__accColors?window.__accColors():{a1:'#2aa8ff',a2:'#7b5cff',a3:'#ff7a3d'};
 c2.appendChild(el('div','sect','Your own colours'));
 [['a1','Accent','Buttons, the active tab and the charts'],['a2','Second colour','The other end of every gradient'],['a3','Highlight','Over-target numbers and warnings']].forEach(function(x){
  var row=el('div','colrow');
  var lab=el('div','cname');lab.appendChild(el('b',null,x[1]));lab.appendChild(el('div','note',x[2]));
  var hx=el('span','chex',String(cur[x[0]]||'').toUpperCase());
  var sw=el('button','cpswatch');sw.setAttribute('aria-label','Change '+x[1]);sw.style.background=cur[x[0]];
  sw.onclick=function(){if(window.__openPicker)window.__openPicker(x[0])};
  row.appendChild(lab);row.appendChild(hx);row.appendChild(sw);c2.appendChild(row)});
 var mrow=el('div','row');var mb=el('button','btn ghost','Match the second colour');mb.onclick=function(){if(window.__matchAccent)window.__matchAccent()};mrow.appendChild(mb);c2.appendChild(mrow);
 if(window.__tooPale&&window.__tooPale(cur.a1)){var pf2=el('p','note','That accent is very pale, so it is hard to read on the light theme.');pf2.id='palewarn';c2.appendChild(pf2)}
 C.appendChild(c2);
 if(window.renderDiag)renderDiag()}
window.renderSettings=renderSettings;

/* profile */
var ACT=[['Mostly sitting','Desk job, little exercise',1.2],['Light activity','Walks or training 1 to 3 days a week',1.375],['Active','Training 3 to 5 days a week',1.55],['Very active','Hard training most days or a physical job',1.725]],GOAL=[['lose','Lose weight','About 15% less'],['maintain','Maintain','Stay where you are'],['gain','Gain weight','About 10% more']];
function renderProfile(){var C=$('pcard');C.innerHTML='';var P=Object.assign({sex:'m',activity:1.375,goal:'maintain'},Data.get().profile||{});
 function card(t,sub){var c=el('div','card pc');var h=el('div','ph');h.appendChild(el('h2',null,t));if(sub)h.appendChild(el('p','note',sub));c.appendChild(h);C.appendChild(c);return c}
 /* hero */
 var hero=el('div','card pc phero');var av=el('div','avatar big');if(P.photo){var im=el('img');im.src=P.photo;av.appendChild(im)}else av.textContent=(P.name||'K').slice(0,1).toUpperCase();
 var ht=el('div','ht');var hn=el('div','hn',P.name||'Your profile');ht.appendChild(hn);ht.appendChild(el('div','note','Set your details to get daily targets'));
 var fi=el('input');fi.type='file';fi.accept='image/*';fi.style.cssText='position:absolute;width:1px;height:1px;opacity:0;pointer-events:none';var pb=el('button','chip','Change photo');
 pb.onclick=function(){if(window.AndroidApp&&AndroidApp.pickPhoto)AndroidApp.pickPhoto();else fi.click()};
 fi.onchange=function(){var f=fi.files&&fi.files[0];if(!f)return;var u2=URL.createObjectURL(f),i2=new Image();i2.onload=function(){var s=Math.min(1,320/Math.max(i2.width,i2.height)),cv=document.createElement('canvas');cv.width=Math.round(i2.width*s);cv.height=Math.round(i2.height*s);cv.getContext('2d').drawImage(i2,0,0,cv.width,cv.height);setPhoto(cv.toDataURL('image/jpeg',.82));URL.revokeObjectURL(u2)};i2.onerror=function(){URL.revokeObjectURL(u2);toast('Could not read that photo')};i2.src=u2};
 ht.appendChild(pb);ht.appendChild(fi);hero.appendChild(av);hero.appendChild(ht);C.appendChild(hero);
 /* about */
 var ab=card('About you','Used to work out your daily targets');
 function fld(lbl,key,type,ph,unit){var w=el('div','fld');w.appendChild(el('label','lbl',lbl));var wrap=el('div','iw');var i=el('input');i.type=type;i.value=P[key]==null||P[key]===0?'':P[key];i.placeholder=ph||'';if(type==='number')i.inputMode='decimal';i.oninput=function(){P[key]=type==='number'?(parseFloat(i.value)||0):i.value;if(key==='name')hn.textContent=P.name||'Your profile';refT()};wrap.appendChild(i);if(unit)wrap.appendChild(el('span','un',unit));w.appendChild(wrap);return w}
 ab.appendChild(fld('Name','name','text','Your name'));
 var sx=el('div','fld');sx.appendChild(el('label','lbl','Sex'));var sg=el('div','seg2');[['m','Male'],['f','Female']].forEach(function(x){var b=el('button',P.sex===x[0]?'on':'',x[1]);b.onclick=function(){P.sex=x[0];renderProfile2(P)};sg.appendChild(b)});sx.appendChild(sg);ab.appendChild(sx);
 var g3=el('div','grid3');g3.appendChild(fld('Age','age','number','26','yrs'));g3.appendChild(fld('Height','height','number','175','cm'));g3.appendChild(fld('Weight','weight','number','75','kg'));ab.appendChild(g3);
 /* activity */
 var ac=card('Activity level','How active you are in a normal week');var al=el('div','opts');ACT.forEach(function(x){var b=el('button','opt'+(P.activity===x[2]?' on':''));var t=el('span','ot');t.appendChild(el('b',null,x[0]));t.appendChild(el('small',null,x[1]));b.appendChild(t);b.appendChild(el('i','dot'));b.onclick=function(){P.activity=x[2];renderProfile2(P)};al.appendChild(b)});ac.appendChild(al);
 /* goal */
 var go=card('Goal','What you are working towards');var gs=el('div','seg3');GOAL.forEach(function(x){var b=el('button','gopt'+(P.goal===x[0]?' on':''));b.appendChild(el('b',null,x[1]));b.appendChild(el('small',null,x[2]));b.onclick=function(){P.goal=x[0];renderProfile2(P)};gs.appendChild(b)});go.appendChild(gs);
 /* targets */
 var tc=el('div','card pc tcard');var th=el('div','ph');th.appendChild(el('h2',null,'Your daily targets'));tc.appendChild(th);var big=el('div','tbig');var bn=el('b',null,'');big.appendChild(bn);big.appendChild(el('span',null,' kcal a day'));tc.appendChild(big);var tt=el('div','tiles');tc.appendChild(tt);var tn=el('p','note','');tc.appendChild(tn);C.appendChild(tc);
 function refT(){var AC=window.__accColors?window.__accColors():{a1:'#2aa8ff',a2:'#7b5cff',a3:'#ff7a3d'};var t=Data.targets(P);bn.textContent=String(t.kcal).replace(/\B(?=(\d{3})+(?!\d))/g,',');tt.innerHTML='';[['Protein',t.p,AC.a1],['Carbs',t.c,AC.a2],['Fat',t.f,'#ff7a3d']].forEach(function(z){var d=el('div','tile');d.style.borderTopColor=z[2];d.appendChild(el('b',null,z[1]+' g'));d.appendChild(el('span',null,z[0]));tt.appendChild(d)});tn.textContent=t.set?'Estimate from the Mifflin-St Jeor formula for your goal. Not medical advice.':'Add age, height and weight to get your own targets. These are default values.'}
 refT();
 var kc=card('Our kitchen','The dishes your home cooks its own way');
 var kk=Data.get().kitchen||[];
 kc.appendChild(el('p','note',kk.length?(kk.length+(kk.length===1?' dish':' dishes')+' saved. When Kcal Lens recognises one in a photo or voice note it uses your version.'):'Tell it how your home cooks a dish, and every photo or voice note after that uses your version instead of the generic one.'));
 var kA=el('p','note','قول بيتكم بيعمل الأكل إزاي، والتطبيق هيستخدم القيم بتاعتكم في أي تحليل بعد كده.');kA.dir='rtl';kA.style.textAlign='right';kc.appendChild(kA);
 var kb=el('button','btn ghost','Open our kitchen');kb.onclick=function(){if(window.openKitchen)window.openKitchen()};kc.appendChild(kb);
 var sv=el('button','btn save','Save profile');sv.onclick=function(){Data.mutate(function(S){S.profile=P;if(P.weight){S.weights=S.weights.filter(function(x){return x.d!==Data.key()});S.weights.push({d:Data.key(),kg:P.weight})}});toast('Profile saved');$('hello').textContent=P.name?'Hi '+P.name:''};C.appendChild(sv)}
function setPhoto(dataUrl){Data.mutate(function(S){S.profile=Object.assign({},S.profile||{},{photo:dataUrl})});renderProfile();toast('Photo updated')}
window.onProfilePhoto=function(b64){setPhoto('data:image/jpeg;base64,'+b64)};
window.onProfilePhotoErr=function(t){if(t)toast(t)};
function renderProfile2(P){var keep=Data.get().profile;Data.get().profile=P;renderProfile();Data.get().profile=keep}
/* backup */
function share(title,text,msg){if(window.AndroidApp&&AndroidApp.shareText){AndroidApp.shareText(title,text);return}try{navigator.clipboard.writeText(text);$('bkmsg').textContent=msg+' copied.'}catch(e){$('bkmsg').textContent='Sharing is not available here.'}}
$('exj').onclick=function(){share('Kcal Lens backup',Data.exportJSON(),'Backup')};$('exc').onclick=function(){share('Kcal Lens log (CSV)',Data.csv(),'Log')};
var arm=0;$('imb').onclick=function(){var t=$('imp').value.trim();if(!t){$('bkmsg').textContent='Paste a backup first.';return}if(!arm){arm=1;$('imb').textContent='Tap again to replace current data';setTimeout(function(){arm=0;$('imb').textContent='Restore backup'},4000);return}arm=0;$('imb').textContent='Restore backup';var e=Data.importJSON(t);$('bkmsg').className='note'+(e?' err':'');$('bkmsg').textContent=e||'Backup restored.';if(!e){$('imp').value='';renderToday()}};
Data.subscribe(function(){});
renderToday();renderAddCtx();renderProfile();renderSettings();
})();
