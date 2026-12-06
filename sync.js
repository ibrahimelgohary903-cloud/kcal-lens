(function(){
var C=window.MM_CONFIG||{},ON=!!(C.supabaseUrl&&C.anonKey),L=localStorage,AK='mm.auth',BK='mm.state.backup';
var $=function(i){return document.getElementById(i)};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var auth=null;try{auth=JSON.parse(L.getItem(AK))}catch(e){}
var st={mode:'in',msg:'',err:false,sync:'',email:'',busy:false},applying=false,pt=null;
function H(tok){return{'apikey':C.anonKey,'Authorization':'Bearer '+(tok||C.anonKey),'Content-Type':'application/json'}}
function api(path,opt,tok){return fetch(C.supabaseUrl.replace(/\/$/,'')+path,Object.assign({headers:H(tok)},opt||{})).then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t)}catch(e){}if(!r.ok){if(r.status===429||(j&&/rate limit/i.test(j.msg||j.message||''))){var e0=new Error('Too many emails sent right now. Wait an hour and try again.');e0.status=429;throw e0}var m=(j&&(j.msg||j.message||j.error_description||j.error))||('HTTP '+r.status);var e=new Error(m);e.status=r.status;throw e}return j})})}
function save(s){auth=s;if(s)L.setItem(AK,JSON.stringify(s));else L.removeItem(AK)}
function fromSession(j){if(!j||!j.access_token)return null;return{a:j.access_token,r:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000,uid:j.user&&j.user.id,email:(j.user&&j.user.email)||st.email}}
function token(){if(!auth)return Promise.reject(new Error('Not signed in'));if(auth.exp-Date.now()>60000)return Promise.resolve(auth.a);
 return api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:auth.r})}).then(function(j){var s=fromSession(j);if(!s.uid)s.uid=auth.uid;if(!s.email)s.email=auth.email;save(s);return s.a}).catch(function(e){if(e.status===400||e.status===401){save(null);st.sync='';renderAcc()}throw e})}
function pull(){return token().then(function(t){return api('/rest/v1/user_state?select=state,updated_at&user_id=eq.'+auth.uid,{},t)}).then(function(rows){return rows&&rows[0]?rows[0].state:null})}
function push(){if(!auth)return Promise.resolve();return token().then(function(t){var S=Data.get();return api('/rest/v1/user_state?on_conflict=user_id',{method:'POST',headers:Object.assign(H(t),{'Prefer':'resolution=merge-duplicates,return=minimal'}),body:JSON.stringify({user_id:auth.uid,state:S,updated_at:new Date().toISOString()})},t)}).then(function(){st.sync='Synced '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});renderAcc()}).catch(function(e){st.sync='Offline, will sync when connected';renderAcc()})}
function apply(o){applying=true;try{Data.setState(o)}finally{applying=false}if(window.renderToday)renderToday();if(window.goTab)goTab(curTab())}
function curTab(){var b=document.querySelector('#tabbar button.on');return b?b.dataset.t:'today'}
function syncDown(first){return pull().then(function(remote){var local=Data.get();
  if(remote&&(first||(remote.updated||0)>(local.updated||0))){try{L.setItem(BK,JSON.stringify(local))}catch(e){}apply(remote);st.sync='Synced '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});renderAcc();return}
  return push()}).catch(function(e){st.sync='Offline, will sync when connected';renderAcc()})}
