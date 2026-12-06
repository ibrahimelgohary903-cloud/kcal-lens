/* Data layer. All screens read and write through window.Data only.
   To add Supabase sync later, replace Adapter (load/save) in this file; no UI code changes.
   State shape: {v:1, profile, days:{'YYYY-MM-DD':{items:[{id,meal,name,g,kcal,p,c,f,t}],water:n}}, weights:[{d,kg}], favs:[food], recents:[food], updated} */
(function(){
var KEY='mm.state.v1',L=window.localStorage;
function blank(){return{v:1,profile:null,days:{},weights:[],favs:[],recents:[],kitchen:[],updated:0}}
function dk(d){d=d||new Date();var m=d.getMonth()+1,x=d.getDate();return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(x<10?'0':'')+x}
var Adapter={name:'local',
 load:function(){try{var s=JSON.parse(L.getItem(KEY));if(s&&s.v===1){if(!Array.isArray(s.kitchen))s.kitchen=[];return s}}catch(e){}return null},
 save:function(s){prune(s);try{L.setItem(KEY,JSON.stringify(s))}catch(e){}}};
var S=Adapter.load();
if(!S){S=blank();try{var old=JSON.parse(L.getItem('meal.v2')||'[]');if(old.length){S.days[dk()]={items:old.map(function(i,n){return{id:'m'+n,meal:'snack',name:i.name,g:i.g,kcal:i.kcal,p:i.p,c:i.c,f:i.f,t:Date.now()}}),water:0}}}catch(e){}Adapter.save(S)}
var subs=[];
/* meal thumbnails are only kept for the last 15 days, to keep the saved state small */
function prune(s){try{var cut=dk(new Date(Date.now()-15*864e5));Object.keys(s.days||{}).forEach(function(k){if(k<cut)(s.days[k].items||[]).forEach(function(i){if(i.th)delete i.th})})}catch(e){}}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function day(k){if(!S.days[k])S.days[k]={items:[],water:0};return S.days[k]}
function valid(o){return o&&o.v===1&&typeof o.days==='object'&&Array.isArray(o.weights)&&Array.isArray(o.favs)&&Array.isArray(o.recents)}
window.Data={
 key:dk,uid:uid,
 get:function(){return S},
 getDay:function(k){return S.days[k]||{items:[],water:0}},
 mutate:function(fn){fn(S,day);S.updated=Date.now();Adapter.save(S);subs.forEach(function(f){f(S)})},
 subscribe:function(f){subs.push(f)},
 totals:function(k){var d=S.days[k];var t={k:0,p:0,c:0,f:0};if(d)d.items.forEach(function(i){t.k+=i.kcal;t.p+=i.p;t.c+=i.c;t.f+=i.f});return t},
 targets:function(pp){var p=pp||S.profile;if(!p||!p.weight||!p.height||!p.age)return{kcal:2000,p:120,c:250,f:65,set:false};
  var bmr=10*p.weight+6.25*p.height-5*p.age+(p.sex==='f'?-161:5),tdee=bmr*(p.activity||1.375),g=p.goal||'maintain';
  var kcal=Math.max(1200,Math.round((g==='lose'?tdee*.85:g==='gain'?tdee*1.1:tdee)/10)*10);
  var pr=Math.round(p.weight*(g==='lose'?2:g==='gain'?1.8:1.6)),fa=Math.round(kcal*.27/9),ca=Math.max(0,Math.round((kcal-pr*4-fa*9)/4));
  return{kcal:kcal,p:pr,c:ca,f:fa,set:true,bmr:Math.round(bmr),tdee:Math.round(tdee)}},
 setState:function(o){if(o&&o.v===1&&!Array.isArray(o.kitchen))o.kitchen=[];S=valid(o)?o:blank();Adapter.save(S);subs.forEach(function(f){f(S)})},
 reset:function(){S=blank();Adapter.save(S);subs.forEach(function(f){f(S)})},
 exportJSON:function(){return JSON.stringify(S)},
 importJSON:function(t){var o;try{o=JSON.parse(t)}catch(e){return 'That is not a valid backup.'}if(!valid(o))return 'That backup file is not from Kcal Lens.';S=o;Adapter.save(S);subs.forEach(function(f){f(S)});return ''},
 csv:function(){var r=['date,meal,food,amount,unit,kcal,protein,carbs,fat'];Object.keys(S.days).sort().forEach(function(k){S.days[k].items.forEach(function(i){r.push([k,i.meal,'"'+String(i.name).replace(/"/g,'""')+'"',i.g,i.u||'g',i.kcal,i.p,i.c,i.f].join(','))})});return r.join('\n')}
};
})();
