/* Studio community: accounts, feed, friends, chat (Firebase) */
(function(){
const cfg=window.FIREBASE_CONFIG||{};
const ok=!!(cfg.apiKey&&!/^PASTE/.test(cfg.apiKey));
const C=window.C={ok,ready:false,user:null,me:null,posts:[],fr:[],users:{},mode:'in',chat:null,msgs:[],filter:'All',unsubs:[],err:'',blocked:DB.get('blocked',[]),busy:false};
let F={};
const BASE='https://www.gstatic.com/firebasejs/13.5.1/';
const ERR={'auth/invalid-credential':'Wrong email or password','auth/wrong-password':'Wrong email or password','auth/user-not-found':'No account with that email','auth/email-already-in-use':'That email already has an account','auth/weak-password':'Password needs 6+ characters','auth/invalid-email':'Enter a valid email','auth/network-request-failed':'No internet connection','auth/too-many-requests':'Too many tries, wait a bit','permission-denied':'Not allowed (check Firestore rules)'};
const msg=e=>ERR[e.code&&e.code.replace('firestore/','')]||ERR[e.code]||e.message||'Something went wrong';
const now=t=>{try{return (t&&t.toMillis?t.toMillis():Date.now())}catch{return Date.now()}};
const ago=ms=>{const s=(Date.now()-ms)/1000;if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+'m ago';if(s<86400)return Math.floor(s/3600)+'h ago';return new Date(ms).toLocaleDateString()};
const pidOf=(a,b)=>[a,b].sort().join('_');
const initial=n=>esc((n||'?').trim().charAt(0).toUpperCase()||'?');
function av(uid,name,sz){const u=C.users[uid];const base=`width:${sz}px;height:${sz}px;border-radius:50%;flex:none;overflow:hidden;display:flex;align-items:center;justify-content:center;background:var(--soft);border:2px solid var(--gold);font-weight:700;color:var(--deep)`;return `<div style="${base}">${u&&u.avatar?`<img src="${esc(u.avatar)}" style="width:100%;height:100%;object-fit:cover">`:initial(name)}</div>`}
async function init(){if(!ok)return;
try{const [a,au,fs]=await Promise.all([import(BASE+'firebase-app.js'),import(BASE+'firebase-auth.js'),import(BASE+'firebase-firestore.js')]);F={...a,...au,...fs};
const app=F.initializeApp(cfg);C.auth=F.getAuth(app);C.db=F.getFirestore(app);C.ready=true;F.onAuthStateChanged(C.auth,onAuth)}catch(e){C.err='Could not load Firebase: '+e.message;redraw()}}
function stop(){C.unsubs.forEach(u=>{try{u()}catch{}});C.unsubs=[]}
async function onAuth(u){stop();C.user=u;C.me=null;C.posts=[];C.fr=[];C.chat=null;
if(u){try{const s=await F.getDoc(F.doc(C.db,'users',u.uid));if(s.exists()){C.me=s.data();C.users[u.uid]=C.me}}catch(e){C.err=msg(e)}
if(C.me)listen()}
redraw()}
function listen(){const uid=C.user.uid;
C.unsubs.push(F.onSnapshot(F.query(F.collection(C.db,'posts'),F.orderBy('at','desc'),F.limit(60)),s=>{C.posts=s.docs.map(d=>({id:d.id,...d.data()}));need(C.posts.map(p=>p.uid));drawPosts()},e=>{C.err=msg(e);drawPosts()}));
C.unsubs.push(F.onSnapshot(F.query(F.collection(C.db,'friendships'),F.where('users','array-contains',uid)),s=>{C.fr=s.docs.map(d=>({id:d.id,...d.data()}));need(C.fr.map(f=>other(f)));drawFriends()},e=>{C.err=msg(e);drawFriends()}))}
function need(ids){[...new Set(ids)].forEach(async id=>{if(!id||id in C.users)return;C.users[id]=null;try{const s=await F.getDoc(F.doc(C.db,'users',id));if(s.exists()){C.users[id]=s.data();drawPosts();drawFriends()}}catch{}})}
const other=f=>f.users.find(x=>x!==(C.user&&C.user.uid));
function redraw(){if(['feed','friends'].includes(tab)||tab=='more')render()}
// ---------- UI ----------
function setup(){return `<div class="card"><b>🌍 Community isn't switched on yet</b><p style="color:var(--mute);font-size:14px">Friends, chat and sharing need a free Firebase project. Follow <b>SETUP.md</b>, paste your config into <b>firebase-config.js</b>, upload it, and this tab turns on.</p></div>`}
function authCard(){const up=C.mode=='up';return `<div class="card"><h3 style="margin:0 0 10px;font-family:'Playfair Display',serif;color:var(--deep)">${up?'Create your account':'Sign in'}</h3>
<input id="ae" type="email" placeholder="Email" autocomplete="email"><input id="ap" type="password" placeholder="Password (6+ characters)" style="margin-top:8px" autocomplete="${up?'new-password':'current-password'}">
${up?`<input id="ah" placeholder="Choose a username (letters, numbers, _)" style="margin-top:8px" maxlength="20"><input id="an" placeholder="Display name" value="${esc(profile.name)}" style="margin-top:8px" maxlength="30">`:''}
<div class="row"><button class="btn" id="ago">${up?'Sign up':'Sign in'}</button><button class="btn s" id="asw">${up?'I have an account':'Create account'}</button></div>
${up?'':'<p><a href="#" id="afg" style="color:var(--mute);font-size:13px">Forgot password?</a></p>'}
<p style="color:var(--mute);font-size:12px">By signing up you agree to be kind. Posts are public to other members. Don't post anything harmful, hateful or copyrighted that isn't yours.</p></div>`}
function gate(){if(!ok)return setup();if(C.err&&!C.ready)return `<div class="card">⚠️ ${esc(C.err)}</div>`;if(!C.ready)return '<div class="card empty">Connecting…</div>';if(!C.user)return authCard();if(!C.me)return '<div class="card empty">Loading your profile…</div>';return ''}
function postHtml(p){const mine=C.user&&p.uid==C.user.uid,liked=C.user&&(p.likedBy||[]).includes(C.user.uid);const ty={quote:'💬 Quote',poem:'🪶 Poem',book:'📖 Book'}[p.type]||p.type;
return `<div class="item" style="display:block"><div style="display:flex;gap:10px;align-items:center">${av(p.uid,p.name,40)}<div style="flex:1"><b>${esc(p.name)}</b> <span class="m" style="color:var(--mute);font-size:12px">@${esc(p.handle)} · ${ago(now(p.at))}</span></div><span class="chip">${ty}</span></div>
${p.title?`<div class="t" style="margin-top:10px;font-family:'Playfair Display',serif;font-size:18px">${esc(p.title)}</div>`:''}<div style="white-space:pre-wrap;margin:8px 0;${p.type!='book'?'font-style:italic':''}">${esc(p.text)}</div>${p.author?`<div class="m" style="color:var(--mute)">— ${esc(p.author)}</div>`:''}
<div class="row"><button class="btn s" data-like="${p.id}">${liked?'❤️':'🤍'} ${p.likeCount||0}</button>${mine?`<button class="btn s" data-delp="${p.id}">🗑️</button>`:`<button class="btn s" data-rep="${p.id}">⚑ Report</button><button class="btn s" data-blk="${p.uid}">Block</button>`}</div></div>`}
function visiblePosts(){const fr=new Set(C.fr.filter(f=>f.status=='accepted').map(other));let l=C.posts.filter(p=>!C.blocked.includes(p.uid));
if(C.filter=='Friends')l=l.filter(p=>fr.has(p.uid));if(C.filter=='Mine')l=l.filter(p=>p.uid==C.user.uid);return l}
function drawPosts(){const e=document.getElementById('plist');if(!e)return;const l=visiblePosts();e.innerHTML=(C.err?`<div class="m" style="color:var(--danger)">${esc(C.err)}</div>`:'')+(l.length?l.map(postHtml).join(''):'<div class="empty"><b>🪶</b>No posts yet. Share the first one!</div>');bindPosts()}
function bindPosts(){const q=s=>document.querySelectorAll(s);
q('[data-like]').forEach(b=>b.onclick=async()=>{const p=C.posts.find(x=>x.id==b.dataset.like),has=(p.likedBy||[]).includes(C.user.uid);try{await F.updateDoc(F.doc(C.db,'posts',p.id),{likedBy:has?F.arrayRemove(C.user.uid):F.arrayUnion(C.user.uid),likeCount:F.increment(has?-1:1)})}catch(e){toast(msg(e))}});
q('[data-delp]').forEach(b=>b.onclick=async()=>{if(await dialog({title:'Delete post?',ok:'Delete',cancel:1}))try{await F.deleteDoc(F.doc(C.db,'posts',b.dataset.delp))}catch(e){toast(msg(e))}});
q('[data-rep]').forEach(b=>b.onclick=async()=>{if(!await dialog({title:'Report this post?',text:'We will review posts that are harmful or abusive.',ok:'Report',cancel:1}))return;try{await F.addDoc(F.collection(C.db,'reports'),{postId:b.dataset.rep,by:C.user.uid,at:F.serverTimestamp()});toast('Reported. Thank you')}catch(e){toast(msg(e))}});
q('[data-blk]').forEach(b=>b.onclick=async()=>{if(!await dialog({title:'Block this user?',text:'Their posts will be hidden on this device.',ok:'Block',cancel:1}))return;C.blocked.push(b.dataset.blk);DB.set('blocked',C.blocked);drawPosts();toast('Blocked')})}
V.feed=function(){const g=gate();if(g)return g;
return `<div class="card"><div class="chips">${[['quote','💬 Quote'],['poem','🪶 Poem'],['book','📖 Book']].map(([k,l])=>`<span class="chip ${C.ptype==k||(!C.ptype&&k=='quote')?'on':''}" data-pt="${k}">${l}</span>`).join('')}</div>
<input id="pti" placeholder="Title (poem or book name)" style="margin-bottom:8px" class="${(C.ptype||'quote')=='quote'?'hide':''}"><textarea id="ptx" style="min-height:100px" placeholder="Write something beautiful..." maxlength="3000"></textarea>
<input id="pau" placeholder="Author (optional)" style="margin-top:8px" value=""><div class="row"><button class="btn" id="ppost">Post</button><span class="m" style="color:var(--mute);font-size:12px">Posting as @${esc(C.me.handle)}</span></div></div>
<div class="chips">${['All','Friends','Mine'].map(f=>`<span class="chip ${C.filter==f?'on':''}" data-f="${f}">${f}</span>`).join('')}</div><div class="card" id="plist"></div>`};
function drawFriends(){const e=document.getElementById('flist');if(!e)return;if(C.chat)return;const me=C.user.uid;
const acc=C.fr.filter(f=>f.status=='accepted'),inc=C.fr.filter(f=>f.status=='pending'&&f.requester!=me),out=C.fr.filter(f=>f.status=='pending'&&f.requester==me);
const nm=f=>(f.names&&f.names[other(f)])||'Friend',hd=f=>(f.handles&&f.handles[other(f)])||'';
const row=(f,btns)=>`<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center;flex:1">${av(other(f),nm(f),42)}<div><b>${esc(nm(f))}</b><div class="m" style="color:var(--mute);font-size:12px">@${esc(hd(f))}</div></div></div><div class="row" style="margin:0">${btns}</div></div>`;
e.innerHTML=(inc.length?`<b>Requests</b>${inc.map(f=>row(f,`<button class="btn" data-acc="${f.id}">Accept</button><button class="btn s" data-del="${f.id}">✕</button>`)).join('')}`:'')+
`<b style="display:block;margin-top:6px">Friends (${acc.length})</b>`+(acc.length?acc.map(f=>row(f,`<button class="btn" data-chat="${f.id}">💬 Chat</button><button class="btn s" data-del="${f.id}" title="Unfriend">✕</button>`)).join(''):'<div class="empty">No friends yet. Search a username above.</div>')+
(out.length?`<b style="display:block;margin-top:6px">Sent</b>${out.map(f=>row(f,`<span class="chip">Pending</span><button class="btn s" data-del="${f.id}">Cancel</button>`)).join('')}`:'');
e.querySelectorAll('[data-acc]').forEach(b=>b.onclick=async()=>{try{await F.updateDoc(F.doc(C.db,'friendships',b.dataset.acc),{status:'accepted'});award(10,'New friend 🤝')}catch(x){toast(msg(x))}});
e.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(await dialog({title:'Remove?',ok:'Remove',cancel:1}))try{await F.deleteDoc(F.doc(C.db,'friendships',b.dataset.del))}catch(x){toast(msg(x))}});
e.querySelectorAll('[data-chat]').forEach(b=>b.onclick=()=>openChat(C.fr.find(f=>f.id==b.dataset.chat)))}
function openChat(f){C.chat={pid:f.id,uid:other(f),name:(f.names&&f.names[other(f)])||'Friend'};C.msgs=[];
C.msgUnsub=F.onSnapshot(F.query(F.collection(C.db,'friendships',f.id,'messages'),F.orderBy('at','asc'),F.limitToLast(100)),s=>{C.msgs=s.docs.map(d=>d.data());drawMsgs()},e=>toast(msg(e)));render()}
function closeChat(){if(C.msgUnsub){C.msgUnsub();C.msgUnsub=null}C.chat=null;render()}
function drawMsgs(){const e=document.getElementById('mlist');if(!e)return;e.innerHTML=C.msgs.length?C.msgs.map(m=>`<div class="b ${m.from==C.user.uid?'me':'bot'}">${esc(m.text)}</div>`).join(''):'<div class="empty">Say hi 👋</div>';e.scrollTop=e.scrollHeight}
V.friends=function(){const g=gate();if(g)return g;
if(C.chat)return `<div class="card"><div style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><button class="btn s" id="cback">‹</button>${av(C.chat.uid,C.chat.name,38)}<b>${esc(C.chat.name)}</b></div><div class="chat" id="mlist" style="max-height:52vh"></div><div class="row" style="flex-wrap:nowrap"><input id="mi" placeholder="Message" maxlength="1000"><button class="btn" id="ms">Send</button></div></div>`;
return `<div class="card"><input id="fh" placeholder="Find a friend by @username"><div class="row"><button class="btn" id="fadd">Send request</button></div><p class="m" style="color:var(--mute);font-size:12px;margin:8px 0 0">Your username: <b>@${esc(C.me.handle)}</b></p></div><div class="card" id="flist"></div>`};
// ---------- actions ----------
async function signUp(){const email=$('#ae').value.trim(),pw=$('#ap').value,h=$('#ah').value.trim().toLowerCase().replace(/^@/,''),name=$('#an').value.trim();
if(!/^[a-z0-9_]{3,20}$/.test(h))return toast('Username: 3-20 letters, numbers or _');if(!name)return toast('Enter a display name');
try{const hs=await F.getDoc(F.doc(C.db,'handles',h));if(hs.exists())return toast('That username is taken');
const cr=await F.createUserWithEmailAndPassword(C.auth,email,pw);const uid=cr.user.uid;
const me={name,handle:h,bio:profile.bio||'',avatar:profile.avatar||'',createdAt:F.serverTimestamp()};
try{const b=F.writeBatch(C.db);b.set(F.doc(C.db,'handles',h),{uid});b.set(F.doc(C.db,'users',uid),me);await b.commit()}catch(e){try{await cr.user.delete()}catch{}throw e}
C.me={...me,createdAt:Date.now()};C.users[uid]=C.me;listen();redraw();award(15,'Welcome to the community 🌍')}catch(e){toast(msg(e))}}
async function signIn(){try{await F.signInWithEmailAndPassword(C.auth,$('#ae').value.trim(),$('#ap').value)}catch(e){toast(msg(e))}}
async function sendReq(){const h=$('#fh').value.trim().toLowerCase().replace(/^@/,'');if(!h)return;try{const hs=await F.getDoc(F.doc(C.db,'handles',h));if(!hs.exists())return toast('No user @'+h);const ou=hs.data().uid,me=C.user.uid;if(ou==me)return toast("That's you 🙂");
const pid=pidOf(me,ou);if(C.fr.some(f=>f.id==pid))return toast('Already connected or requested');const os=await F.getDoc(F.doc(C.db,'users',ou));const o=os.data();
await F.setDoc(F.doc(C.db,'friendships',pid),{users:[me,ou].sort(),requester:me,status:'pending',names:{[me]:C.me.name,[ou]:o.name},handles:{[me]:C.me.handle,[ou]:o.handle},at:F.serverTimestamp()});$('#fh').value='';toast('Request sent ✉️')}catch(e){toast(msg(e))}}
async function sendMsg(){const t=$('#mi').value.trim();if(!t)return;$('#mi').value='';try{await F.addDoc(F.collection(C.db,'friendships',C.chat.pid,'messages'),{from:C.user.uid,text:t,at:F.serverTimestamp()})}catch(e){toast(msg(e))}}
async function doPost(){const tx=$('#ptx').value.trim();if(!tx)return toast('Write something first');const type=C.ptype||'quote';
try{await F.addDoc(F.collection(C.db,'posts'),{uid:C.user.uid,name:C.me.name,handle:C.me.handle,type,title:type=='quote'?'':$('#pti').value.trim().slice(0,80),author:$('#pau').value.trim().slice(0,60),text:tx,likeCount:0,likedBy:[],at:F.serverTimestamp()});$('#ptx').value='';$('#pti').value='';$('#pau').value='';award(10,'Shared a post 📝')}catch(e){toast(msg(e))}}
// ---------- bind ----------
function cbind(){
if(tab=='feed'&&!gate()){document.querySelectorAll('[data-pt]').forEach(c=>c.onclick=()=>{C.ptype=c.dataset.pt;render()});document.querySelectorAll('[data-f]').forEach(c=>c.onclick=()=>{C.filter=c.dataset.f;render()});$('#ppost').onclick=doPost;drawPosts()}
if(tab=='friends'&&!gate()){if(C.chat){$('#cback').onclick=closeChat;$('#ms').onclick=sendMsg;$('#mi').onkeydown=e=>e.key=='Enter'&&sendMsg();drawMsgs()}else{$('#fadd').onclick=sendReq;$('#fh').onkeydown=e=>e.key=='Enter'&&sendReq();drawFriends()}}
if((tab=='feed'||tab=='friends')&&ok&&C.ready&&!C.user){$('#asw').onclick=()=>{C.mode=C.mode=='up'?'in':'up';render()};$('#ago').onclick=()=>C.mode=='up'?signUp():signIn();$('#ap').onkeydown=e=>e.key=='Enter'&&$('#ago').click();const fg=$('#afg');if(fg)fg.onclick=async e=>{e.preventDefault();const em=$('#ae').value.trim();if(!em)return toast('Type your email first');try{await F.sendPasswordResetEmail(C.auth,em);toast('Reset email sent')}catch(x){toast(msg(x))}}}
if(tab=='more'){const so=$('#cso');if(so)so.onclick=async()=>{await F.signOut(C.auth);toast('Signed out of community')}}}
const _bind=bind;bind=function(){_bind();cbind()};
const _more=V.more;V.more=function(){return _more()+`<div class="card"><b>🌍 Community account</b><p style="color:var(--mute);font-size:13px">${!ok?'Not set up yet (see SETUP.md).':C.user&&C.me?`Signed in as <b>@${esc(C.me.handle)}</b>`:'Not signed in. Open the Feed tab to sign in.'}</p>${C.user?'<div class="row"><button class="btn s" id="cso">Sign out</button></div>':''}</div>`};
TABS.splice(1,0,['feed','🌍 Feed'],['friends','👥 Friends']);
init();
})();
