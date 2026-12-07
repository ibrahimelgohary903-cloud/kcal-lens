/* Kcal Lens units, 2.0.8.
   Grams stay the truth for every food. This file says which unit a food is actually eaten in,
   how many grams one unit weighs, and how to say a count in Arabic: 1, 2, 3 to 10, 11 and up.
   No setting anywhere: the unit comes from the food itself. */
window.KU=(function(){
 var K={
  egg:['بيضة','بيضتين','بيضات','بيضة','egg','eggs'],
  piece:['حبة','حبتين','حبات','حبة','piece','pieces'],
  slice:['شريحة','شريحتين','شرائح','شريحة','slice','slices'],
  loaf:['رغيف','رغيفين','أرغفة','رغيف','loaf','loaves'],
  roll:['رغيف صغير','رغيفين صغيرين','أرغفة صغيرة','رغيف صغير','roll','rolls'],
  cup:['كوباية','كوبايتين','كوبايات','كوباية','cup','cups'],
  glass:['كوباية','كوبايتين','كوبايات','كوباية','glass','glasses'],
  spoon:['معلقة','معلقتين','معالق','معلقة','spoon','spoons'],
  handful:['حفنة','حفنتين','حفنات','حفنة','handful','handfuls'],
  plate:['طبق','طبقين','أطباق','طبق','plate','plates'],
  bowl:['سلطانية','سلطانيتين','سلطانيات','سلطانية','bowl','bowls'],
  can:['علبة','علبتين','علب','علبة','can','cans'],
  bottle:['إزازة','إزازتين','إزاز','إزازة','bottle','bottles'],
  sandwich:['ساندوتش','ساندوتشين','ساندوتشات','ساندوتش','sandwich','sandwiches'],
  triangle:['مثلث','مثلثين','مثلثات','مثلث','triangle','triangles'],
  pack:['باكو','باكويتين','باكوات','باكو','pack','packs'],
  bar:['قطعة','قطعتين','قطع','قطعة','bar','bars'],
  fruit:['حبة','حبتين','حبات','حبة','fruit','fruits'],
  portion:['حصة','حصتين','حصص','حصة','portion','portions'],
  scoop:['مغرفة','مغرفتين','مغارف','مغرفة','scoop','scoops'],
  fillet:['فيليه','فيليه','فيليه','فيليه','fillet','fillets'],
  steak:['ستيك','ستيك','ستيك','ستيك','steak','steaks'],
  breast:['صدر','صدرين','صدور','صدر','breast','breasts'],
  fish:['سمكة','سمكتين','سمكات','سمكة','fish','fish'],
  clove:['فص','فصين','فصوص','فص','clove','cloves'],
  kernel:['حبة','حبتين','حبات','حبة','kernel','kernels'],
  link:['قطعة','قطعتين','قطع','قطعة','link','links'],
  patty:['قرص','قرصين','أقراص','قرص','patty','patties'],
  cookie:['بسكويتة','بسكويتتين','بسكويتات','بسكويتة','cookie','cookies'],
  cracker:['بسكويتة','بسكويتتين','بسكويتات','بسكويتة','cracker','crackers'],
  item:['حبة','حبتين','حبات','حبة','item','items'],
  tub:['علبة','علبتين','علب','علبة','tub','tubs'],
  stick:['أصبع','أصبعين','أصابع','أصبع','stick','sticks']
 };
 /* serving names, in the order they must be tested. Anything not listed is weighed. */
 var M=[['egg','egg'],['slice','slice'],['loaf','loaf'],['roll','roll'],['cup','cup'],['glass','glass'],
  ['tbsp','spoon'],['tablespoon','spoon'],['tsp','spoon'],['teaspoon','spoon'],['handful','handful'],
  ['plate','plate'],['bowl','bowl'],['can','can'],['bottle','bottle'],['sandwich','sandwich'],
  ['triangle','triangle'],['pack','pack'],['bag','pack'],['box','pack'],['bar','bar'],['stick','stick'],
  ['kernel','kernel'],['link','link'],['patty','patty'],['cookie','cookie'],['cracker','cracker'],
  ['clove','clove'],['scoop','scoop'],['fillet','fillet'],['steak','steak'],['breast','breast'],
  ['fish','fish'],['item','item'],['tub','tub'],['sausage','piece'],['pigeon','piece'],['ear','piece'],
  ['fruit','fruit'],['apple','fruit'],['banana','fruit'],['orange','fruit'],['pear','fruit'],
  ['peach','fruit'],['potato','fruit'],['fig','fruit'],['date','fruit'],['watermelon','fruit'],
  ['mango','fruit'],['guava','fruit'],['pomegranate','fruit'],['piece','piece'],
  ['portion','portion'],['serving','portion'],['unit','portion'],
  ['spoon','spoon'],['small','piece'],['medium','piece'],['large','piece'],['leaf','piece'],
  ['strip','piece'],['chips','piece'],['block','piece'],['cake','piece'],['biscuit','piece'],
  ['frankfurter','piece'],['drumstick','piece'],['container','pack'],['package','pack']];
 function lang(){try{return String((window.__L&&window.__L())||document.documentElement.lang||'en').indexOf('ar')===0?'ar':'en'}catch(e){return 'en'}}
 /* which unit kind a serving name means, or '' when the food is weighed */
 function kind(u){
  var s=String(u||'').toLowerCase().replace(/\s+/g,' ').trim();
  if(!s)return '';
  if(/^(oz|fl oz|g|ml|100 g|100 ml|gram|grams|milliliter|millilitre)$/.test(s))return '';
  if(/\boz\b/.test(s)&&!/fl oz/.test(s))return '';
  for(var i=0;i<M.length;i++)if(s.indexOf(M[i][0])===0)return M[i][1];
  return '';
 }
 function word(k,n){
  var w=K[k];if(!w)return '';
  if(lang()==='en')return n===1?w[4]:w[5];
  if(n===1)return w[0];
  if(n===2)return w[1];
  if(n>=3&&n<=10)return w[2];
  return w[3];
 }
 function phrase(n,k){return n+' '+word(k,n)}
 function unitLabel(k){var w=K[k];if(!w)return '';return lang()==='en'?w[5]:w[0]}
 function gtxt(g,liq){return g+' '+(lang()==='ar'?(liq?'مل':'جم'):(liq?'ml':'g'))}
 /* the unit of a food object, or null when it is eaten by weight */
 function of(f){
  if(!f)return null;
  var k=f.uk||kind(f.unitName),g=Number(f.ug||f.unit||0);
  if(!k||!K[k]||!(g>0))return null;
  return {k:k,g:g};
 }
 function nz(s){return String(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/\s+/g,' ').trim()}
 /* the database value wins over any guess: find the row for a name the model returned */
 function find(ar,en){
  var A=window.KCAL_ALL||[],a=nz(ar),e=String(en||'').toLowerCase().trim(),i,r,k;
  if(a)for(i=0;i<A.length;i++){if(A[i][0]&&nz(A[i][0])===a){k=kind(A[i][7]);if(k&&A[i][6]>0)return {k:k,g:A[i][6]}}}
  if(e)for(i=0;i<A.length;i++){if(String(A[i][1]||'').toLowerCase().trim()===e){k=kind(A[i][7]);if(k&&A[i][6]>0)return {k:k,g:A[i][6]}}}
  if(a&&a.length>=4)for(i=0;i<A.length;i++){r=nz(A[i][0]);if(r&&(r.indexOf(a)===0||a.indexOf(r)===0)&&Math.min(r.length,a.length)>=4){k=kind(A[i][7]);if(k&&A[i][6]>0)return {k:k,g:A[i][6]}}}
  return null;
 }
 return {kind:kind,word:word,unitLabel:unitLabel,phrase:phrase,gtxt:gtxt,of:of,find:find,lang:lang};
})();
