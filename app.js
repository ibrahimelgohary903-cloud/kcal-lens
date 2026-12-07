(function(){
var D=window.DATA,$=function(i){return document.getElementById(i)},r=Math.round;
var ls={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var ownKey=ls.get('gemini.key','')||'',builtinKey=(window.MM_CONFIG&&window.MM_CONFIG.geminiKey)||'',key=ownKey||builtinKey,cat='meals',sel='koshary',grams=350,img=null,res=null,openAll=false;

/* One call shape for every AI request: the proxy when it answers, the built-in key otherwise. */
var _gp=((window.MM_CONFIG||{}).geminiProxy||''),_prefused=false;
function gdirect(m){return 'https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent'}
function gpost(u,h,b){return fetch(u,{method:'POST',headers:h,body:b}).then(function(x){return x.text().then(function(t){return{status:x.status,ok:x.ok,text:function(){return Promise.resolve(t)}}})})}
function gfetch(m,b){var C=window.MM_CONFIG||{};
 function refused(){_prefused=true;return{status:403,ok:false,text:function(){return Promise.resolve('{"error":{"message":"reading service unavailable"}}')}}}
 if(!_gp)return refused();
 var pu=_gp+(_gp.indexOf('?')<0?'?model=':'&model=')+encodeURIComponent(m);
 return gpost(pu,{'Content-Type':'application/json','apikey':C.anonKey||'','Authorization':'Bearer '+(C.anonKey||'')},b).then(function(x){return x.ok?x:refused()},function(){return refused()})}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function tot(a){return a.reduce(function(t,i){return{k:t.k+i.kcal,p:t.p+i.p,c:t.c+i.c,f:t.f+i.f}},{k:0,p:0,c:0,f:0})}
var cur={name:'Koshary',kcal:150,p:5,c:26,f:3,unit:350,unitName:'box',uk:'',ug:0};
var umode=0,un=1;   /* 0 = count the food's own unit, 1 = grams */
function food(){return cur}
function nz(s){return String(s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')}
var EST=ls.get('est.v1',[]),IDX=null,qs='';
var LQ_U=/^(glass|can|bottle|ml|milliliter)|fl oz/i,LQ_N=/juice|beverage|smoothie|\bsoup|broth|\bdrink|\btea\b|coffee|latte|cappuccino|nescaf|^milk\b|\bmilk,|\bcola\b|pepsi|7up|sobia|erk sous|tamarind|lemonade|laban|^water|beer|wine|sake\b|ayran|sahlab|karkade/i,LQ_X=/sardine|tuna|fish|sherbet|pectin|cookie|watermelon|tamarinds|pack,|juice pack|drained|cheese|pudding|dessert|candy|candies|ice cream|dressing|powder|mix|dry|frozen|puree|sauce|yogurt|cream|rice|bread|cake|pie/i;
function isLiq(n,u){u=String(u||'');return (LQ_U.test(u)&&!LQ_X.test(n))||(LQ_N.test(n)&&!LQ_X.test(n)&&!/^(oz|serving|piece|slice|bar|package|item)/i.test(u)&&!/(oz)\b/i.test(u.replace(/fl oz/i,'')))}
var CATS=[['recent','Saved'],['dishes','Dishes'],['drinks','Drinks'],['snacks','Snacks & sweets'],['dairy','Dairy & eggs'],['bread','Bread & grains'],['produce','Fruit & veg'],['protein','Meat & fish'],['fast','Fast food']],CN={other:'Other foods',fav:'Favorites',recent:'Recent'};CATS.forEach(function(c){CN[c[0]]=c[1]});
var curCat='dishes',picked=false,moreN=25,lastKey='';
var SUBS={
 dishes:[['Soups',/soup|broth|shorba/i],
  ['Breakfast & beans',/ful|foul|ta'?meya|falafel|bean|bessara|balila|shakshuka|omelet|corn flakes|oats|granola|lentil/i],
  ['Chicken & poultry',/chicken|pigeon|duck|turkey|tawook/i],
  ['Meat',/beef|lamb|meat|kofta|kebab|sausage|sogok|liver|brain|kidney|kaware|trotter|basterma|pastirma|mombar|minced|veal|pork|rabbit/i],
  ['Fish & seafood',/fish|tilapia|shrimp|sardine|herring|fesikh|mullet|salmon|sea bass|seafood|tuna|crab|calamari|sushi/i],
  ['Sauces & extras',/sauce|mayonnaise|ketchup|butter|ghee|margarine|samna|dukkah|tahini paste|oil|cheese|mozzarella/i],
  ['Egyptian classics',/koshari|koshary|fatta|fattah|maqluba|kabsa|mandi|biryani|musakhan|tharid|kishk/i],
  ['Rice & pasta',/rice|pasta|macaroni|noodle|lasagna|alfredo|vermicelli|orzo/i],
  ['Vegetables',/vegetable|okra|bamia|spinach|green bean|zucchini|eggplant|moussaka|mahshi|stuffed|cabbage|peas|molokhia|pickle|olive|arugula|cucumber|tomato|potato|hummus|baba|sauteed|corn/i],
  ['Bread & pastry',/bread|roqaq|raqaq|fateer|crepe|toast|pita|fino|baladi|eish/i],
  ['Sweets & desserts',/zalabya|basbousa|ghorayeba|petit four|om ali|muhallebi|kunafa|konafa|qatayef|kahk|baklava|halva|sweet|dessert|balah|luqmat|awwama|molasses|sugar|caramel|cr[eè]me/i],
  ['Fruit',/cantaloupe|pear|apricot|prickly|melon|apple|banana|orange|mango|grape|fig|peach|fruit/i],
  ['Sandwiches & street food',/sandwich|shawarma|burger|pizza|hawawshi|fries/i]],
 drinks:[['Water',/^water$|sparkling water/i],
  ['Tea & coffee',/tea|coffee|nescaf|cappuccino|latte|americano|anise|fenugreek|hot chocolate|sahlab/i],
  ['Juices',/juice|lemonade|smoothie|milkshake|sobia|carob|qamar|tamarind|hibiscus|karkade|erk sous|licorice|coconut water/i],
  ['Milk & yogurt drinks',/milk|rayeb|laban|ayran|yogurt|protein shake/i],
  ['Soft drinks',/cola|soda|7up|sprite|fanta|mirinda|energy|beer/i]],
 snacks:[['Chips & salty snacks',/chip|popcorn|cracker|pretzel|tortilla|doritos/i],
  ['Chocolate & candy',/chocolate|candy|gummy|snickers|kitkat|galaxy|wafer/i],
  ['Biscuits & cake',/biscuit|cookie|cake|donut|waffle|pancake|croissant|muffin|brownie|bar/i],
  ['Nuts & seeds',/nut|peanut|almond|cashew|hazelnut|pistachio|walnut|seed|lib/i],
  ['Oriental sweets',/basbousa|kunafa|konafa|qatayef|kahk|baklava|halva|zalabya|ghorayeba|petit four|om ali|muhallebi|fateer/i],
  ['Ice cream & desserts',/ice cream|pudding|honey|jam|condensed milk|sweet potato/i]],
 dairy:[['Cheese',/cheese|roumy|cheddar|mozzarella|qareesh|baramili/i],
  ['Milk & yogurt',/milk|yogurt/i],
  ['Eggs',/\begg/i]],
 bread:[['Bread & pita',/bread|baladi|fino|pita|toast|bagel|flatbread|focaccia|roll|bun|tortilla|serai/i],
  ['Rice & grains',/rice|freekeh|bulgur|quinoa|barley|couscous|millet/i],
  ['Pasta & noodles',/pasta|macaroni|noodle|chow mein/i],
  ['Cereal & oats',/cereal|oat|corn flake|granola/i]],
 produce:[['Fruit',/banana|apple|orange|mango|grape|watermelon|fig|strawberr|guava|pomegranate|peach|dates|melon|fruit|berry/i],
  ['Vegetables',/cucumber|tomato|lettuce|carrot|potato|onion|pepper|spinach|okra|zucchini|eggplant|broccoli|cauliflower|cabbage|mushroom|avocado|vegetable/i],
  ['Salads & leaves',/salad|arugula|grape leaves|parsley|herb/i]],
 protein:[['Chicken & poultry',/chicken|pigeon|duck|turkey/i],
  ['Beef & lamb',/beef|lamb|kofta|kebab|steak|veal|meat|liver|gizzard/i],
  ['Fish & seafood',/fish|tilapia|mullet|shrimp|salmon|sardine|seafood|calamari/i]],
 fast:[['Burgers & sandwiches',/burger|shawarma|sandwich|wrap|burrito|taco/i],
  ['Pizza',/pizza/i],
  ['Chicken & nuggets',/chicken|nugget/i],
  ['Fries & sides',/fries|side/i]]};
function grpOf(c,lab){var S=SUBS[c]||[];for(var i=0;i<S.length;i++){if(S[i][1].test(String(lab)))return S[i][0]}return 'Other '+c}
var openG={};

var R_SOUP=/soup|broth|shorba/i,R_FAST=/burger|shawarma|pizza|french fries|nugget|crispy|hot dog|taco|burrito|kfc|big mac|fried chicken sandwich|submarine/i,R_SNK=/chip|biscuit|cookie|cracker|chocolate|candy|candies|wafer|cake|kahk|basbousa|kunafa|konafa|baklava|ice cream|peanut|almond|cashew|hazelnut|pistachio|walnut|\bnuts?\b|popcorn|pretzel|donut|doughnut|\bbar\b|halawa|halva|\bjam\b|honey|pudding|muhallebia|umm ali|\blib\b|seeds|gum|syrup|jelly|gummy|brownie|muffin|croissant|pastry|waffle|pancake|sweet|dessert|lokum|zalabia|atayef|feteer meshaltet bil/i,R_DAI=/milk|cheese|yogurt|yoghurt|laban|\begg|^egg|cream|ghee|labneh|ricotta|cottage|feta|domty|rumi|kashkaval|butter\b/i,R_BRD=/bread|\broll\b|toast|baladi|fino|\brice\b|pasta|macaroni|noodle|\boat|cereal|corn flakes|flour|tortilla|bagel|couscous|semolina|bulgur|freekeh|barley|quinoa|aish|eish|pita|bun\b/i,R_PRD=/apple|banana|orange|mango|grape|guava|fruit|berry|berries|melon|peach|pear\b|plum|\bfig|pomegranate|\bdates?\b|lemon|tomato|cucumber|lettuce|carrot|potato|onion|pepper|spinach|molokhia|okra|bamia|cabbage|zucchini|eggplant|broccoli|cauliflower|vegetable|salad|\bbeans?\b|lentil|chickpea|\bpeas\b|garlic|mushroom|olive|avocado/i,R_PRO=/chicken|beef|lamb|meat|fish|tuna|sardine|shrimp|liver|turkey|duck|pigeon|kofta|kebab|steak|sausage|bacon|tilapia|salmon|mullet|calamari|squid|veal|pork|ham\b/i;
var R_DPRD=/fruit|apple|banana|orange|mango|grape|guava|melon|\bdates?\b|\bfig|pomegranate|berry|berries|salad|peach/i,R_DBRD=/^(bread|toast|baladi|fino|aish|eish|pita)|bread$/i,R_DPRO=/^(grilled|boiled|fried|roasted)? ?(chicken|fish|liver|beef|lamb|kofta|kebab)|^(kofta|kebab|liver|tilapia|sardine|shrimp|calamari|mullet)/i;
function catOf(name,l,def){var n=String(name);if(def==='dishes'||def==='drinks'){if(R_SOUP.test(n))return 'dishes';if(l)return 'drinks';if(R_FAST.test(n))return 'fast';if(R_SNK.test(n)&&!/fatta|molokhia|mombar/i.test(n))return 'snacks';if(/milk|cheese|yogurt|laban|\begg|eggs/i.test(n)&&!/fatta|shakshuka|omelet|sandwich/i.test(n)&&n.length<28)return 'dairy';if(R_DBRD.test(n))return 'bread';if(R_DPRD.test(n))return 'produce';if(R_DPRO.test(n))return 'protein';return 'dishes'}if(R_SOUP.test(n))return 'dishes';if(l)return 'drinks';if(R_FAST.test(n))return 'fast';if(R_SNK.test(n))return 'snacks';if(R_DAI.test(n))return 'dairy';if(R_BRD.test(n))return 'bread';if(R_PRD.test(n))return 'produce';if(R_PRO.test(n))return 'protein';return def||'other'}
function ck(s){s=String(s).toLowerCase().replace(/\([^)]*\)/g,' ').replace(/no sugar|without sugar|sugar free|sugarless|no added sugar/g,' unsweetened ').replace(/[^a-z0-9 ]/g,' ').replace(/pepsi|coca cola|coke/g,'cola').replace(/7 ?up|sprite/g,'lemon lime soda').replace(/fanta|mirinda/g,'orange soda').replace(/skimmed/g,'skim').replace(/instant coffee|nescaf\w*/g,'nescafe').replace(/semi skim/g,'semiskim');var w=s.split(/\s+/).filter(function(x){return x&&['with','and','the','a','of','black','plain','regular','fresh','americano','sweetened','drink','sugar','packaged','typical'].indexOf(x)<0});w=w.filter(function(x,i){return w.indexOf(x)===i});w.sort();return w.join(' ')}
function ak(s){s=nz(s).replace(/\([^)]*\)/g,' ').replace(/من غير|بدون|ب دون/g,' بدون ').replace(/[^\u0600-\u06FFa-z0-9 ]/g,' ');var w=s.split(/\s+/).filter(Boolean);w.sort();return w.join(' ')}
function buildIdx(){IDX=[];
 EST.forEach(function(e){IDX.push({k:nz(e.term+' '+e.name+' '+(e.ar||'')),lab:e.name,sub:(e.ar||'AI estimate'),ar:e.ar||'',f:e,g:0,cat:catOf(e.name,e.l,'dishes')})});
 (window.KCAL_ALL||[]).forEach(function(a){var liq=a[9]?1:0;
  IDX.push({k:nz(a[0]+' '+a[1]+(liq?' drink':'')),lab:a[1],sub:a[0],ar:a[0]||'',f:{name:a[1],ar:a[0]||'',kcal:a[2],p:a[3],c:a[4],f:a[5],unit:a[6],unitName:a[7],uk:(window.KU?KU.kind(a[7]):''),ug:(a[6]||0),l:liq,note:a[8]||''},g:a[0]?1:2,cat:a[10]||catOf(a[1],liq,'dishes')})});
 IDX.forEach(function(x){x.grp=grpOf(x.cat,x.lab)});}
function search(q,cat){if(!IDX)buildIdx();var t=nz(q).trim().split(/\s+/).filter(Boolean),S0=Data.get(),out=[];
 if(!t.length){if(cat==='recent'){S0.favs.forEach(function(f){out.push({lab:f.name,sub:'',f:f,cat:'fav'})});S0.recents.forEach(function(f){if(!S0.favs.some(function(z){return z.name===f.name}))out.push({lab:f.name,sub:'',f:f,cat:'recent'})});return out}if(cat==='all'){S0.favs.forEach(function(f){out.push({lab:f.name,sub:'',f:f,cat:'fav'})});S0.recents.forEach(function(f){if(!S0.favs.some(function(z){return z.name===f.name}))out.push({lab:f.name,sub:'',f:f,cat:'recent'})});var cnt={};IDX.forEach(function(x){if(x.g>1||x.cat==='other')return;cnt[x.cat]=(cnt[x.cat]||0)+1;if(cnt[x.cat]<=5)out.push(x)});return out}
  var L=IDX.filter(function(x){return x.cat===cat&&x.g<2});L.sort(function(a,b){return a.g-b.g});var seen={},uq=[];L.forEach(function(x){if(seen[x.lab])return;seen[x.lab]=1;uq.push(x)});return uq}
 var sc=[];IDX.forEach(function(x){if(cat!=='all'&&x.cat!==cat)return;for(var i=0;i<t.length;i++)if(x.k.indexOf(t[i])<0)return;var w=x.k.split(/\s+/),pre=0;for(var i=0;i<w.length;i++)if(w[i].indexOf(t[0])===0){pre=1;break}
  sc.push({x:x,s:x.g*10+(pre?0:5)+(x.k.indexOf(t[0])===0?-1:0)+x.k.length/200})});
 sc.sort(function(a,b){var ea=(ARL()&&!a.x.ar)?1:0,eb=(ARL()&&!b.x.ar)?1:0;return (ea-eb)||(a.s-b.s)});return sc.slice(0,60).map(function(o){return o.x})}
function dispName(f){try{return (ARL()&&f.ar)?f.ar:(f.name||'')}catch(e){return (f&&f.name)||''}}
function pick(x){cur=x.f;grams=cur.unit||100;var _u=(window.KU?KU.of(cur):null);umode=_u?0:1;un=1;if(_u)grams=Math.max(1,Math.round(un*_u.g));else grams=Math.max(5,Math.round(grams/5)*5);picked=true;renderSel();var rows=document.querySelectorAll('#res2 .fr');for(var i=0;i<rows.length;i++)rows[i].classList.toggle('on',rows[i]._f===cur);var s=$('selp');if(s&&s.scrollIntoView)s.scrollIntoView({block:'start',behavior:'smooth'})}
function U(f){return f.l?'ml':'g'}
function uOf(f){try{return window.KU?KU.of(f):null}catch(e){return null}}
function gt(g,f){try{return window.KU?KU.gtxt(g,f.l):(g+' '+U(f))}catch(e){return g+' '+U(f)}}
function ARL(){try{return window.KU?KU.lang()==='ar':false}catch(e){return false}}
function effG(){var u=uOf(food());return (umode===0&&u)?Math.max(1,Math.round(un*u.g)):grams}
function renderSel(){var s=$('selp');if(!picked){s.hidden=true;return}s.hidden=false;var f=food(),u=uOf(f);
 if(!u)umode=1;else if(umode===0)grams=Math.max(1,Math.round(un*u.g));
 $('spn').textContent=dispName(f);
 var _sp=[];if(ARL()&&f.ar&&f.ar!==f.name)_sp.push(f.name);if(u)_sp.push(KU.word(u.k,1)+' \u2248 '+gt(u.g,f));$('spsub').textContent=_sp.join(' · ');
 var C=$('uchips');
 if(C){C.innerHTML='';if(u){[['u',KU.unitLabel(u.k)],['g',ARL()?'\u062C\u0645':U(f)]].forEach(function(z){var on=(z[0]==='u')===(umode===0);var b=el('button','chip'+(on?' on':''),z[1]);b.onclick=function(){umode=(z[0]==='u')?0:1;if(umode===0)un=Math.max(1,Math.round(grams/(u.g||100)));else grams=Math.max(1,Math.round(un*(u.g||100)));renderSel()};C.appendChild(b)})}}
 if(umode===0&&u){$('slbl').textContent='';$('sl').min=1;$('sl').max=20;$('sl').step=1;$('sl').value=un}
 else{$('slbl').textContent=u?'':(ARL()?'\u0627\u0644\u0643\u0645\u064A\u0629 \u0628\u0627\u0644\u062C\u0631\u0627\u0645':'Amount in grams');$('sl').min=5;$('sl').max=Math.max(600,Math.round((f.unit||100)*4/5)*5);$('sl').step=5;$('sl').value=grams}
 desc();if(window.refFav)window.refFav()}
function desc(){var f=food();if(!picked)return;var u=uOf(f),g=effG(),k=g/100;$('spk').textContent=r(f.kcal*k);
 if(umode===0&&u)$('spu').textContent=ARL()?(' \u0633\u0639\u0631\u0629 \u062D\u0631\u0627\u0631\u064A\u0629 \u00B7 '+KU.phrase(un,u.k)+' = '+gt(g,f)):(' kcal for '+KU.phrase(un,u.k)+' = '+g+' '+U(f));
 else $('spu').textContent=(ARL()?' \u0633\u0639\u0631\u0629 \u062D\u0631\u0627\u0631\u064A\u0629 \u00B7 '+gt(g,f):' kcal for '+g+' '+U(f));
 $('sdesc').textContent=f.note||'';var m=$('spm');m.innerHTML='';[['Protein',f.p],['Carbs',f.c],['Fat',f.f]].forEach(function(z){var d=el('div','mc');d.appendChild(el('b',null,(Math.round(z[1]*k*10)/10)+' g'));d.appendChild(el('span',null,z[0]));m.appendChild(d)})}
function renderManual(keep){var R=$('res2');R.innerHTML='';var q=$('q').value.trim();qs=q;var key2=q+'|'+curCat;if(key2!==lastKey){moreN=25;lastKey=key2}
 var L=q?search(q,'all'):search('',curCat);
 var CC=$('catchips');if(!CC.firstChild){CATS.forEach(function(c){var b=el('button','chip',c[1]);b.dataset.c=c[0];b.onclick=function(){curCat=c[0];$('q').value='';renderManual();b.scrollIntoView&&b.scrollIntoView({inline:'center',block:'nearest'})};CC.appendChild(b)})}
 for(var i=0;i<CC.children.length;i++)CC.children[i].classList.toggle('on',!q&&CC.children[i].dataset.c===curCat);
 var order=['fav','recent','drinks','dishes','snacks','dairy','bread','produce','protein','fast','other'],rank={};order.forEach(function(c,i){rank[c]=i});
 if(q){var ix=L.map(function(x,i){return[x,i]});ix.sort(function(a,b){return rank[a[0].cat]-rank[b[0].cat]||a[1]-b[1]});L=ix.map(function(z){return z[0]})}
 var total=L.length,last=null;
 function frow(x){var d=el('button','fr'+(x.f===cur&&picked?' on':''));d._f=x.f;var _ar=ARL(),tt=(_ar&&x.ar)?x.ar:(x.lab||''),en=(_ar&&x.ar)?x.lab:'';var l=el('span','fl');l.appendChild(el('span','fn',tt));var _uu=uOf(x.f),us=_uu?(KU.word(_uu.k,1)+' '+gt(_uu.g,x.f)):'';var sb=en;if(!sb&&x.sub&&x.sub!==x.lab&&x.sub!==tt)sb=x.sub;if(us)sb=sb?(sb+' · '+us):us;if(sb&&sb!==tt)l.appendChild(el('small',null,sb));var k=el('span','fk');k.appendChild(el('b',null,String(Math.round(x.f.kcal))));k.appendChild(el('small',null,'kcal/100 '+U(x.f)));d.appendChild(l);d.appendChild(k);d.onclick=function(){pick(x)};R.appendChild(d)}
 function moreBtn(){if(total>moreN){var mb=el('button','btn ghost','Show more ('+(total-moreN)+')');mb.style.width='100%';mb.onclick=function(){moreN+=25;renderManual()};R.appendChild(mb)}}
 if(q){var _ar=(window.__L&&window.__L()==='ar');R.appendChild(el('div','gh',_ar?((total===1?'نتيجة واحدة':total+' نتيجة')+' في كل الأقسام'):(total+' result'+(total===1?'':'s')+' in all categories')));L.slice(0,moreN).forEach(function(x){if(x.cat!==last){last=x.cat;var h=el('div','gh');h.appendChild(el('span',null,CN[last]||last));R.appendChild(h)}frow(x)});moreBtn()}
 else if(curCat==='recent'){R.appendChild(el('div','gh','Favorites and recent'));L.slice(0,moreN).forEach(frow);moreBtn()}
 else{var G={},names=[];L.forEach(function(x){var n=x.grp||('Other '+curCat);if(!G[n]){G[n]=[];names.push(n)}G[n].push(x)});
  var ord=(SUBS[curCat]||[]).map(function(z){return z[0]});ord.push('Other '+curCat);
  names.sort(function(a,b){return ord.indexOf(a)-ord.indexOf(b)});
  R.appendChild(el('div','gh',(CN[curCat]||'')+' · '+total+' items · '+names.length+' groups'));
  names.forEach(function(n){var its=G[n],op=!!openG[curCat+'|'+n];var h=el('button','grp'+(op?' open':''));
   h.appendChild(el('span','gname',n));h.appendChild(el('span','gcount',its.length+(its.length===1?' item':' items')));
   h.appendChild(el('span','gchev',op?'\u2212':'+'));
   h.onclick=function(){openG[curCat+'|'+n]=!op;renderManual()};R.appendChild(h);
   if(op)its.forEach(frow)})}
 if(!total)R.appendChild(el('p','note',curCat==='recent'&&!q?'Nothing saved yet. Star an item or add one and it shows here.':'Nothing found. Try another word or estimate it with AI below.'));
 var E=$('estbox');E.innerHTML='';if(q.length>=2){var _ar=(window.__L&&window.__L()==='ar');var b=el('button','btn ghost',_ar?('مش لاقيه؟ خلّي الذكاء يقدّر "'+q.slice(0,30)+'"'):('Not here? Estimate "'+q.slice(0,30)+'" with AI'));E.appendChild(b);b.onclick=function(){estimate(q)}}
 renderSel()}
function estimate(term){var m=$('estmsg');m.className='note';var key2=nz(term);
 for(var i=0;i<EST.length;i++)if(nz(EST[i].term)===key2){pick({f:EST[i]});m.textContent='Already saved on this phone.';return}
 if(!key&&!_gp){m.className='note err';m.textContent='Reading is not set up on this phone.';return}
 m.textContent='Asking Gemini...';var schema={type:'OBJECT',properties:{name:{type:'STRING'},kcal:{type:'NUMBER'},p:{type:'NUMBER'},c:{type:'NUMBER'},f:{type:'NUMBER'},unit:{type:'NUMBER'},unit_name:{type:'STRING'},liquid:{type:'BOOLEAN'},name_ar:{type:'STRING'}},required:['name','kcal','p','c','f','unit','unit_name','liquid','name_ar']};
 var prompt='Nutrition facts for this Egyptian or Arab food or drink: "'+term.slice(0,80)+'". It may be written in Egyptian colloquial Arabic, in a misspelling, or in Arabizi. It is very likely an Egyptian dish (koshary, molokhia, fesikh, ringa, ful, ta\'meya, basterma, hawawshi, kobeba, fatta, mahshi, besara, om ali, kahk, basbousa, baladi bread, roumy cheese, halawa, sogok, mombar, shakshuka, bamia) or a packaged item or any drink. Prefer the Egyptian dish over a Western equivalent when unsure. Set liquid true for drinks and other liquids, and then give values per 100 ml and the typical portion in ml; otherwise per 100 g and the portion in grams. Give a short English name (name), the Egyptian Arabic name in Arabic script (name_ar), kcal, protein, carbs and fat per 100 units, and one typical portion (unit) with its name (unit_name, one or two words). Never refuse; if unsure, give your best typical Egyptian estimate. Return JSON only.';
 function tryM(i){return gfetch(MODELS[i],JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',responseSchema:schema}})).then(function(x){return x.text().then(function(t){return{status:x.status,ok:x.ok,text:t}})}).then(function(x){if(x.status===404&&i+1<MODELS.length)return tryM(i+1);if(!x.ok)throw new Error(failMsg(MODELS[i],x));return x})}
 tryM(0).then(function(x){var o=JSON.parse(JSON.parse(x.text).candidates[0].content.parts.map(function(p){return p.text||''}).join('').replace(/^```json|```$/g,'').trim());
  var e={term:term,name:String(o.name||term),ar:String(o.name_ar||''),kcal:r(o.kcal),p:Math.round(o.p*10)/10,c:Math.round(o.c*10)/10,f:Math.round(o.f*10)/10,unit:r(o.unit)||100,unitName:String(o.unit_name||'portion'),l:o.liquid?1:0};
  EST.unshift(e);EST=EST.slice(0,100);ls.set('est.v1',EST);IDX=null;m.textContent='Estimated and saved on this phone. Approximate.';pick({f:e})}).catch(function(e){m.className='note err';m.textContent=(e&&e.message)||'Could not estimate.'})}
var _qt=0;$('q').oninput=function(){clearTimeout(_qt);_qt=setTimeout(renderManual,120)};
document.addEventListener('input',function(e){if(e.target&&e.target.id==='q'&&!e.target.oninput)renderManual()},true);
$('sl').oninput=function(){var u=uOf(food());if(umode===0&&u){un=Math.max(1,+this.value);grams=Math.round(un*u.g)}else{grams=+this.value}desc()};
$('add').onclick=function(){var f=food(),u=uOf(f),g=effG(),k=g/100;var nm=dispName(f),kc=r(f.kcal*k);addItem({name:nm,en:f.name,ar:f.ar||'',u:f.l?'ml':'g',g:g,kcal:r(f.kcal*k),p:r(f.p*k),c:r(f.c*k),f:r(f.f*k),n:(umode===0&&u)?un:null,uk:(umode===0&&u)?u.k:null},f);var id=window.__lastId;resetAdd();showAdded([id],nm,kc)};
function renderKey(){var K=$('keybox');K.innerHTML='';
 /* the app ships with a key, so nobody is ever asked for one. A saved key of their own wins. */
 var own=ls.get('gemini.key','')||'';key=own||builtinKey;
 var state=own?'own':(builtinKey?'builtin':(_gp?'proxy':'none'));
 var st=el('div','row');st.style.alignItems='center';var dot=el('span',null,'');dot.style.cssText='width:10px;height:10px;border-radius:50%;flex:none;background:'+(state==='none'?'#ff7a3d':'#3ddc84');st.appendChild(dot);
 st.appendChild(el('b',null,state==='own'?'Your own key is saved on this phone':(state==='builtin'?'Using the built-in key':(state==='proxy'?'Reading works through Kcal Lens':'Reading is not set up'))));K.appendChild(st);
 if(state==='builtin'||state==='proxy')K.appendChild(el('p','note','Kcal Lens works out of the box. You do not need to add anything.'));
 if(state==='own'){ var i=el('input');i.type='password';i.id='ki';i.autocomplete='off';i.placeholder=state==='own'?'Paste a new key to replace it':'Use my own key instead';i.style.marginTop='10px';K.appendChild(i);
 var r2=el('div','row');r2.style.marginTop='8px';var add=el('button','btn',state==='own'?'Replace key':'Save my key');add.onclick=function(){var v=i.value.trim();if(!v)return;ls.set('gemini.key',v);renderKey();upd();$('msg').textContent=''};r2.appendChild(add);
 if(state==='own'){var rm=el('button','btn ghost','Remove key');rm.onclick=function(){ls.set('gemini.key','');renderKey();upd()};r2.appendChild(rm)}K.appendChild(r2);}
 if(key){var kout=el('p','note',keyCheckedAt?('Last checked at '+keyCheckedAt+'.'):'The key has not been checked yet.');
  var cb=el('button','btn ghost','Check the key');cb.style.marginTop='8px';cb.style.width='100%';
  cb.onclick=function(){checkKey(cb,kout)};K.appendChild(cb);K.appendChild(kout)}}

/* One small real call, no photo: does this key actually work, and which model answers. */
var keyCheckedAt=ls.get('gemini.checked','');
function checkKey(btn,out){
 btn.disabled=true;btn.textContent='Checking\u2026';out.className='note';out.textContent='Asking Gemini for a one word answer\u2026';
 function done(ok,msg){
  btn.disabled=false;btn.textContent='Check the key';
  out.className='note'+(ok?' ok':' err');
  keyCheckedAt=new Date().toLocaleTimeString('en-GB');
  try{ls.set('gemini.checked',keyCheckedAt)}catch(e){}
  out.textContent=msg+'  Checked at '+keyCheckedAt+'.';
 }
 gfetch(MODELS[0],JSON.stringify({contents:[{parts:[{text:'Reply with the single word OK.'}]}],generationConfig:{maxOutputTokens:1}}))
  .then(function(x){return x.text().then(function(t){return{status:x.status,ok:x.ok,text:t}})})
  .then(function(x){
   if(x.ok){done(true,'The key works. '+MODELS[0]+' answered.')}
   else if(x.status===429){done(false,'The free limit is used up for now. The key itself is fine, so try again in a minute.')}
   else if(x.status===400||x.status===401||x.status===403){done(false,'The key was rejected. Check that you copied all of it, and that it is a Gemini API key.')}
   else if(x.status===404){done(false,'That model is not available to this key. The key itself may still be fine.')}
   else{done(false,'Gemini answered with an error ('+x.status+'). Try again in a moment.')}
  })
  .catch(function(){done(false,'No internet connection, or the request could not be made.')});
}
window.__gkey=function(){return key};
function upd(){$('detbox').hidden=!img;$('go').hidden=!img;$('go').disabled=false;$('go').textContent='Analyze food or drink'}
function goSettings(){window.goTab&&goTab('profile')}
document.querySelectorAll('#modes button').forEach(function(b){b.onclick=function(){document.querySelectorAll('#modes button').forEach(function(x){x.classList.toggle('on',x===b)});$('photo').hidden=b.dataset.m!=='photo';$('manual').hidden=b.dataset.m!=='manual';stopCam()}});
var stream=null;
function stopCam(){if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}$('live').hidden=true}
function shrink(src,max,q){return new Promise(function(ok,no){var im=new Image();im.onload=function(){var s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,r(im.width*s));c.height=Math.max(1,r(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',q))};im.onerror=no;im.src=src})}
var thumb=null;
function makeThumb(d){thumb=null;var im=new Image();im.onload=function(){try{var s=Math.min(1,220/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);thumb=c.toDataURL('image/jpeg',.6)}catch(e){}};im.src=d}
function setImg(d){makeThumb(d);img=d;res=null;$('res').innerHTML='';$('prev').src=d;$('prev').hidden=false;$('msg').textContent=(key||_gp)?'':'Reading is not set up on this phone.';upd()}
$('cam').onclick=function(){$('msg').textContent='';if(window.AndroidApp&&AndroidApp.takePhoto){AndroidApp.takePhoto();return}navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false}).then(function(s){stream=s;$('vid').srcObject=s;$('live').hidden=false}).catch(function(){$('msg').textContent='Camera not available. Allow camera access in phone settings, or pick from the gallery.'})};
$('snap').onclick=function(){var v=$('vid');if(!v.videoWidth)return;var c=document.createElement('canvas'),s=Math.min(1,1024/Math.max(v.videoWidth,v.videoHeight));c.width=r(v.videoWidth*s);c.height=r(v.videoHeight*s);c.getContext('2d').drawImage(v,0,0,c.width,c.height);var d=c.toDataURL('image/jpeg',.8);stopCam();setImg(d)};
$('stop').onclick=stopCam;
$('gal').onclick=function(){$('file').click()};
$('file').onchange=function(){var f=this.files&&this.files[0];this.value='';if(!f)return;var u=URL.createObjectURL(f);shrink(u,1024,.8).then(function(d){URL.revokeObjectURL(u);setImg(d)}).catch(function(){$('msg').textContent='Could not open that image. Try another one.'})};
var ASK='You are a careful nutrition expert working in Egypt. The image shows food and/or drink: a meal, a snack, a packaged item, or any drink in a cup, glass, bottle or can. Never refuse. The user speaks Egyptian colloquial Arabic and the food is Egyptian and Arab food: koshary, molokhia, fesikh, ringa, ful medames, ta\'meya, basterma, hawawshi, iskenderani liver, fatta, mahshi, bessara, om ali, kahk, basbousa, qatr, baladi bread, roumy cheese, halawa tahiniya, sogok, mombar, shakshuka, bamia, waraq enab. Read names in Egyptian dialect and in the spellings people actually type, including misspellings and Arabizi. When the dish is Egyptian or Arab, name the Egyptian dish first and never swap it for a Western equivalent you are unsure about; if you are unsure, choose the Egyptian or Arab dish that fits best. Identify every visible component. Also give count (how many of the natural unit you mean) and unit_kind (one of: egg, slice, loaf, roll, cup, glass, spoon, handful, plate, bowl, can, sandwich, piece, portion) for anything eaten by count, such as eggs, bread, cheese slices, fruit, dates, sweets and sandwiches; leave count out for anything weighed or poured. For each component estimate the amount (g for solids, ml for drinks and other liquids; put the number in g and set unit to g or ml), kcal (best), kcal_low, kcal_high, protein, carbs, fat (best values), the English name (name), the Egyptian Arabic name (name_ar, Arabic script), plus a short note in English (note_en) and Egyptian-friendly Arabic (note_ar) naming the assumption that changes the number (for example cheese type, oil amount, portion). Give total_low and total_high for everything shown, 2 to 4 short assumptions (assumptions_en, assumptions_ar), 2 to 3 scenarios (label_en, label_ar, kcal) such as light oil versus heavy oil, and one-sentence summaries summary_en and summary_ar. Keep every text short. Return JSON only.';
var ERR={rate:'Free limit reached. Try again in a minute.',key:'The key was not accepted. Check that you copied all of it.',net:'No internet connection or a problem occurred. Try again.',bad:'Could not read the reply. Try again.'};
var MODELS=['gemini-3.5-flash-lite','gemini-3.8-flash'];
function callModel(model){return gfetch(model,JSON.stringify({contents:[{parts:[{text:ASK+(details()?' The user says about this food or drink (trust it over guesses): '+details().slice(0,500):'')+(window.__kitchenBlock?window.__kitchenBlock():'')+(aud?' An audio note from the user is attached: listen to it and use what it says (hidden ingredients, what the drink is, sugar or milk added, amounts in g or ml, cooking method, things not visible) over visual guesses.':'')},{inline_data:{mime_type:'image/jpeg',data:img.split(',')[1]}}].concat(aud?[{inline_data:{mime_type:'audio/wav',data:aud}}]:[])}],generationConfig:{responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties:{items:{type:'ARRAY',items:{type:'OBJECT',properties:{name:{type:'STRING'},name_ar:{type:'STRING'},g:{type:'NUMBER'},unit:{type:'STRING'},kcal:{type:'NUMBER'},kcal_low:{type:'NUMBER'},kcal_high:{type:'NUMBER'},p:{type:'NUMBER'},c:{type:'NUMBER'},f:{type:'NUMBER'},note_en:{type:'STRING'},note_ar:{type:'STRING'},household:{type:'STRING'}},count:{type:'NUMBER'},unit_kind:{type:'STRING'},required:['name','name_ar','g','unit','kcal','kcal_low','kcal_high','p','c','f','note_en','note_ar','household']}},total_low:{type:'NUMBER'},total_high:{type:'NUMBER'},assumptions_en:{type:'ARRAY',items:{type:'STRING'}},assumptions_ar:{type:'ARRAY',items:{type:'STRING'}},scenarios:{type:'ARRAY',items:{type:'OBJECT',properties:{label_en:{type:'STRING'},label_ar:{type:'STRING'},kcal:{type:'NUMBER'}},required:['label_en','label_ar','kcal']}},summary_en:{type:'STRING'},summary_ar:{type:'STRING'}},required:['items','total_low','total_high','assumptions_en','assumptions_ar','scenarios','summary_en','summary_ar']}}})).then(function(x){return x.text().then(function(t){return{status:x.status,ok:x.ok,text:t}})})}
function failMsg(m,x){if(_prefused)return 'خدمة قراءة الصور مش متاحة دلوقتي. جرّب تاني بعد شوية، أو استخدم البحث اليدوي.';var d='';try{var e=JSON.parse(x.text).error;d=(e.status||'')+(e.message?': '+e.message:'');var rs=(e.details||[]).map(function(z){return z.reason}).filter(Boolean)[0];if(rs)d+=' ['+rs+']'}catch(z){d=(x.text||'').slice(0,160)}
 var hint=x.status===429?' (free limit reached, try again in a minute)':(x.status===401||x.status===403)?' (key problem)':x.status===404?' (model not found)':'';return 'HTTP '+x.status+hint+(d?' - '+d.slice(0,300):'')+' [model '+m+']'}
$('go').onclick=function(){if(!img)return;if(!key&&!_gp){goSettings();return}var btn=$('go');btn.disabled=true;btn.textContent='Analyzing…';$('msg').textContent='';$('res').innerHTML='';
 function fail(t){$('msg').className='note err';$('msg').textContent=t}
 function attempt(i){return callModel(MODELS[i]).then(function(x){
   if(x.status===404&&i+1<MODELS.length)return attempt(i+1);
   if(!x.ok){fail(failMsg(MODELS[i],x));return}
   var o;try{var j=JSON.parse(x.text),t=j.candidates[0].content.parts.map(function(p){return p.text||''}).join('');o=JSON.parse(t.replace(/^```json|```$/g,'').trim())}catch(e){fail('Could not read the reply ('+e.message+'). Raw: '+x.text.slice(0,200));return}
   res=(o.items||[]).map(function(i){var it={name:String(i.name),ar:String(i.name_ar||''),u:/ml|l/i.test(String(i.unit||''))&&!/^g/i.test(String(i.unit||''))?'ml':'g',g:r(i.g),kcal:r(i.kcal),p:r(i.p),c:r(i.c),f:r(i.f),lo:r(i.kcal_low),hi:r(i.kcal_high),ne:String(i.note_en||''),na:String(i.note_ar||''),hh:String(i.household||'')};
    /* the database wins over the model: a known food carries the weight of its own unit */
    var db=(window.KU?KU.find(it.ar,it.name):null);
    if(db&&db.k){it.uk=db.k;it.ug=db.g;
     var cnt=Number(i.count||0),oldG=it.g||0,newG=0;
     if(cnt>0)newG=Math.max(1,Math.round(cnt*db.g));
     else if(oldG>0)newG=Math.max(1,Math.round((Math.round(oldG/db.g)||1)*db.g));
     if(newG>0&&oldG>0&&newG!==oldG){var ff=newG/oldG;it.kcal=r(it.kcal*ff);it.p=Math.round(it.p*ff*10)/10;it.c=Math.round(it.c*ff*10)/10;it.f=Math.round(it.f*ff*10)/10;it.lo=r(it.lo*ff);it.hi=r(it.hi*ff);it.g=newG}
     else if(newG>0)it.g=newG}
    return it});showRes(o)})}
 attempt(0).catch(function(e){fail('Network error before reaching Google: '+(e&&e.message?e.message:e))}).then(function(){btn.disabled=false;btn.textContent='Analyze food or drink'})};
function showRes(o){
 var R=$('res');R.innerHTML='';$('msg').className='note';
 if(!res.length){R.appendChild(el('p','note','No food found in the photo.'));return}
 res.forEach(function(it){it.kpg=it.g?(it.kcal/it.g):0;it.ppg=it.g?(it.p/it.g):0;it.cpg=it.g?(it.c/it.g):0;it.fpg=it.g?(it.f/it.g):0});
 window.__lastAnalysis=o;
 renderEdit();
}

/* the analysis as an editable list: change grams, add a line, remove a line, totals follow */
function renderEdit(){
 var R=$('res');R.innerHTML='';
 var T=tot(res);
 var head=el('div','edhead');
 head.appendChild(el('b',null,r(T.k)+' kcal'));
 head.appendChild(el('span','note','P '+r(T.p)+' \u00b7 C '+r(T.c)+' \u00b7 F '+r(T.f)));
 R.appendChild(head);

 res.forEach(function(it,idx){
  var row=el('div','editr');
  var top=el('div','etop');
  var nm=el('div','enm');
  if(it.manual){
   var ni=el('input','enin');ni.type='text';ni.value=it.name;ni.setAttribute('aria-label','Item name');ni.placeholder='What is it?';
   ni.oninput=function(){it.name=ni.value};
   nm.appendChild(ni);
  } else {
   nm.appendChild(el('b',null,(ARL()&&it.ar)?it.ar:it.name));
   if(it.ar&&ARL()&&it.ar!==it.name)nm.appendChild(el('small',null,it.name));
   else if(it.ar&&!ARL())nm.appendChild(el('small',null,it.ar));
  }
  top.appendChild(nm);
  var xb=el('button','ic sm itv','');xb.innerHTML=SV.trash;xb.setAttribute('aria-label','Remove '+(it.name||'this item'));xb.title='Remove';
  xb.onclick=function(){res.splice(idx,1);renderEdit()};
  top.appendChild(xb);
  row.appendChild(top);

  var bot=el('div','ebot');
  var iu=uOf(it);if(iu&&it.um===undefined)it.um=0;
  var isU=!!(iu&&it.um===0),ustep=isU?iu.g:10,unn=isU?Math.max(1,Math.round(it.g/iu.g)):it.g;
  var st=el('div','stp');
  var mi=el('button','stpbtn','\u2212');mi.setAttribute('aria-label','Less of '+(it.name||'this item'));
  mi.onclick=function(){setG(it,it.g-ustep);renderEdit()};
  var gi=el('input','ged');gi.type='number';gi.inputMode='numeric';gi.value=unn;gi.setAttribute('aria-label','Amount in '+(isU?KU.unitLabel(iu.k):(it.u==='ml'?'ml':'grams')));
  gi.oninput=function(){var v=parseFloat(gi.value);if(v>0)setG(it,isU?v*iu.g:v)};
  gi.onblur=function(){renderEdit()};
  var pl=el('button','stpbtn','+');pl.setAttribute('aria-label','More of '+(it.name||'this item'));
  pl.onclick=function(){setG(it,it.g+ustep);renderEdit()};
  st.appendChild(mi);st.appendChild(gi);st.appendChild(el('span','gunit',isU?KU.word(iu.k,unn):(it.u==='ml'?'ml':'g')));st.appendChild(pl);
  bot.appendChild(st);
  if(iu){var uc=el('div','chips');[['u',KU.unitLabel(iu.k)],['g',ARL()?'\u062C\u0645':'g']].forEach(function(z){var on=(z[0]==='u')===(it.um===0);var b=el('button','chip'+(on?' on':''),z[1]);b.onclick=function(){it.um=(z[0]==='u')?0:1;renderEdit()};uc.appendChild(b)});bot.appendChild(uc)}

  if(it.manual){
   var kb=el('div','stp');
   var ki=el('input','ekin');ki.type='number';ki.inputMode='numeric';ki.value=r(it.kcal);ki.setAttribute('aria-label','Calories for this item');
   ki.oninput=function(){var v=parseFloat(ki.value);it.kcal=isFinite(v)?v:0;var h=document.getElementById('edheadnum');if(h)h.textContent=r(tot(res).k)+' kcal'};
   kb.appendChild(ki);kb.appendChild(el('span','gunit','kcal'));
   bot.appendChild(kb);
  } else {
   bot.appendChild(el('b','ekc',r(it.kcal)+' kcal'+(isU?' \u00B7 '+KU.gtxt(it.g,it.u==='ml'):'')));
  }
  row.appendChild(bot);
  R.appendChild(row);
 });

 var hd=R.firstChild;if(hd&&hd.firstChild)hd.firstChild.id='edheadnum';

 var add=el('button','btn ghost','+ Add item');add.style.marginTop='8px';
 add.onclick=function(){res.push({name:'',ar:'',u:'g',g:100,kcal:0,p:0,c:0,f:0,manual:true});renderEdit();
  var ins=document.querySelectorAll('#res .enin');if(ins.length)ins[ins.length-1].focus()};
 R.appendChild(add);

 var o=window.__lastAnalysis;
 if(o){
  if(o.assumptions_en&&o.assumptions_en.length)R.appendChild(el('p','note','Assumptions: '+o.assumptions_en.join('; ')));
  if(o.summary_en)R.appendChild(el('p','note',o.summary_en));
 }

 var sv=el('button','btn','Save to log');sv.style.marginTop='8px';sv.onclick=function(){
  var ids=[],nms=[],kk=0;
  res.forEach(function(it){
   if(!(it.name||'').trim())return;
   var g=it.g||100,q=100/(g||100);kk+=it.kcal;nms.push((ARL()&&it.ar)?it.ar:it.name);
   addItem({name:(ARL()&&it.ar)?it.ar:it.name,en:it.name,ar:it.ar||'',u:it.u,g:g,kcal:r(it.kcal),p:r(it.p),c:r(it.c),f:r(it.f),n:(it.uk&&it.ug)?Math.max(1,Math.round(g/it.ug)):null,uk:it.uk||null,th:thumb||null,hh:it.hh||null},
    {name:it.name,kcal:r(it.kcal*q),p:Math.round(it.p*q*10)/10,c:Math.round(it.c*q*10)/10,f:Math.round(it.f*q*10)/10,unit:g,unitName:'portion',l:it.u==='ml'?1:0},true);
   ids.push(window.__lastId);
  });
  if(!ids.length){if(window.toast)toast('Nothing to save yet');return}
  keepVoice(ids[0]);resetAdd();
  showAdded(ids,nms.length>2?nms.slice(0,2).join(', ')+' +'+(nms.length-2):nms.join(', '),r(kk));
  if(window.__kcalSaved)try{window.__kcalSaved()}catch(e){}
 };
 R.appendChild(sv);
 var sk=el('button','btn ghost','Skip');sk.style.marginTop='8px';sk.onclick=function(){resetAdd()};R.appendChild(sk);
}

function setG(it,v){
 v=Math.max(1,Math.round(v));
 if(it.kpg){it.kcal=r(it.kpg*v);it.p=r(it.ppg*v);it.c=r(it.cpg*v);it.f=r(it.fpg*v)}
 it.g=v;
 var h=document.getElementById('edheadnum');if(h)h.textContent=r(tot(res).k)+' kcal';
}

function keepVoice(id){if(!id||!aud||!window.VoiceStore)return 0;
 var secs=parseInt((($('recst')||{}).textContent||'0'),10)||0;
 var got=0;try{got=VoiceStore.save(id,aud,secs)}catch(e){got=0}
 if(got){try{Data.mutate(function(S2,day){var d=day(viewDateGet());d.items.forEach(function(x){if(x.id===id){x.vsecs=got}})})}catch(e){}}
 return got}
function resetAdd(){img=null;res=null;aud=null;dsel={};if($('det'))$('det').value='';var pv=$('prev');pv.hidden=true;pv.removeAttribute('src');$('res').innerHTML='';$('msg').textContent='';if(!$('live').hidden&&$('stop'))$('stop').click();$('recx').hidden=true;$('recst').textContent='';recUI('');renderDet();upd();picked=false;$('q').value='';renderManual();window.scrollTo(0,0)}
function showAdded(ids,label,kcal){var b=$('addedbar');b.hidden=false;b.classList.remove('del');b.innerHTML='';var t=el('div','at');t.appendChild(el('b',null,'Added to log'));t.appendChild(el('span','note',label+' · '+kcal+' kcal'));b.appendChild(t);var row=el('div','row');var del=el('button','btn ghost','Delete');del.onclick=function(){ids.forEach(function(x){if(window.VoiceStore)VoiceStore.del(x)});Data.mutate(function(S,day){var d=day(viewDateGet());d.items=d.items.filter(function(x){return ids.indexOf(x.id)<0})});b.hidden=true;if(window.renderToday)renderToday();if(window.toast)toast('Deleted')};var nx=el('button','btn','Next item');nx.onclick=function(){b.hidden=true;window.scrollTo(0,0)};row.appendChild(del);row.appendChild(nx);b.appendChild(row)}
function viewDateGet(){return window.__viewDate?window.__viewDate():Data.key()}
window.__idx=function(){if(!IDX)buildIdx();return IDX};window.skipSel=function(){picked=false;renderSel();renderManual()};
window.__curFood=function(){return cur};
function all(){if(window.renderToday)renderToday()}
var DG=[['Fats',['Little oil','Lots of oil','No oil','Butter / ghee','Olive oil','Deep fried','Pan fried','Dressing / mayo','Tahini']],['Dairy',['White cheese','Cream cheese','Cheddar / roomy','Mozzarella','Yogurt','Milk','No cheese']],['Protein',['Chicken','Beef','Lamb','Fish','Eggs','Beans / foul','Lentils','Liver','Tuna','Processed meat']],['Carbs',['White rice','Brown rice','Pasta','Bread','Fries','Potato','Sweet potato','Oats','Flatbread (aish baladi)']],['Veg & extras',['Salad','Cooked veg','Nuts','Olives','Hummus','Sauce','Sugar added','Honey / jam','Fruit']],['Drinks',['Water','Tea','Coffee','Juice','Soda','Sugar-free drink','No sugar','1 spoon sugar','2 spoons sugar','Full fat milk','Skimmed milk','Large cup','Small cup','With ice']],['Portion',['Small portion','Large portion','Shared plate','Restaurant','Homemade','Fast food','Half eaten']]];
var dsel={},dg=0;
function details(){var a=Object.keys(dsel).filter(function(k){return dsel[k]}),t=$('det').value.trim();return a.join(', ')+(t?(a.length?'. ':'')+t:'')}
function selTxt(){var a=Object.keys(dsel).filter(function(k){return dsel[k]});$('detsel').textContent=a.length?'Selected: '+a.join(', '):''}
function renderDet(){var T=$('dettabs'),C=$('detchips');T.innerHTML='';C.innerHTML='';DG.forEach(function(g,i){var b=el('button','chip'+(i===dg?' on':''),g[0]);b.onclick=function(){dg=i;renderDet()};T.appendChild(b)});
 DG[dg][1].forEach(function(t){var b=el('button','chip'+(dsel[t]?' on':''),t);b.onclick=function(){dsel[t]=!dsel[t];b.classList.toggle('on',!!dsel[t]);selTxt()};C.appendChild(b)});selTxt()}
var SV={mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>',stop:'<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',play:'<svg viewBox="0 0 24 24"><path d="M8.6 5.4v13.2L18.4 12z" fill="currentColor" stroke="none"/></svg>',pause:'<svg viewBox="0 0 24 24"><rect x="7.4" y="5.4" width="3.4" height="13.2" rx="1.5" fill="currentColor" stroke="none"/><rect x="13.2" y="5.4" width="3.4" height="13.2" rx="1.5" fill="currentColor" stroke="none"/></svg>',trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M9.5 7V4.8h5V7M6.6 7l.9 12.1a2 2 0 0 0 2 1.9h5a2 2 0 0 0 2-1.9L17.4 7"/><path d="M10.2 11v6M13.8 11v6"/></svg>',trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M9.5 7V4.8h5V7M6.6 7l.9 12.1a2 2 0 0 0 2 1.9h5a2 2 0 0 0 2-1.9L17.4 7"/><path d="M10.2 11v6M13.8 11v6"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
var audEl=null,audPlaying=false;
function stopPlay(){if(audEl){try{audEl.pause()}catch(e){}audEl=null}audPlaying=false}
function recUI(m){var b=$('rec');b.innerHTML=m==='live'?SV.stop:SV.mic;b.className='ic'+(m==='live'?' live':m==='has'?' has':'');
 b.setAttribute('aria-label',m==='live'?'Stop recording':'Record a voice note');b.title=b.getAttribute('aria-label');
 if(m==='live')stopPlay();
 var p=$('recplay');if(p){p.hidden=m!=='has';p.innerHTML=audPlaying?SV.pause:SV.play;p.setAttribute('aria-label',audPlaying?'Pause the voice note':'Play the voice note');p.title=p.getAttribute('aria-label')}
 var x=$('recx');if(x){x.hidden=m!=='has';x.innerHTML=SV.trash;x.setAttribute('aria-label','Delete the voice note');x.title='Delete the voice note'}}
var aud=null,rctx=null,rst=null,rproc=null,rbuf=[],rrate=16000,rtimer=null;
function wav(buf,sr){var n=buf.length,o=new DataView(new ArrayBuffer(44+n*2));function w(p,s){for(var i=0;i<s.length;i++)o.setUint8(p+i,s.charCodeAt(i))}
 w(0,'RIFF');o.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,1,true);o.setUint32(24,sr,true);o.setUint32(28,sr*2,true);o.setUint16(32,2,true);o.setUint16(34,16,true);w(36,'data');o.setUint32(40,n*2,true);
 for(var i=0;i<n;i++){var s=Math.max(-1,Math.min(1,buf[i]));o.setInt16(44+i*2,s<0?s*32768:s*32767,true)}
 var u=new Uint8Array(o.buffer),bin='';for(var k=0;k<u.length;k+=8192)bin+=String.fromCharCode.apply(null,u.subarray(k,k+8192));return btoa(bin)}
function stopRec(){clearInterval(rtimer);if(rproc){rproc.disconnect();rproc=null}if(rst){rst.getTracks().forEach(function(t){t.stop()});rst=null}
 var sr=rctx?rctx.sampleRate:44100;if(rctx){rctx.close();rctx=null}
 var n=0;rbuf.forEach(function(b){n+=b.length});var all=new Float32Array(n),p=0;rbuf.forEach(function(b){all.set(b,p);p+=b.length});rbuf=[];
 var ratio=sr/rrate,m=Math.floor(n/ratio),d=new Float32Array(m);for(var i=0;i<m;i++){d[i]=all[Math.floor(i*ratio)]}
 $('rec').dataset.on='';
 if(m<rrate/2){aud=null;$('recst').textContent='';recUI('');$('recx').hidden=true;return}
 aud=wav(d,rrate);recUI('has');$('recst').textContent=Math.round(m/rrate)+'s';$('recx').hidden=false}
$('rec').onclick=function(){if(window.AndroidApp&&AndroidApp.startRec){if($('rec').dataset.on){AndroidApp.stopRec()}else{$('recst').textContent='';AndroidApp.startRec()}return}if($('rec').dataset.on){stopRec();return}
 navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){rst=s;rbuf=[];var AC=window.AudioContext||window.webkitAudioContext;rctx=new AC();var src=rctx.createMediaStreamSource(s);rproc=rctx.createScriptProcessor(4096,1,1);rproc.onaudioprocess=function(e){rbuf.push(new Float32Array(e.inputBuffer.getChannelData(0)))};src.connect(rproc);rproc.connect(rctx.destination);
  $('rec').dataset.on='1';recUI('live');var t0=Date.now();$('recst').textContent='0s';rtimer=setInterval(function(){var sec=Math.round((Date.now()-t0)/1000);$('recst').textContent=sec+'s';if(sec>=60)stopRec()},500)
 }).catch(function(){$('recst').textContent='Microphone not available. Allow microphone access in phone settings.'})};
var nt0=0,ntm=null;
window.onRecStart=function(){if(window.__rRec&&window.__rRec.start){window.__rRec.start();return}if(window.__kRec&&window.__kRec.start){window.__kRec.start();return}$('rec').dataset.on='1';recUI('live');nt0=Date.now();$('recst').textContent='0s';clearInterval(ntm);ntm=setInterval(function(){$('recst').textContent=Math.round((Date.now()-nt0)/1000)+'s'},500)};
window.onRec=function(b,s){if(window.__rRec&&window.__rRec.on){window.__rRec.on(b,s);return}if(window.__kRec&&window.__kRec.on){window.__kRec.on(b,s);return}clearInterval(ntm);$('rec').dataset.on='';aud=b;recUI('has');$('recst').textContent=s+'s';$('recx').hidden=false};
window.onRecErr=function(t){if(window.__rRec&&window.__rRec.err){window.__rRec.err(t);return}if(window.__kRec&&window.__kRec.err){window.__kRec.err(t);return}clearInterval(ntm);$('rec').dataset.on='';aud=null;recUI('');$('recx').hidden=true;$('recst').textContent=t==='Too short'?'':t};
window.onRecDenied=function(perm){if(window.__rRec&&window.__rRec.denied){window.__rRec.denied(perm);return}if(window.__kRec&&window.__kRec.denied){window.__kRec.denied(perm);return}recUI('');$('recst').innerHTML='';var s=el('span',null,perm?'Microphone is blocked for Kcal Lens. ':'Microphone permission is needed. ');$('recst').appendChild(s);var b=el('button','chip',perm?'Open settings':'Try again');b.onclick=function(){if(perm)AndroidApp.openSettings();else AndroidApp.startRec()};$('recst').appendChild(b)};
$('recx').onclick=function(){stopPlay();aud=null;$('recst').textContent='';$('recx').hidden=true;recUI('')};$('recx').innerHTML=SV.trash;
$('recplay').onclick=function(){if(!aud)return;
 if(audPlaying){stopPlay();recUI('has');return}
 try{audEl=new Audio('data:audio/wav;base64,'+aud);audEl.onended=function(){audPlaying=false;audEl=null;recUI('has')};audEl.onpause=function(){audPlaying=false;recUI('has')};var pr2=audEl.play();if(pr2&&pr2.catch)pr2.catch(function(){audPlaying=false;audEl=null;recUI('has')})}catch(e){audPlaying=false;audEl=null;recUI('has');$('recst').textContent='Could not play the note';return}
 audPlaying=true;recUI('has')};
recUI('');
renderDet();
window.onPhoto=function(b){shrink('data:image/jpeg;base64,'+b,1024,.8).then(setImg).catch(function(){$('msg').textContent='Could not open that photo.'})};window.onPhotoErr=function(t){$('msg').textContent=t};
var THEME='system';try{THEME=JSON.parse(localStorage.getItem('kl.theme')||'"system"')}catch(e){THEME='system'}
function applyTheme(t){var d=t==='system'?((window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches)?'light':'dark'):t;document.documentElement.setAttribute('data-theme',d);try{document.documentElement.style.colorScheme=d}catch(e){}}
window.__theme=function(){return THEME};
function themeIcon(){var s2=document.getElementById('themesvg');if(!s2)return;var d=document.documentElement.getAttribute('data-theme');
 s2.innerHTML = d==='light'
  ? '<path d="M20 13.6A8.2 8.2 0 1 1 10.4 4a6.5 6.5 0 0 0 9.6 9.6z"/>'
  : '<circle cx="12" cy="12" r="4.1"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>';}
window.__themeIcon=themeIcon;
window.__setTheme=function(t){THEME=t;try{localStorage.setItem('kl.theme',JSON.stringify(t))}catch(e){}applyTheme(t);themeIcon();if(window.renderProfile&&document.getElementById('tab-profile')&&!document.getElementById('tab-profile').hidden)window.renderProfile()};
applyTheme(THEME);
try{if(window.matchMedia)matchMedia('(prefers-color-scheme: light)').addEventListener('change',function(){if(THEME==='system')applyTheme('system')})}catch(e){}
(function(){function wire(){var tb=document.getElementById('themebtn'),pb=document.getElementById('profbtn');
 if(tb&&!tb.__w){tb.__w=1;tb.onclick=function(){var d=document.documentElement.getAttribute('data-theme');window.__setTheme(d==='light'?'dark':'light')}}
 if(pb&&!pb.__w){pb.__w=1;pb.onclick=function(){if(window.goTab)goTab('profile')}}
 var lb=document.getElementById('langbtn');
 if(lb&&!lb.__w){lb.__w=1;lb.onclick=function(){if(window.__setLang)window.__setLang(window.__L()==='ar'?'en':'ar')}}
 window.__langIcon=function(){var b=document.getElementById('langbtn');if(!b)return;
  b.innerHTML='<span class="ltxt">'+(window.__L&&window.__L()==='ar'?'EN':'ع')+'</span>';
  b.title=(window.__L&&window.__L()==='ar')?'English':'العربية'};
 if(window.__langIcon)window.__langIcon();
 themeIcon()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();})();
var AP=window.AndroidApp,REPO='ibrahimelgohary903-cloud/mymeal-app',upAsset=null,upTag='';
function vnum(s){return String(s).replace(/^v/i,'').split('.').map(function(x){return parseInt(x,10)||0})}
function vgt(a,b){a=vnum(a);b=vnum(b);for(var i=0;i<Math.max(a.length,b.length);i++){var x=a[i]||0,y=b[i]||0;if(x!==y)return x>y}return false}
function checkUp(manual){var m=$('upmsg');if(manual){m.className='note';m.textContent='Checking...'}
 if(!AP){if(manual)m.textContent='Updates work inside the installed app only.';return}
 fetch('https://api.github.com/repos/'+REPO+'/releases/latest',{headers:{Accept:'application/vnd.github+json'}}).then(function(x){if(!x.ok)throw new Error('GitHub answered '+x.status);return x.json()}).then(function(rel){
  var tag=String(rel.tag_name||''),a=(rel.assets||[]).filter(function(z){return /\.apk$/i.test(z.name)})[0],cur=AP.versionName();
  if(!a){if(manual)m.textContent='Latest release has no APK file.';return}
  if(!vgt(tag,cur)){if(manual)m.textContent='You have the latest version ('+cur+').';return}
  if(manual)m.textContent='';upAsset=a.browser_download_url;upTag=tag;$('upver').textContent='Version '+tag.replace(/^v/i,'')+' is ready (you have '+cur+').';$('upnotes').textContent=String(rel.body||'').slice(0,240);$('uppr').textContent='';$('updo').disabled=false;var _skip='';try{_skip=localStorage.getItem('kl.upSkip')||''}catch(e){}
  if(!(_skip&&_skip===tag))$('upscr').hidden=false
 }).catch(function(e){if(manual){m.className='note err';m.textContent='Could not check: '+(e&&e.message?e.message:e)}})}
$('upchk').onclick=function(){checkUp(true)};window.checkUp=checkUp;$('uplater').onclick=function(){$('upscr').hidden=true;try{if(upTag)localStorage.setItem('kl.upSkip',upTag)}catch(e){}};
$('updo').onclick=function(){if(!upAsset||!AP)return;$('updo').disabled=true;$('uppr').className='note';$('uppr').textContent='Downloading... 0%';AP.download(upAsset)};
window.onDl=function(p){$('uppr').textContent='Downloading... '+p+'%'};
window.onDlDone=function(){$('uppr').textContent='Downloaded. Tap Install in the Android screen.';$('updo').disabled=false};
window.onDlErr=function(t){$('uppr').className='note err';$('uppr').textContent=t;$('updo').disabled=false};
setTimeout(function(){checkUp(false)},1500);
var IN=document.getElementById('intro');function endIntro(){if(IN&&IN.parentNode&&!window.__keepIntro){IN.parentNode.removeChild(IN)}}function fadeIntro(){if(IN&&!window.__keepIntro){IN.classList.add('out');setTimeout(endIntro,300)}}IN.onclick=fadeIntro;setTimeout(fadeIntro,2100);
function p2(n){n=parseInt(n,10)||0;return (n<10?'0':'')+n}
function fmtNext(ts){if(!ts)return 'Not scheduled';var d=new Date(ts),now=new Date(),hm=p2(d.getHours())+':'+p2(d.getMinutes());var tm=new Date(now.getTime()+86400000);if(d.toDateString()===now.toDateString())return 'Today '+hm;if(d.toDateString()===tm.toDateString())return 'Tomorrow '+hm;return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' '+hm}

/* Diagnostics, English only on purpose: he asked for this screen in English even when the app is in Arabic.
   Each line says what is wrong and the one tap that fixes it, and every tap shows that it ran. */
var diagCheckedAt = '';
function renderDiag(){var C=$('dgcard');if(!C)return;C.innerHTML='';
 /* the whole card reads left to right even when the app is in Arabic: English words with
    Arabic punctuation rules scramble the line ends, and the status dot jumps to the wrong side */
 C.setAttribute('dir',(window.__L&&window.__L()==='ar')?'rtl':'ltr');C.style.textAlign=(window.__L&&window.__L()==='ar')?'right':'left';
 var head=el('div','ph');head.appendChild(el('h2',null,'Diagnostics'));C.appendChild(head);
 C.appendChild(el('p','note','What is stopping notifications on this phone, and the one tap that fixes each line.'));
 if(!AP||!AP.notifDiag){C.appendChild(el('p','note','Diagnostics works in the installed app only.'));return}
 var dg={};try{dg=JSON.parse(AP.notifDiag())}catch(e){}
 var hasAS='0';try{hasAS=AP.hasAutostart?String(AP.hasAutostart()):'0'}catch(e){hasAS='0'}
 function addRow(ok,title,desc,fix,act){
  var row=el('div','drow2');
  var hd=el('div','dhead');hd.appendChild(el('span','ddot'+(ok?' ok':'')));hd.appendChild(el('b',null,title));
  if(ok)hd.appendChild(el('span','dok','OK'));
  row.appendChild(hd);
  row.appendChild(el('small',null,desc));
  if(!ok&&fix){var b=el('button','chip',fix);b.onclick=function(){act();say('Opened: '+fix)};row.appendChild(b)}
  C.appendChild(row);
  return row;
 }
 function infoRow(title,lines){
  var row=el('div','drow2');
  var hd=el('div','dhead');hd.appendChild(el('span','ddot'));hd.appendChild(el('b',null,title));
  row.appendChild(hd);
  lines.forEach(function(t){row.appendChild(el('small',null,t))});
  C.appendChild(row);
  return row;
 }
 /* ColorOS first: battery saving is what actually kills the reminder on this phone,
    then the recents lock, then autostart only when the phone really exposes it. */
 addRow(!!dg.battery,'Battery saving is not holding the app back','Battery saving stops the app in the background, and the reminder never fires.','Turn off the battery restriction',function(){if(AP.openBattery)AP.openBattery();else AP.openSettings()});
 infoRow('Keep Kcal Lens locked in recents',[
  'On Oppo, Realme and OnePlus, the phone clears apps out of memory when you swipe them away, and then no reminder can fire.',
  'Open recents (swipe up from the bottom), press and hold the Kcal Lens card, then tap Lock, or the padlock icon on the card.',
  'The lock icon stays on the card when it is locked. You only do this once.'
 ]);
 if(hasAS==='1'){
  addRow(false,'Autostart is switched on for Kcal Lens','Autostart lets Kcal Lens start by itself after you close it or restart the phone. Find Kcal Lens in the list and switch it on.','Open autostart settings',function(){if(AP.openAutostart)AP.openAutostart();else AP.openSettings()});
 }else{
  infoRow('Autostart',[
   'This phone does not have an autostart setting, so there is nothing to switch on here.',
   'The battery line above and the recents lock are what matter on this phone.'
  ]);
 }
 addRow(!!dg.allowed,'Notifications are allowed for Kcal Lens','If this is off, nothing from the app can reach you.','Allow notifications',function(){if(AP.askNotif)AP.askNotif();else AP.openNotifSettings()});
 var ARL=!!(window.__L&&window.__L()==='ar');
 var alarmName=(AP.alarmChannelName?AP.alarmChannelName():'Meal reminders (alarm)');
 var noteName=(AP.noteChannelName?AP.noteChannelName():'App notices');
 var cr1=addRow(!!dg.channelOn,alarmName,ARL?'\u062f\u0647 \u0627\u0644\u0644\u064a \u0628\u064a\u0631\u0646 \u0641\u064a \u0648\u0642\u062a \u0627\u0644\u0648\u062c\u0628\u0627\u062a\u060c \u0632\u064a \u0627\u0644\u0645\u0646\u0628\u0647. \u0627\u0644\u0635\u0648\u062a \u0648\u0627\u0644\u0627\u0647\u062a\u0632\u0627\u0632 \u0628\u064a\u062a\u063a\u064a\u0631\u0648\u0627 \u0645\u0646 \u0647\u0646\u0627.':'This is the one that rings at meal times, like an alarm. Its sound and vibration are changed here.',ARL?'\u0627\u0641\u062a\u062d \u0642\u0646\u0627\u0629 \u0627\u0644\u0645\u0646\u0628\u0647':'Open the alarm channel',function(){if(AP.openChannel)AP.openChannel();else AP.openNotifSettings()});var cbo1=el('button','chip',ARL?'\u0627\u0641\u062a\u062d':'Open');cbo1.onclick=function(){if(AP.openChannel)AP.openChannel();else AP.openNotifSettings()};cr1.appendChild(cbo1);
 var cr2=addRow(true,noteName,ARL?'\u0627\u0644\u0642\u0646\u0627\u0629 \u062f\u064a \u0645\u0627\u0628\u062a\u0631\u0646\u0634. \u0628\u062a\u0634\u064a\u0644 \u0627\u0644\u062a\u062d\u062f\u064a\u062b\u0627\u062a \u0648\u0623\u064a \u062d\u0627\u062c\u0629 \u0645\u0634 \u0645\u0646\u0628\u0647.':'This one never rings. It carries update notices and anything that is not a reminder.',ARL?'\u0627\u0641\u062a\u062d \u0642\u0646\u0627\u0629 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a':'Open the notices channel',function(){if(AP.openNoteChannel)AP.openNoteChannel();else AP.openNotifSettings()});var cbo2=el('button','chip',ARL?'\u0627\u0641\u062a\u062d':'Open');cbo2.onclick=function(){if(AP.openNoteChannel)AP.openNoteChannel();else AP.openNotifSettings()};cr2.appendChild(cbo2);
 addRow(!!dg.exact,'Exact alarms are allowed','Without this, Android delays a reminder until the phone wakes up, and sometimes it never comes.','Allow exact alarms',function(){if(AP.openExactAlarms)AP.openExactAlarms();else AP.openSettings()});
 addRow(!!dg.remJob,'The 15-minute safety check is running','If an alarm gets blocked, this check posts the reminder within a few minutes.','Restart the check',function(){if(AP.restartRemJob)AP.restartRemJob()});

 var out=el('p','note','');
 var trow=el('div','row');trow.style.gap='8px';trow.style.flexWrap='wrap';
 var t1=el('button','btn','Send a test now');
 t1.onclick=function(){var r='';try{r=AP.testNotif?AP.testNotif():''}catch(e){r=''}
  var j={};try{j=JSON.parse(r)}catch(e){}
  out.className='note'+(j.ok?'':' err');
  out.textContent=j.ok?'Posted a notification just now. If you do not see it, check the sound and Do not disturb.':'It failed: '+(j.reason||r||'unknown reason')};
 var t2=el('button','btn ghost','Test in 60 seconds (real alarm)');
 t2.onclick=function(){var r='';try{r=AP.testAlarm?AP.testAlarm(60):''}catch(e){r=''}
  var j={};try{j=JSON.parse(r)}catch(e){}
  out.className='note'+(j.ok?'':' err');
  out.textContent=j.ok?'An alarm is set for 60 seconds from now. Close the app and wait - this is the one that proves reminders work, not just direct posts.':'It failed: '+(j.reason||r||'unknown reason')};
 trow.appendChild(t1);trow.appendChild(t2);
 C.appendChild(trow);C.appendChild(out);

 var rf=el('button','chip','Refresh diagnostics');
 rf.onclick=function(){
  rf.textContent='Checking...';rf.disabled=true;
  setTimeout(function(){diagCheckedAt=new Date().toLocaleTimeString('en-GB');renderDiag()},260);
 };
 C.appendChild(rf);
 C.appendChild(el('p','note',diagCheckedAt?('Re-read the phone state at '+diagCheckedAt+'.'):'Refresh re-reads the phone state now.'));
 C.appendChild(el('p','note','If the 60-second test arrives, reminders work. If it does not, send me a picture of this screen.'));
}
function say(t){var C=$('dgcard');if(!C)return;var n=C.querySelector('.diagmsg');if(!n){n=el('p','note diagmsg','');C.appendChild(n)}n.textContent=t}
window.renderDiag=renderDiag;

function renderNotif(){var C=$('ncard');C.innerHTML='';C.appendChild(el('h2',null,'Notifications'));
 if(!AP||!AP.notifState){C.appendChild(el('p','note','Notifications work in the installed app.'));return}
 var s={meals:[]};try{s=JSON.parse(AP.notifState())}catch(e){}
 var st=el('div','row');st.style.alignItems='center';var dot=el('span',null,'');dot.style.cssText='width:10px;height:10px;border-radius:50%;flex:none;background:'+(s.allowed?'#3ddc84':'#ff7a3d');st.appendChild(dot);st.appendChild(el('b',null,s.allowed?'Allowed on this phone':'Not allowed yet'));C.appendChild(st);
 if(!s.allowed){C.appendChild(el('p','note','Allow notifications so Kcal Lens can tell you things outside the app, even when the phone is idle.'));var ab=el('button','btn','Allow notifications');ab.onclick=function(){AP.askNotif()};C.appendChild(ab)}
 function sw(t,d,on,cb){var b=el('button','opt'+(on?' on':''));var x=el('span','ot');x.appendChild(el('b',null,t));x.appendChild(el('small',null,d));b.appendChild(x);var p=el('i','sw'+(on?' on':''));p.appendChild(el('i','kn'));b.appendChild(p);b.onclick=function(){cb(!on)};return b}
 var L=el('div','opts');
 L.appendChild(sw('New version available','Checked a few times a day, even when the app is closed',s.updates,function(v){AP.setUpdates(v);if(v&&!s.allowed)AP.askNotif();renderNotif()}));
 C.appendChild(L);
 C.appendChild(el('div','sect','Meal reminders'));
 C.appendChild(el('p','note','Set your own time for each one, or switch it off. They use the sound on the Kcal Lens notification channel, which you can change in the phone settings.'));
 var MS=s.meals&&s.meals.length===3?s.meals:[{on:false,h:9,m:0},{on:false,h:14,m:0},{on:false,h:20,m:0}],MN=['Breakfast','Lunch','Dinner'],MK='bld';
 var parts=[];
 MN.forEach(function(nm,i){var m=MS[i];var r=el('div','mrow'+(m.on?' on':''));
  var lb=el('div','mlab');lb.appendChild(el('b',null,nm));r.appendChild(lb);
  var stp=el('div','stp');
  function commit(h,mi){h=((h%24)+24)%24;mi=((mi%60)+60)%60;m.h=h;m.m=mi;t.value=p2(h)+':'+p2(mi);AP.setMeal(MK.charAt(i),!!m.on,h,mi)}
  var minus=el('button','stpbtn','\u2212');minus.setAttribute('aria-label',nm+' 15 minutes earlier');
  minus.onclick=function(){var tot=m.h*60+m.m-15;commit(Math.floor(tot/60),tot%60);renderNotif()};
  var t=el('input','mtime');t.type='time';t.step=60;t.value=p2(m.h)+':'+p2(m.m);t.setAttribute('aria-label',nm+' reminder time');
  t.onchange=function(){var v=String(t.value||'').split(':'),h=parseInt(v[0],10),mi=parseInt(v[1],10);if(isNaN(h)||isNaN(mi)){t.value=p2(m.h)+':'+p2(m.m);return}commit(h,mi);renderNotif()};
  var plus=el('button','stpbtn','+');plus.setAttribute('aria-label',nm+' 15 minutes later');
  plus.onclick=function(){var tot=m.h*60+m.m+15;commit(Math.floor(tot/60),tot%60);renderNotif()};
  stp.appendChild(minus);stp.appendChild(t);stp.appendChild(plus);
  r.appendChild(stp);
  var b=el('button','sw2'+(m.on?' on':''));b.setAttribute('aria-label',(window.__L&&window.__L()==='ar')?('تذكير '+((window.__t&&window.__t(nm))||nm)):(nm+' reminder'));b.appendChild(el('i','kn'));
  b.onclick=function(){var v=!m.on;m.on=v;AP.setMeal(MK.charAt(i),v,m.h,m.m);if(v&&!s.allowed)AP.askNotif();renderNotif()};
  r.appendChild(b);C.appendChild(r);parts.push(nm+' '+(m.on?fmtNext(m.next):'off'))});
 C.appendChild(el('p','note','Next: '+parts.join('  \u00b7  ')));
 C.appendChild(el('div','sect','Notification sound'));
 C.appendChild(el('p','note','Android keeps the sound on the notification channel, and it fixes that sound the first time the channel is made. So the sound is changed in the phone settings, not here.'));
 var sb=el('button','btn','Open the notification sound settings');
 sb.onclick=function(){if(AP.openChannel)AP.openChannel();else if(AP.openNotifSettings)AP.openNotifSettings();else AP.askNotif()};
 C.appendChild(sb);
 C.appendChild(el('p','note','That screen has the sound, the vibration and the importance for Kcal Lens. Pick a sound there and the next reminder uses it.'));
 window.onSoundPicked=function(n){if(window.toast)toast('Sound: '+n);renderNotif()};
 window.onSoundErr=function(t){if(t&&window.toast)toast(t);renderNotif()};
 C.appendChild(el('p','note','If notifications do not arrive, open Diagnostics below: it names what is blocking them, with a fix button for each line.'));
 var dr=el('div','row');var b1=el('button','btn ghost','Notification settings');b1.onclick=function(){if(AP.openNotifSettings)AP.openNotifSettings();else AP.askNotif()};dr.appendChild(b1);C.appendChild(dr);
 if(dg.exact===false){var be=el('button','btn','Allow exact alarms');be.style.width='100%';be.onclick=function(){if(AP.openExactAlarms)AP.openExactAlarms()};C.appendChild(be)}
 var ta=el('button','btn ghost','Test in 60 seconds (real alarm)');ta.style.marginTop='8px';ta.disabled=!s.allowed;
 ta.onclick=function(){var res={ok:false};try{res=JSON.parse(AP.testAlarm?AP.testAlarm(60):'{}')}catch(e){}
  var m2=$('nmsg');if(m2){m2.className='note'+(res.ok?'':' err');m2.textContent=res.ok?('Set for '+res.secs+' seconds from now'+(res.exact?'. The phone accepted an exact alarm.':'. The phone will place it as close to the time as it allows.')):(res.reason||'Could not set the alarm.')}};
 C.appendChild(ta);
 var tb=el('button','btn ghost','Send a test notification');tb.disabled=!s.allowed;
 tb.onclick=function(){var res={ok:true};try{res=JSON.parse(AP.testNotif())}catch(e){}var m=$('nmsg');if(m){m.className='note'+(res.ok?'':' err');m.textContent=res.reason||(res.ok?'Posted.':'Not posted.')}};
 C.appendChild(tb);
 var msg=el('p','note','');msg.id='nmsg';C.appendChild(msg)}
window.onNotifPerm=function(ok){renderNotif();if(!ok){var m=$('nmsg');if(m){m.textContent='Android did not allow it. ';var b=el('button','chip','Open settings');b.onclick=function(){AP.openSettings()};m.appendChild(b)}}};
renderKey();renderNotif();renderDiag();renderManual();all();upd();
})();
