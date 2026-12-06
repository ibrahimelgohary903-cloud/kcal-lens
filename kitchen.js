/* Our kitchen: the dishes a household cooks its own way, learned from a voice note or typed text. */
(function(){
var $=function(i){return document.getElementById(i)},r=Math.round;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var host=$('kscr');
var MODELS=['gemini-3.5-flash-lite','gemini-3.8-flash'];
var ASK='The user is Egyptian and speaks Egyptian colloquial Arabic. He is telling you how his household cooks one particular dish (for example "we put two spoons of ghee in the rice per cup" or "we make mahshi with oil, not ghee"). The audio note and/or the typed text below is what he said. Work out which dish he means and how his home makes it different from the usual version: more or less ghee or oil, a different ingredient, a different cooking method. Return: ar = the dish name in Egyptian Arabic as people actually say it, in Arabic script, short (for example "محشي بالزيت"); en = a short English name; base = the common base dish in English (for example "stuffed vegetables"); kcal = your best estimate of kcal per 100 g of the household version; p, c, f = protein, carbohydrate and fat in grams per 100 g of that household version; note = one short English sentence saying what he said makes it different. Be realistic about fat: a dish cooked with ghee or extra oil carries more fat than the plain version. If the note does not name a dish clearly, pick the closest dish he mentions. Return JSON only.';
var SCHEMA={type:'OBJECT',properties:{ar:{type:'STRING'},en:{type:'STRING'},base:{type:'STRING'},kcal:{type:'NUMBER'},p:{type:'NUMBER'},c:{type:'NUMBER'},f:{type:'NUMBER'},note:{type:'STRING'}},required:['ar','en','base','kcal','p','c','f','note']};
var st={audio:null,secs:0,text:'',busy:false,draft:null,err:'',rec:false};

function key(){return window.__gkey?window.__gkey():''}
function K(){return window.Data.get().kitchen||[]}
function norm(s){return String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/^ال/,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim()}
window.__kitchenMatch=function(name){var n=norm(name);if(!n)return null;var k=K();
 for(var i=0;i<k.length;i++){var d=k[i],a=norm(d.ar),e=norm(d.en);
  if(n===a||n===e)return d;
  if(a.length>2&&(n.indexOf(a)>=0||a.indexOf(n)>=0))return d;
  if(e.length>3&&(n.indexOf(e)>=0||e.indexOf(n)>=0))return d}
 return null};
window.__kitchenBlock=function(){var k=K();if(!k.length)return '';
 return ' HOUSEHOLD DISHES. This is how the user\'s own home cooks these dishes, and it overrides your generic estimate. When a food in the photo or in the note matches one of them, use its kcal and macros per 100 g instead of your own numbers, and put that dish\'s Arabic name in the household field exactly as written here. When nothing matches, household is an empty string.\n'+k.map(function(d){
  return '- '+d.ar+' ('+(d.en||'')+', based on '+(d.base||'')+'): '+r(d.kcal)+' kcal per 100 g, protein '+r(d.p)+' g, carbs '+r(d.c)+' g, fat '+r(d.f)+' g per 100 g.'+(d.note?' What the household does: '+d.note:'')}).join('\n')};

function open(){host.hidden=false;st.err='';render();window.scrollTo(0,0)}
function close(){window.__kRec=null;st.rec=false;host.hidden=true;if(window.renderProfile)window.renderProfile()}
window.openKitchen=open;

function render(){host.innerHTML='';
 var head=el('div','khead');var bk=el('button','ic','');bk.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';bk.setAttribute('aria-label','Back');bk.onclick=close;
 var ht=el('div','kht');ht.appendChild(el('h1',null,'Our kitchen'));ht.appendChild(el('div','note','مطبخنا'));
 head.appendChild(bk);head.appendChild(ht);host.appendChild(head);

 var add=el('div','card');
 add.appendChild(el('p','note','Tell Kcal Lens how your home cooks a dish, in your own words. It saves your version with its own calories, and every photo or voice note after that uses your version instead of the generic one.'));
 var row=el('div','row');row.style.alignItems='center';row.style.gap='10px';
 var mic=el('button','ic'+(st.rec?' live':st.audio?' has':''));mic.innerHTML=st.rec?'<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>':'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>';
 mic.setAttribute('aria-label','Voice note');mic.onclick=toggleRec;
 row.appendChild(mic);
 var stat=el('span','note',st.rec?'Recording... tap to stop':(st.audio?'Voice note recorded, '+st.secs+'s':'Say it out loud, or type it below'));
 stat.style.flex='1';stat.style.margin='0';
 row.appendChild(stat);
 if(st.audio){var x=el('button','ic','');x.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';x.setAttribute('aria-label','Remove voice note');x.onclick=function(){st.audio=null;st.secs=0;render()};row.appendChild(x)}
 add.appendChild(row);
 var ta=el('input');ta.type='text';ta.dir='auto';ta.placeholder='Example: الرز عندنا بنحط فيه معلقتين سمنة للكوباية';ta.value=st.text;ta.autocomplete='off';
 ta.oninput=function(){st.text=ta.value};
 add.appendChild(ta);
 var go=el('button','btn',st.busy?'Working it out...':'Save this dish');
 go.disabled=st.busy;go.style.marginTop='10px';
 go.onclick=function(){st.text=ta.value;analyze()};
 add.appendChild(go);
 if(st.err){var e2=el('p','note err',st.err);add.appendChild(e2)}
 host.appendChild(add);

 if(st.draft)host.appendChild(draftCard());

 var list=el('div','card');
 list.appendChild(el('h2',null,'Saved dishes ('+K().length+')'));
 if(!K().length)list.appendChild(el('p','note','Nothing saved yet. When you add a dish, it shows up here and you can edit or delete it any time.'));
 K().slice().sort(function(a,b){return (b.created||0)-(a.created||0)}).forEach(function(d){list.appendChild(dishRow(d))});
 host.appendChild(list);
 var foot=el('p','note','Your saved dishes sync with your account, like the rest of your log.');
 foot.style.padding='0 6px 24px';host.appendChild(foot)}

function dishRow(d){var row=el('div','krow');
 var t=el('div','kt');t.appendChild(el('b',null,d.ar));
 t.appendChild(el('div','note',(d.en||'')+(d.base?' · based on '+d.base:'')));
 t.appendChild(el('div','note',r(d.kcal)+' kcal per 100 g · P '+r(d.p)+' · C '+r(d.c)+' · F '+r(d.f)));
 if(d.note)t.appendChild(el('div','note knt',d.note));
 row.appendChild(t);
 var acts=el('div','kacts');
 var ed=el('button','chip','Edit');ed.onclick=function(){edit(d)};acts.appendChild(ed);
 var del=el('button','chip','Delete');del.onclick=function(){if(del.dataset.arm){window.Data.mutate(function(S){S.kitchen=S.kitchen.filter(function(x){return x.id!==d.id})});render();if(window.toast)toast('Deleted')}else{del.dataset.arm='1';del.textContent='Tap again';setTimeout(function(){if(del.dataset.arm){del.dataset.arm='';del.textContent='Delete'}},4000)}};acts.appendChild(del);
 row.appendChild(acts);return row}

function draftCard(){var d=st.draft,c=el('div','card kdraft');
 c.appendChild(el('h2',null,'Check this'));
 c.appendChild(el('p','note','Say if something is off, then save. Everything is per 100 g.'));
 function fld(lbl,k,val,unit){var w=el('div','fld');w.appendChild(el('label','lbl',lbl));var wrap=el('div','iw');var i=el('input');i.type=k==='ar'||k==='en'||k==='note'?'text':'number';i.inputMode=k==='ar'||k==='en'||k==='note'?'text':'decimal';i.value=val==null?'':val;i.dir=k==='ar'?'rtl':'auto';i.oninput=function(){d[k]=i.type==='number'?(parseFloat(i.value)||0):i.value};wrap.appendChild(i);if(unit)wrap.appendChild(el('span','un',unit));w.appendChild(wrap);return w}
 c.appendChild(fld('Arabic name','ar',d.ar));
 c.appendChild(fld('English name','en',d.en));
 var g=el('div','grid3');g.appendChild(fld('Calories','kcal',d.kcal,'kcal'));g.appendChild(fld('Protein','p',d.p,'g'));c.appendChild(g);
 var g2=el('div','grid3');g2.appendChild(fld('Carbs','c',d.c,'g'));g2.appendChild(fld('Fat','f',d.f,'g'));c.appendChild(g2);
 c.appendChild(fld('What your home does','note',d.note));
 var row=el('div','row');
 var sv=el('button','btn',d._id?'Save changes':'Save to our kitchen');sv.onclick=function(){
  if(!d.ar){st.err='Add the Arabic name first.';render();return}
  var item={id:d._id||window.Data.uid(),ar:d.ar,en:d.en||'',base:d.base||'',kcal:r(d.kcal),p:r(d.p),c:r(d.c),f:r(d.f),note:d.note||'',created:d._created||Date.now()};
  window.Data.mutate(function(S){S.kitchen=S.kitchen||[];if(d._id){S.kitchen=S.kitchen.map(function(x){return x.id===d._id?item:x})}else{S.kitchen.push(item)}});
  st.draft=null;st.audio=null;st.text='';st.secs=0;st.err='';render();if(window.toast)toast('Saved to our kitchen')};
 var cn=el('button','btn ghost','Cancel');cn.onclick=function(){st.draft=null;render()};
 row.appendChild(sv);row.appendChild(cn);c.appendChild(row);return c}

function edit(d){st.draft={ar:d.ar,en:d.en,base:d.base,kcal:d.kcal,p:d.p,c:d.c,f:d.f,note:d.note,_id:d.id};st.err='';render()}

/* recording */
function toggleRec(){if(st.rec){if(window.AndroidApp&&AndroidApp.stopRec)AndroidApp.stopRec();st.rec=false;render();return}
 window.__kRec={start:function(){st.rec=true;st.err='';render()},
  on:function(b,s){st.rec=false;st.audio=b;st.secs=s;window.__kRec=null;render()},
  err:function(t){st.rec=false;window.__kRec=null;st.err=t==='Too short'?'That was too short. Hold on a moment longer.':(t||'');render()},
  denied:function(p){st.rec=false;window.__kRec=null;st.err=p?'Microphone is blocked for Kcal Lens. Allow it in phone settings.':'Microphone permission is needed.';render()}};
 if(window.AndroidApp&&AndroidApp.startRec){AndroidApp.startRec();return}
 st.err='Recording is only available in the app.';render()}

/* ask Gemini */
function analyze(){var k=key();if(!k){st.err='Add your Gemini key in Settings first.';render();return}
 if(!st.audio&&!st.text.trim()){st.err='Record a voice note or type what your home does.';render();return}
 st.busy=true;st.err='';st.draft=null;render();
 var parts=[{text:ASK}];
 if(st.text.trim())parts.push({text:'He also typed: '+st.text.trim().slice(0,400)});
 if(st.audio)parts.push({inline_data:{mime_type:'audio/wav',data:st.audio}});
 function tryM(i){return fetch('https://generativelanguage.googleapis.com/v1beta/models/'+MODELS[i]+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify({contents:[{parts:parts}],generationConfig:{responseMimeType:'application/json',responseSchema:SCHEMA}})})
  .then(function(x){return x.text().then(function(t){return{status:x.status,ok:x.ok,text:t}})})
  .then(function(x){if(x.status===404&&i+1<MODELS.length)return tryM(i+1);if(!x.ok)throw new Error(errText(x.status,x.text));return x})}
 tryM(0).then(function(x){var o;try{var j=JSON.parse(x.text);o=JSON.parse(j.candidates[0].content.parts.map(function(p){return p.text||''}).join('').replace(/^```json|```$/g,'').trim())}catch(e){throw new Error('Could not read the reply. Try again.')}
  st.draft={ar:o.ar||'',en:o.en||'',base:o.base||'',kcal:o.kcal||0,p:o.p||0,c:o.c||0,f:o.f||0,note:o.note||''};st.busy=false;st.err='';render()})
 .catch(function(e){st.busy=false;st.err=e.message||'Something went wrong. Try again.';render()})}
function errText(code,body){var d='';try{d=JSON.parse(body).error.message||''}catch(e){}
 if(code===429)return 'Free limit reached. Wait a minute and try again.';
 if(code===401||code===403)return 'The Gemini key was not accepted. Check it in Settings.';
 if(code===404)return 'The model was not found. Try again later.';
 return 'HTTP '+code+(d?': '+d.slice(0,160):'')}
})();