Data.subscribe(function(){if(!auth||applying)return;st.sync='Saving...';clearTimeout(pt);pt=setTimeout(push,1500);var x=$('acstate');if(x)x.textContent=st.sync});
function nf(x){return x&&(x.name==='TypeError'||/failed to fetch|network/i.test(x.message))?'Cannot reach the server. You can keep using the app offline.':x.message}
function msg(t,err){st.msg=t;st.err=!!err;renderAcc()}
function busy(b){st.busy=b;renderAcc()}
function done(j,first){var s=fromSession(j);if(!s){return false}save(s);st.msg='';st.mode='in';busy(false);syncDown(first);return true}
function signIn(e,p){busy(true);st.email=e;api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:e,password:p})}).then(function(j){done(j,true)}).catch(function(x){busy(false);msg(/invalid login/i.test(x.message)?'Wrong email or password.':nf(x),1)})}
function signUp(e,p){if(p.length<6){msg('Password must be at least 6 characters.',1);return}busy(true);st.email=e;api('/auth/v1/signup',{method:'POST',body:JSON.stringify({email:e,password:p})}).then(function(j){if(!done(j,true)){st.mode='code';st.codeType='signup';busy(false);msg('We sent a code to '+e+'. Enter it below.')}}).catch(function(x){busy(false);msg(nf(x),1)})}
function recover(e){busy(true);st.email=e;api('/auth/v1/recover',{method:'POST',body:JSON.stringify({email:e})}).then(function(){st.mode='code';st.codeType='recovery';busy(false);msg('If that email has an account, a code is on its way.')}).catch(function(x){busy(false);msg(nf(x),1)})}
function verify(code,np){busy(true);api('/auth/v1/verify',{method:'POST',body:JSON.stringify({type:st.codeType,email:st.email,token:code.trim()})}).then(function(j){var s=fromSession(j);if(!s)throw new Error('Code not accepted');save(s);if(st.codeType==='recovery'){return api('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:np})},s.a)}}).then(function(){st.mode='in';busy(false);msg('');syncDown(true)}).catch(function(x){busy(false);msg(/expired|invalid/i.test(x.message)?'That code is wrong or expired.':x.message,1)})}
function signOut(){var go=function(){var t=auth&&auth.a;save(null);st.sync='';try{L.removeItem(BK)}catch(e){}applying=true;Data.reset();applying=false;if(window.renderToday)renderToday();msg('');if(window.goTab)goTab('profile')};
 (auth?push():Promise.resolve()).then(function(){if(auth)return api('/auth/v1/logout',{method:'POST'},auth.a).catch(function(){})}).then(go,go)}
function field(type,ph,val){var i=el('input');i.type=type;i.placeholder=ph;i.value=val||'';i.autocomplete='off';if(type==='email')i.inputMode='email';return i}
function renderAcc(){var C2=$('acard');if(!C2)return;C2.innerHTML='';C2.appendChild(el('h2',null,'Account'));
 if(!ON){C2.appendChild(el('p','note','Your data is saved on this phone. Online accounts are not turned on in this build yet.'));return}
 if(auth){C2.appendChild(el('div',null,auth.email||'Signed in'));var s=el('div','note',st.sync||'Signed in');s.id='acstate';C2.appendChild(s);C2.appendChild(el('p','note','Your meals, profile and weight are saved to your account and open on any phone you sign in on.'));var r=el('div','row');var b1=el('button','btn ghost','Sync now');b1.onclick=function(){st.sync='Syncing...';renderAcc();syncDown(false)};var b2=el('button','btn ghost','Sign out');b2.onclick=function(){if(b2.dataset.arm){signOut()}else{b2.dataset.arm='1';b2.textContent='Tap again: data leaves this phone';setTimeout(function(){b2.dataset.arm='';b2.textContent='Sign out'},4000)}};r.appendChild(b1);r.appendChild(b2);C2.appendChild(r);if(st.msg)C2.appendChild(el('p','note'+(st.err?' err':''),st.msg));return}
 var em=field('email','Email',st.email),pw,cd,np;
 if(st.mode==='in'){C2.appendChild(el('p','note','Sign in to keep your data on every phone. Or use the app without an account, data stays on this phone.'));C2.appendChild(em);pw=field('password','Password');C2.appendChild(pw);
  var r2=el('div','row');var si=el('button','btn','Sign in'),su=el('button','btn ghost','Create account');si.disabled=su.disabled=st.busy;si.onclick=function(){st.email=em.value.trim();if(!st.email||!pw.value){msg('Enter email and password.',1);return}signIn(st.email,pw.value)};su.onclick=function(){st.email=em.value.trim();if(!st.email||!pw.value){msg('Enter email and password.',1);return}signUp(st.email,pw.value)};r2.appendChild(si);r2.appendChild(su);C2.appendChild(r2);
  var fp=el('button','chip','Forgot password');fp.onclick=function(){st.email=em.value.trim();st.mode='reset';st.msg='';renderAcc()};C2.appendChild(fp)}
 else if(st.mode==='reset'){C2.appendChild(el('p','note','Enter your email and we will send a 6 digit code.'));C2.appendChild(em);var r3=el('div','row');var sd=el('button','btn','Send code');sd.disabled=st.busy;sd.onclick=function(){st.email=em.value.trim();if(!st.email){msg('Enter your email.',1);return}recover(st.email)};var bk=el('button','btn ghost','Back');bk.onclick=function(){st.mode='in';st.msg='';renderAcc()};r3.appendChild(sd);r3.appendChild(bk);C2.appendChild(r3)}
 else{C2.appendChild(el('p','note','Code sent to '+st.email));cd=field('text','6 digit code');cd.inputMode='numeric';C2.appendChild(cd);if(st.codeType==='recovery'){np=field('password','New password');C2.appendChild(np)}var r4=el('div','row');var ok=el('button','btn','Confirm');ok.disabled=st.busy;ok.onclick=function(){if(!cd.value.trim()){msg('Enter the code.',1);return}if(np&&np.value.length<6){msg('Password must be at least 6 characters.',1);return}verify(cd.value,np&&np.value)};var bk2=el('button','btn ghost','Back');bk2.onclick=function(){st.mode='in';st.msg='';renderAcc()};r4.appendChild(ok);r4.appendChild(bk2);C2.appendChild(r4)}
 if(st.msg)C2.appendChild(el('p','note'+(st.err?' err':''),st.msg))}
renderAcc();
if(ON&&auth)syncDown(false);
/* nudge on Today when signed out */
window.__acct=function(){return{on:ON,signed:!!auth}};
window.__acctEmail=function(){try{return (auth&&auth.email)||st.email||''}catch(e){return ''}};
})();
