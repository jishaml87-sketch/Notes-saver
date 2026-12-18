/* Studio community: accounts, feed, friends, chat, Sunday portal (Firebase) */
(function(){
const cfg=window.FIREBASE_CONFIG||{};
const ok=!!(cfg.apiKey&&!/^PASTE/.test(cfg.apiKey));
const NAME_DAYS=12,HANDLE_DAYS=30,SUN_FROM=6,SUN_TO=20;
const C=window.C={ok,ready:false,user:null,me:null,posts:[],fr:[],users:{},mode:'in',chat:null,msgs:[],filter:'All',unsubs:[],err:'',blocked:DB.get('blocked',[]),lb:null,res:[],nicks:{},gres:[]};
let F={};
const BASE=window.FIREBASE_BASE||'https://www.gstatic.com/firebasejs/13.5.1/';
const ERR={'auth/invalid-credential':'Wrong email or password','auth/wrong-password':'Wrong email or password','auth/user-not-found':'No account with that email','auth/email-already-in-use':'That email already has an account','auth/weak-password':'Password needs 6+ characters','auth/invalid-email':'Enter a valid email','auth/network-request-failed':'No internet connection','auth/too-many-requests':'Too many tries, wait a bit','permission-denied':'Not allowed right now (check the rules)'};
const msg=e=>ERR[e&&e.code&&e.code.replace('firestore/','')]||ERR[e&&e.code]||(e&&e.message)||'Something went wrong';
const ms=t=>{try{return t&&t.toMillis?t.toMillis():(typeof t=='number'?t:Date.now())}catch{return Date.now()}};
const ago=m=>{const s=(Date.now()-m)/1000;if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+'m ago';if(s<86400)return Math.floor(s/3600)+'h ago';return new Date(m).toLocaleDateString()};
const ICON={like:'<svg viewBox="0 0 24 24" class="ic"><path d="M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z"/><path d="M19.2 1.8v3.2M17.6 3.4h3.2" class="sp"/></svg>',cm:'<svg viewBox="0 0 24 24" class="ic"><path d="M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-8l-5 4v-4H4A1.5 1.5 0 0 1 2.5 15V6A1.5 1.5 0 0 1 4 4.5z"/><path d="M7 9h10M7 12.2h6" class="sp"/></svg>',sv:'<svg viewBox="0 0 24 24" class="ic"><path d="M6.5 2.8h11a1 1 0 0 1 1 1V21l-6.5-4-6.5 4V3.8a1 1 0 0 1 1-1z"/><path d="M12 6.6l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" class="sp"/></svg>',sh:'<svg viewBox="0 0 24 24" class="ic"><path d="M21.5 2.5L2.8 10l7.3 2.6 2.7 7.4z"/><path d="M10.1 12.6l11.4-10.1" class="sp"/></svg>'};
C.ICON=ICON;
const lk=t=>String(t).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" style="color:inherit;text-decoration:underline;word-break:break-all">$1</a>');C.lk=lk;
const findPost=id=>C.posts.find(x=>x.id==id)||(C.extra||[]).find(x=>x.id==id);
const pidOf=(a,b)=>[a,b].sort().join('_');
const initial=n=>esc((n||'?').trim().charAt(0).toUpperCase()||'?');
const other=f=>f.users.find(x=>x!==(C.user&&C.user.uid));
const uName=(uid,fb)=>(C.users[uid]&&C.users[uid].name)||fb||'User';
const nick=uid=>(C.nicks&&C.nicks[uid])||'';
const disp=(uid,fb)=>nick(uid)||uName(uid,fb);
const uHandle=(uid,fb)=>(C.users[uid]&&C.users[uid].handle)||fb||'';
function av(uid,name,sz){const u=C.users[uid];return `<div style="width:${sz}px;height:${sz}px;border-radius:50%;flex:none;overflow:hidden;display:flex;align-items:center;justify-content:center;background:var(--soft);border:2px solid var(--gold);font-weight:700;color:var(--deep)">${u&&u.avatar?`<img src="${esc(u.avatar)}" style="width:100%;height:100%;object-fit:cover">`:initial(name)}</div>`}
const COVERS=[['Sunrise','#FFE29F,#FFA99F'],['Ocean','#89F7FE,#66A6FF'],['Forest','#C1E1C1,#5D9C59'],['Lavender','#E0C3FC,#8EC5FC'],['Rose','#FBC2EB,#A6C1EE'],['Night','#2C3E50,#4CA1AF'],['Gold','#F6E27A,#C9A227'],['Peach','#FFDDD2,#F4A261']];
const STICKERS=['🌙','⭐','✨','🌸','🍃','🔥','💎','👑','📚','🪶','🎨','💡','🎧','☕','🦋','🌈','❤️','🌟','🍀','🕊️','🏆','🎯','🌻','🪐'];
function coverHtml(c,h){c=c||{kind:'grad',id:6,stickers:[]};const bg=c.kind=='img'&&c.src?`background:url(${esc(c.src)}) center/cover`:`background:linear-gradient(135deg,${(COVERS[c.id]||COVERS[6])[1]})`;
return `<div style="position:relative;height:${h}px;border-radius:16px;overflow:hidden;${bg}">${(c.stickers||[]).map(s=>`<span style="position:absolute;left:${s.x}%;top:${s.y}%;font-size:${Math.round(h/4.2)}px;transform:translate(-50%,-50%);line-height:1">${esc(s.e)}</span>`).join('')}</div>`}
function sunOpen(d=new Date()){return d.getDay()==0&&d.getHours()>=SUN_FROM&&d.getHours()<SUN_TO}
function nextOpen(d=new Date()){const n=new Date(d);n.setHours(SUN_FROM,0,0,0);n.setDate(n.getDate()+(7-n.getDay())%7);if(n<=d)n.setDate(n.getDate()+7);return n}
function resize(file,w,h,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),k=Math.max(w/im.width,h/im.height),sw=w/k,sh=h/k;x.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,0,0,w,h);cb(c.toDataURL('image/jpeg',.72))};im.src=r.result};r.readAsDataURL(file)}
function modal(html,onClose){const ov=$('#ov');$('#dlg').innerHTML=html;ov.classList.add('show');const close=()=>{ov.classList.remove('show');window._dc=null;onClose&&onClose()};window._dc=close;return close}
// ---------- init ----------
async function init(){if(!ok)return;
try{const [a,au,fs]=await Promise.all([import(BASE+'firebase-app.js'),import(BASE+'firebase-auth.js'),import(BASE+'firebase-firestore.js')]);F={...a,...au,...fs};
const app=F.initializeApp(cfg);C.auth=F.getAuth(app);C.db=F.getFirestore(app);C.ready=true;F.onAuthStateChanged(C.auth,onAuth)}catch(e){C.err='Could not load Firebase: '+e.message;redraw()}}
function stop(){C.unsubs.forEach(u=>{try{u()}catch{}});C.unsubs=[]}
async function onAuth(u){stop();C.user=u;C.me=null;C.posts=[];C.fr=[];C.chat=null;C.lb=null;
if(u){try{const s=await F.getDoc(F.doc(C.db,'users',u.uid));if(s.exists()){C.me=s.data();C.users[u.uid]=C.me}}catch(e){C.err=msg(e)}
try{const ps=await F.getDoc(F.doc(C.db,'private',u.uid));C.nicks=ps.exists()?(ps.data().nicks||{}):{}}catch{C.nicks={}}
if(C.me){listen();syncXp()}}else C.nicks={};
redraw()}
function listen(){const uid=C.user.uid;
C.unsubs.push(F.onSnapshot(F.query(F.collection(C.db,'posts'),F.orderBy('at','desc'),F.limit(60)),s=>{C.posts=s.docs.map(d=>({id:d.id,...d.data()}));need(C.posts.map(p=>p.uid));drawPosts()},e=>{C.err=msg(e);drawPosts()}));
C.unsubs.push(F.onSnapshot(F.query(F.collection(C.db,'friendships'),F.where('users','array-contains',uid)),s=>{C.fr=s.docs.map(d=>({id:d.id,...d.data()})).filter(f=>!(f.status=='pending'&&f.requester!=C.user.uid&&C.blocked.includes(other(f))));need(C.fr.map(other));drawFriends();drawResults();const gp=document.getElementById('gsr');if(gp&&gp.style.display=='block')gsDraw()},e=>{C.err=msg(e);drawFriends()}))}
function need(ids){[...new Set(ids)].forEach(async id=>{if(!id||id in C.users)return;C.users[id]=null;try{const s=await F.getDoc(F.doc(C.db,'users',id));if(s.exists()){C.users[id]=s.data();drawPosts();drawFriends();drawResults()}}catch{}})}
function redraw(){if(['feed','friends','sunday','more'].includes(tab))render()}
let xt;function syncXp(){clearTimeout(xt);xt=setTimeout(async()=>{if(!C.user||!C.me)return;if(xp>(C.me.xp||0)){try{await F.updateDoc(F.doc(C.db,'users',C.user.uid),{xp});C.me.xp=xp}catch{}}},3000)}
// ---------- views ----------
function setup(){return `<div class="card"><b>🌍 Community isn't switched on yet</b><p style="color:var(--mute);font-size:14px">Friends, chat, sharing and the Sunday portal need a free Firebase project. Follow <b>SETUP.md</b>, paste your config into <b>firebase-config.js</b>, upload it, and this tab turns on.</p></div>`}
const RULES=[['Be kind','No hate, bullying, threats or harassment.'],['Keep it clean','No sexual, violent or illegal content.'],['Share honestly','Post your own words, or credit the author. No copying whole books or paid work.'],['No spam or fakes','No ads, repeat posts or pretending to be someone else.'],['Names','You can change your display name once every '+NAME_DAYS+' days and your @username once every '+HANDLE_DAYS+' days. Your photo can change any time.'],['Sunday portal','Opens every Sunday, '+SUN_FROM+':00 AM to '+(SUN_TO-12)+':00 PM. Top XP members are shown. Fair play only; cheating means removal.'],['Reports','Reported posts are reviewed. We may remove content or accounts that break these rules.']];
function showRules(){const c=modal(`<h3>📜 Community rules</h3><div style="max-height:55vh;overflow:auto;font-size:14px">${RULES.map((r,i)=>`<p style="margin:0 0 10px"><b>${i+1}. ${r[0]}.</b> ${r[1]}</p>`).join('')}</div><div class="row"><button class="btn" id="rk">Got it</button></div>`);$('#rk').onclick=c}
function authCard(){const up=C.mode=='up';return `<div class="card"><h3 style="margin:0 0 10px;font-family:'Playfair Display',serif;color:var(--deep)">${up?'Create your account':'Sign in'}</h3>
<input id="ae" type="email" placeholder="Email" autocomplete="email"><input id="ap" type="password" placeholder="Password (6+ characters)" style="margin-top:8px" autocomplete="${up?'new-password':'current-password'}">
${up?`<input id="ah" placeholder="Choose a username (letters, numbers, _)" style="margin-top:8px" maxlength="20"><input id="an" placeholder="Display name" value="${esc(profile.name)}" style="margin-top:8px" maxlength="30"><label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-size:13px"><input type="checkbox" id="ag" style="width:20px;height:20px"> I agree to the <a href="#" id="arl" style="color:var(--deep)">community rules</a></label>`:''}
<div class="row"><button class="btn" id="ago">${up?'Sign up':'Sign in'}</button><button class="btn s" id="asw">${up?'I have an account':'Create account'}</button></div>
${up?'':'<p><a href="#" id="afg" style="color:var(--mute);font-size:13px">Forgot password?</a></p>'}</div>`}
function gateHtml(){if(!ok)return setup();if(C.err&&!C.ready)return `<div class="card">⚠️ ${esc(C.err)}</div>`;if(!C.ready)return '<div class="card empty">Connecting…</div>';if(!C.user)return authCard();if(!C.me)return '<div class="card empty">Loading your profile…</div>';return ''}
function postHtml(p){const mine=C.user&&p.uid==C.user.uid,liked=C.user&&(p.likedBy||[]).includes(C.user.uid);const ty={quote:'💬 Quote',poem:'🪶 Poem',book:'📖 Book'}[p.type]||p.type;
return `<div class="item" style="display:block"><div style="display:flex;gap:10px;align-items:center"><span data-vp="${p.uid}" style="cursor:pointer">${av(p.uid,uName(p.uid,p.name),40)}</span><div style="flex:1"><b>${esc(disp(p.uid,p.name))}</b> <span style="color:var(--mute);font-size:12px">@${esc(uHandle(p.uid,p.handle))} · ${ago(ms(p.at))}</span></div><span class="chip">${ty}</span></div>
${p.title?`<div class="t" style="margin-top:10px;font-family:'Playfair Display',serif;font-size:18px">${esc(p.title)}</div>`:''}<div style="white-space:pre-wrap;margin:8px 0;${p.type!='book'?'font-style:italic':''}">${esc(p.text)}</div>${p.author?`<div style="color:var(--mute)">— ${esc(p.author)}</div>`:''}${p.img?`<img src="${esc(p.img)}" alt="photo" data-zp="${p.id}" style="width:100%;border-radius:14px;margin:8px 0;display:block;cursor:zoom-in">`:''}
<div class="pbar"><button class="act ${liked?'on':''}" data-like="${p.id}">${ICON.like}<span>${p.likeCount||0}</span></button><button class="act" data-cm="${p.id}">${ICON.cm}<span>${p.commentCount||0}</span></button><button class="act ${C.saved&&C.saved.has(p.id)?'on':''}" data-sv="${p.id}">${ICON.sv}<span>${C.saved&&C.saved.has(p.id)?'Saved':'Save'}</span></button><button class="act" data-sh="${p.id}">${ICON.sh}<span>Share</span></button></div>
<div class="row" style="margin-top:6px">${mine?`<button class="btn s" data-delp="${p.id}" style="padding:6px 12px;font-size:12px">🗑️ Delete</button>`:`<button class="btn s" data-rep="${p.id}" style="padding:6px 12px;font-size:12px">⚑ Report</button><button class="btn s" data-blk="${p.uid}" style="padding:6px 12px;font-size:12px">Block</button>`}</div></div></div>`}
function visiblePosts(){const fr=new Set(C.fr.filter(f=>f.status=='accepted').map(other));let l=C.posts.filter(p=>!C.blocked.includes(p.uid));if(C.filter=='Friends')l=l.filter(p=>fr.has(p.uid));if(C.filter=='Following'){const fo=C.fol||new Set();l=l.filter(p=>fo.has(p.uid))}if(C.filter=='Mine')l=l.filter(p=>p.uid==C.user.uid);if(C.filter=='Saved'){const ids=C.saved||new Set(),m=new Map();[...C.posts,...(C.extra||[])].forEach(p=>m.set(p.id,p));l=[...ids].map(id=>m.get(id)).filter(p=>p&&!C.blocked.includes(p.uid))}return l}
function drawPosts(){const e=document.getElementById('plist');if(!e)return;const l=visiblePosts();e.innerHTML=(C.err?`<div style="color:var(--danger)">${esc(C.err)}</div>`:'')+(l.length?l.map(postHtml).join(''):'<div class="empty"><b>🪶</b>No posts yet. Share the first one!</div>');bindPosts(e)}
function burst2(b){for(let i=0;i<7;i++){const s=document.createElement('i');s.className='bst';s.textContent=i%2?'✨':'💗';s.style.setProperty('--a',(i*51)+'deg');b.appendChild(s);setTimeout(()=>s.remove(),750)}}
function bindPosts(e){const q=s=>e.querySelectorAll(s);
q('[data-vp]').forEach(b=>b.onclick=()=>viewProfile(b.dataset.vp));
q('[data-zp]').forEach(b=>b.onclick=()=>{const p=findPost(b.dataset.zp);if(!p||!p.img)return;const z=modal(`<div class="fsm" style="justify-content:center"><img src="${esc(p.img)}" alt="" style="width:100%;max-height:82vh;object-fit:contain;display:block"><div class="row" style="justify-content:center;margin-top:14px"><button class="btn s" id="zpx">Close</button></div></div>`);$('#zpx').onclick=z});
q('[data-like]').forEach(b=>b.onclick=async()=>{const p=findPost(b.dataset.like),has=(p.likedBy||[]).includes(C.user.uid);if(!has)burst2(b);try{await F.updateDoc(F.doc(C.db,'posts',p.id),{likedBy:has?F.arrayRemove(C.user.uid):F.arrayUnion(C.user.uid),likeCount:F.increment(has?-1:1)})}catch(x){toast(msg(x))}});
q('[data-cm]').forEach(b=>b.onclick=()=>C.openComments&&C.openComments(b.dataset.cm));
q('[data-sv]').forEach(b=>b.onclick=()=>C.toggleSave&&C.toggleSave(b.dataset.sv));
q('[data-sh]').forEach(b=>b.onclick=()=>C.sharePost&&C.sharePost(b.dataset.sh));
q('[data-delp]').forEach(b=>b.onclick=async()=>{if(await dialog({title:'Delete post?',ok:'Delete',cancel:1}))try{await F.deleteDoc(F.doc(C.db,'posts',b.dataset.delp))}catch(x){toast(msg(x))}});
q('[data-rep]').forEach(b=>b.onclick=async()=>{if(!await dialog({title:'Report this post?',text:'Reported posts are reviewed.',ok:'Report',cancel:1}))return;try{await F.setDoc(F.doc(C.db,'reports',b.dataset.rep+'_'+C.user.uid),{postId:b.dataset.rep,by:C.user.uid,at:F.serverTimestamp()});toast('Reported. Thank you')}catch(x){toast(x&&x.code=='permission-denied'?'You already reported this':msg(x))}});
q('[data-blk]').forEach(b=>b.onclick=async()=>{if(!await dialog({title:'Block this user?',text:'Their posts will be hidden on this device.',ok:'Block',cancel:1}))return;C.blocked.push(b.dataset.blk);DB.set('blocked',C.blocked);drawPosts();toast('Blocked')})}
V.feed=function(){const g=gateHtml();if(g)return g;const pt=C.ptype||'quote';
return `<div class="card"><div class="chips">${[['quote','💬 Quote'],['poem','🪶 Poem'],['book','📖 Book']].map(([k,l])=>`<span class="chip ${pt==k?'on':''}" data-pt="${k}">${l}</span>`).join('')}</div>
<input id="pti" placeholder="Title (poem or book name)" style="margin-bottom:8px" class="${pt=='quote'?'hide':''}"><textarea id="ptx" style="min-height:100px" placeholder="Write something beautiful..." maxlength="3000"></textarea>
<input id="pau" placeholder="Author (optional)" style="margin-top:8px"><div class="row" style="align-items:center"><button class="btn s" id="ppic">📷 Add photo</button><span id="ppv"></span></div><div class="row"><button class="btn" id="ppost">Post</button><span style="color:var(--mute);font-size:12px">Posting as @${esc(C.me.handle)}</span></div></div>
<div class="chips">${['All','Friends','Following','Mine','Saved'].map(f=>`<span class="chip ${C.filter==f?'on':''}" data-f="${f}">${f=='Saved'?'🔖 Saved':f}</span>`).join('')}</div><div class="card" id="plist"></div>`};
// ---- friends
function relation(uid){const f=C.fr.find(x=>x.id==pidOf(C.user.uid,uid));return f?(f.status=='accepted'?'friend':f.requester==C.user.uid?'sent':'incoming'):'none'}
function drawResults(){const e=document.getElementById('fres');if(!e)return;e.innerHTML=C.res.map(u=>{const r=relation(u.uid);return `<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center;flex:1;cursor:pointer" data-vp="${u.uid}">${av(u.uid,u.name,40)}<div><b>${esc(disp(u.uid,u.name))}</b><div style="color:var(--mute);font-size:12px">@${esc(u.handle)}</div></div></div>${resBtn(u,r)}</div>`}).join('');
bindRes(e)}
let st;function liveSearch(q){clearTimeout(st);q=q.trim().toLowerCase().replace(/^@/,'');if(q.length<2){C.res=[];drawResults();return}
st=setTimeout(async()=>{try{const s=await F.getDocs(F.query(F.collection(C.db,'users'),F.where('handle','>=',q),F.where('handle','<=',q+'\uf8ff'),F.limit(8)));C.res=s.docs.map(d=>({uid:d.id,...d.data()})).filter(u=>u.uid!=C.user.uid);C.res.forEach(u=>C.users[u.uid]=u);drawResults();if(!C.res.length&&document.getElementById('fres'))document.getElementById('fres').innerHTML='<div class="empty" style="padding:10px">No one found</div>'}catch(e){toast(msg(e))}},300)}
function drawFriends(){const e=document.getElementById('flist');if(!e||C.chat)return;const me=C.user.uid;
const acc=C.fr.filter(f=>f.status=='accepted'),inc=C.fr.filter(f=>f.status=='pending'&&f.requester!=me),out=C.fr.filter(f=>f.status=='pending'&&f.requester==me);
const nm=f=>disp(other(f),f.names&&f.names[other(f)]),real=f=>nick(other(f))?' · '+uName(other(f),f.names&&f.names[other(f)]):'',hd=f=>uHandle(other(f),f.handles&&f.handles[other(f)]);
const rowF=f=>`<div class="item" data-chat="${f.id}" style="align-items:center;cursor:pointer;gap:10px"><span data-vp="${other(f)}" style="flex:none">${av(other(f),nm(f),46)}</span><div style="flex:1;min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(nm(f))}</b><div style="color:var(--mute);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">@${esc(hd(f))}${esc(real(f))}</div></div><span class="ubw" data-ub="${f.id}"></span><span style="color:var(--mute);font-size:20px;flex:none">›</span></div>`;
const row=(f,btns)=>`<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center;flex:1;cursor:pointer" data-vp="${other(f)}">${av(other(f),nm(f),42)}<div><b>${esc(nm(f))}</b><div style="color:var(--mute);font-size:12px">@${esc(hd(f))}${esc(real(f))}</div></div></div><div class="row" style="margin:0">${btns}</div></div>`;
e.innerHTML=(inc.length?`<b>Requests (${inc.length})</b>${inc.map(f=>row(f,`<button class="btn" data-acc="${f.id}">Accept</button><button class="btn s" data-del="${f.id}">✕</button>`)).join('')}`:'')+
`<b style="display:block;margin-top:6px">Friends (${acc.length})</b>`+(acc.length?acc.map(rowF).join(''):'<div class="empty">No friends yet. Search a username above.</div>')+
(out.length?`<b style="display:block;margin-top:6px">Sent</b>${out.map(f=>row(f,`<span class="chip">Pending</span><button class="btn s" data-del="${f.id}">Cancel</button>`)).join('')}`:'');
e.querySelectorAll('[data-vp]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();viewProfile(b.dataset.vp)});
e.querySelectorAll('[data-acc]').forEach(b=>b.onclick=async()=>{try{await F.updateDoc(F.doc(C.db,'friendships',b.dataset.acc),{status:'accepted'});award(10,'New friend 🤝')}catch(x){toast(msg(x))}});
e.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{if(await dialog({title:'Remove?',ok:'Remove',cancel:1}))try{await F.deleteDoc(F.doc(C.db,'friendships',b.dataset.del))}catch(x){toast(msg(x))}});
e.querySelectorAll('[data-chat]').forEach(b=>b.onclick=ev=>{if(ev.target.closest('button,[data-vp]'))return;openChat(C.fr.find(f=>f.id==b.dataset.chat))});e.querySelectorAll('[data-nick]').forEach(b=>b.onclick=()=>setNick(b.dataset.nick))}
function openChat(f){C.rep=null;C.chat={pid:f.id,uid:other(f)};C.msgs=[];
C.msgUnsub=F.onSnapshot(F.query(F.collection(C.db,'friendships',f.id,'messages'),F.orderBy('at','asc'),F.limitToLast(100)),s=>{C.msgs=s.docs.map(d=>({id:d.id,...d.data()}));drawMsgs()},e=>toast(msg(e)));render()}
function closeChat(){if(C.msgUnsub){C.msgUnsub();C.msgUnsub=null}C.chat=null;C.rep=null;render()}
const EDITMS=16*36e5;
const CTHEMES=[['Default',''],['Midnight','linear-gradient(160deg,#141a2e,#2a3358)'],['Ocean','linear-gradient(160deg,#0f3a52,#1f7a8c)'],['Forest','linear-gradient(160deg,#10301f,#2f6a43)'],['Rose','linear-gradient(160deg,#4a1a2c,#9a3a62)'],['Sunset','linear-gradient(160deg,#4a2a14,#b8502f)'],['Lavender','linear-gradient(160deg,#2c2150,#6f54b0)'],['Gold','linear-gradient(160deg,#3a2f10,#9a7a1c)'],['Charcoal','linear-gradient(160deg,#16161a,#2c2c36)']];
(function(){const st=document.createElement('style');st.textContent=`.chh{display:flex;gap:10px;align-items:center;padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid var(--line)}.chn{flex:1;min-width:0;cursor:pointer}.chn b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.chs{font-size:11px;color:var(--mute);margin-top:1px}.chat.themed{border-radius:16px;padding:12px;min-height:240px}.b.tap{cursor:pointer}.mt{font-size:10px;color:var(--mute);margin:2px 6px 0}.chat.themed .mt{color:#fff;opacity:.75}.chmn{display:flex;flex-direction:column;gap:8px}.chmn .btn{text-align:center}.cth{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.cth .sws{width:44px;height:44px}.cth .sws.on{outline:2px solid var(--gold)}`;document.head.appendChild(st)})();
function chatBg(pid){const t=DB.get('cthemes',{})[pid];if(!t)return'';if(t.img)return 'linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.3)),url("'+t.img+'") center/cover';return t.i&&CTHEMES[t.i]?CTHEMES[t.i][1]:''}
function fmtTime(t){try{return new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}catch{return''}}
function qn(r){return r.k=='spark'?(r.from==C.user.uid?'Your spark':disp(r.from)+"'s spark"):(r.from==C.user.uid?'You':disp(r.from))}
function qtHtml(m){return m.reply&&!m.deleted?`<div class="qt"><b>${esc(qn(m.reply))}</b><span>${esc(m.reply.text||'')}</span></div>`:''}
function paintRep(){const b=document.getElementById('rbar');if(!b)return;if(!C.rep){b.style.display='none';b.innerHTML='';return}b.style.display='flex';b.innerHTML=`<div class="rq"><b>Replying to ${esc(C.rep.from==C.user.uid?'yourself':disp(C.rep.from))}</b><span>${esc(C.rep.text)}</span></div><span id="rbx" class="rx" role="button" aria-label="Cancel reply">✕</span>`;document.getElementById('rbx').onclick=()=>{C.rep=null;paintRep()}}
C.paintRep=paintRep;
C.setRep=m=>{C.rep={id:m.id,from:m.from,text:m.deleted?'Message':(m.img&&!m.text?'Photo':String(m.text||'').slice(0,100))};paintRep();const i=document.getElementById('mi');if(i)i.focus()};
function otherMenu(m){const cx=modal(`<h3 style="margin:0 0 8px">Message</h3><div style="font-size:14px;word-break:break-word;color:var(--mute);margin-bottom:10px">${esc(m.img&&!m.text?'Photo':String(m.text).slice(0,140))}</div><div class="chmn"><button class="btn" id="omR">Reply</button><button class="btn s" id="omC">Copy text</button><button class="btn s" id="omX">Close</button></div>`);
$('#omX').onclick=cx;$('#omR').onclick=()=>{cx();C.setRep(m)};$('#omC').onclick=async()=>{cx();try{await navigator.clipboard.writeText(m.text||'');toast('Copied')}catch{toast('Could not copy')}}}
function drawMsgs(){const e=document.getElementById('mlist');if(!e||!C.chat)return;const me=C.user.uid;
const bg=chatBg(C.chat.pid);e.classList.toggle('themed',!!bg);e.style.background=bg;
const cl=(DB.get('cleared',{})[C.chat.pid])||0;const list=C.msgs.filter(m=>ms(m.at)>cl);
e.innerHTML=list.length?list.map(m=>{const mine=m.from==me;const body=m.deleted?`<span style="opacity:.6;font-style:italic">Message deleted</span>`:qtHtml(m)+(m.img?`<img src="${esc(m.img)}" alt="photo" data-fz="${m.id}" style="max-width:100%;border-radius:12px;display:block;cursor:zoom-in">`:'')+(m.text?lk(esc(m.text)):'');
const meta=fmtTime(ms(m.at))+(m.edited&&!m.deleted?' · edited':'');
return `<div style="align-self:${mine?'flex-end':'flex-start'};max-width:82%"><div class="b ${mine?'me':'bot'}${!m.deleted?' tap':''}" data-mid="${m.id}" style="max-width:100%">${body}</div><div class="mt" style="text-align:${mine?'right':'left'}">${meta}</div></div>`}).join(''):'<div class="empty">No messages yet. Say hi.</div>';
e.scrollTop=e.scrollHeight;if(C.paintDots)C.paintDots();
e.querySelectorAll('.tap').forEach(b=>b.onclick=()=>msgMenu(b.dataset.mid));
e.querySelectorAll('[data-fz]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const m=C.msgs.find(k=>k.id==b.dataset.fz);if(!m||!m.img)return;const z=modal(`<div class="fsm" style="justify-content:center"><img src="${esc(m.img)}" alt="" style="width:100%;max-height:82vh;object-fit:contain;display:block"><div class="row" style="justify-content:center;margin-top:14px"><button class="btn s" id="fzx">Close</button></div></div>`);$('#fzx').onclick=z})}
function msgMenu(id){const m=C.msgs.find(x=>x.id==id);if(!m||m.deleted)return;if(m.from!=C.user.uid)return otherMenu(m);
const left=EDITMS-(Date.now()-ms(m.at)),can=left>0&&!m.img;
const cx=modal(`<h3 style="margin:0 0 8px">Message</h3><div style="font-size:14px;word-break:break-word;color:var(--mute);margin-bottom:10px">${esc(String(m.text).slice(0,140))}</div><div class="chmn"><button class="btn" id="mmE" ${can?'':'disabled'}>Edit message</button><div style="font-size:11px;color:var(--mute);text-align:center;margin-top:-4px">${can?'You can edit for '+Math.max(1,Math.ceil(left/36e5))+' more hour(s)':'Messages can only be edited within 16 hours'}</div><button class="btn" id="mmR">Reply</button><button class="btn s" id="mmS">Seen by</button><button class="btn s" id="mmC">Copy text</button><button class="btn d" id="mmD">Delete for everyone</button><button class="btn s" id="mmX">Close</button></div>`);
$('#mmX').onclick=cx;
$('#mmR').onclick=()=>{cx();C.setRep(m)};
$('#mmS').onclick=()=>{cx();if(C.seenInfo)C.seenInfo(C.chat.pid,ms(m.at))};
$('#mmC').onclick=async()=>{cx();try{await navigator.clipboard.writeText(m.text);toast('Copied')}catch{toast('Could not copy')}};
$('#mmE').onclick=async()=>{cx();if(Date.now()-ms(m.at)>=EDITMS)return toast('Editing closed after 16 hours');const v=await dialog({title:'Edit message',input:1,value:m.text,ok:'Save',cancel:1});if(v===null||!v.trim()||v.trim()==m.text)return;if(Date.now()-ms(m.at)>=EDITMS)return toast('Editing closed after 16 hours');try{await F.updateDoc(F.doc(C.db,'friendships',C.chat.pid,'messages',m.id),{text:v.trim().slice(0,1000),edited:true})}catch(x){toast(msg(x))}};
$('#mmD').onclick=async()=>{cx();if(!await dialog({title:'Delete message?',text:'It will show as deleted for both of you.',ok:'Delete',cancel:1}))return;try{await F.updateDoc(F.doc(C.db,'friendships',C.chat.pid,'messages',m.id),{text:'',deleted:true,...(m.img?{img:F.deleteField()}:{})})}catch(x){toast(msg(x))}}}
function chatMenu(){if(!C.chat)return;const uid=C.chat.uid,pid=C.chat.pid,nm=disp(uid);
const cx=modal(`<h3 style="margin:0 0 10px">${esc(nm)}</h3><div class="chmn"><button class="btn s" id="cmP">View profile</button><button class="btn s" id="cmN">${nick(uid)?'Change nickname':'Set nickname'}</button><button class="btn s" id="cmT">Chat theme</button><button class="btn s" id="cmC">Clear chat on this device</button><button class="btn s" id="cmU">Delete all my messages</button><button class="btn d" id="cmR">Remove friend</button><button class="btn d" id="cmB">Block ${esc(nm)}</button><button class="btn s" id="cmX">Close</button></div>`);
$('#cmX').onclick=cx;
$('#cmP').onclick=()=>{cx();viewProfile(uid)};
$('#cmN').onclick=()=>{cx();setNick(uid)};
$('#cmT').onclick=()=>{cx();chatTheme()};
$('#cmC').onclick=async()=>{cx();if(!await dialog({title:'Clear this chat?',text:'The messages disappear from this phone only. '+nm+' keeps their copy.',ok:'Clear',cancel:1}))return;const d=DB.get('cleared',{});d[pid]=Date.now();DB.set('cleared',d);drawMsgs();toast('Chat cleared')};
$('#cmU').onclick=async()=>{cx();const mine=C.msgs.filter(m=>m.from==C.user.uid&&!m.deleted);if(!mine.length)return toast('You have no messages here');if(!await dialog({title:'Delete all your messages?',text:'Your '+mine.length+' recent message'+(mine.length>1?'s':'')+' will show as deleted for both of you. Their messages stay.',ok:'Delete',cancel:1}))return;try{const b=F.writeBatch(C.db);mine.slice(0,450).forEach(m=>b.update(F.doc(C.db,'friendships',pid,'messages',m.id),{text:'',deleted:true,...(m.img?{img:F.deleteField()}:{})}));await b.commit();toast('Your messages were deleted')}catch(x){toast(msg(x))}};
$('#cmR').onclick=async()=>{cx();if(!await dialog({title:'Remove '+nm+'?',text:'You will no longer be friends and this chat closes.',ok:'Remove',cancel:1}))return;try{await F.deleteDoc(F.doc(C.db,'friendships',pid));closeChat();toast('Friend removed')}catch(x){toast(msg(x))}};
$('#cmB').onclick=()=>{cx();blockUser(uid)}}
function chatTheme(){if(!C.chat)return;const pid=C.chat.pid,cur=DB.get('cthemes',{})[pid]||{};
const cx=modal(`<h3 style="margin:0 0 4px">Chat theme</h3><div style="font-size:12px;color:var(--mute)">Only you see this on this phone.</div><div class="cth">${CTHEMES.map((t,i)=>`<span class="sws ${(!cur.img&&(cur.i||0)==i)?'on':''}" data-ct="${i}" title="${t[0]}" style="background:${t[1]||'var(--soft)'}"></span>`).join('')}</div><div class="chmn"><button class="btn s" id="ctP">Use a photo</button><button class="btn s" id="ctX">Done</button></div>`);
const save=t=>{const d=DB.get('cthemes',{});if(t)d[pid]=t;else delete d[pid];DB.set('cthemes',d);drawMsgs()};
$('#ctX').onclick=cx;
document.querySelectorAll('[data-ct]').forEach(s=>s.onclick=()=>{const i=+s.dataset.ct;save(i?{i}:null);cx();chatTheme()});
$('#ctP').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const fl=f.files[0];if(fl)resize(fl,540,720,d=>{cx();save({img:d});toast('Theme set')})};f.click()}}
async function blockUser(uid){const nm=disp(uid);
if(!await dialog({title:'Block '+nm+'?',text:'They are removed from your friends and their posts are hidden from you. You can unblock them later from their profile.',ok:'Block',cancel:1}))return;
if(!C.blocked.includes(uid)){C.blocked.push(uid);DB.set('blocked',C.blocked)}
let removed=true;try{const f=C.fr.find(x=>x.id==pidOf(C.user.uid,uid));if(f)await F.deleteDoc(F.doc(C.db,'friendships',f.id))}catch(x){removed=false}
if(C.chat)closeChat();else render();
toast(removed?nm+' blocked':'Blocked on this phone. Could not remove the friendship')}
V.friends=function(){const g=gateHtml();if(g)return g;
if(C.chat)return `<div class="card fschat"><div class="chh"><button class="btn s" id="cback">‹</button>${av(C.chat.uid,uName(C.chat.uid),40)}<div class="chn" id="cname"><b>${esc(disp(C.chat.uid))}</b><div class="chs">Private chat</div></div><button class="btn s" id="cmenu" aria-label="Chat options" style="padding:8px 14px;font-size:18px;line-height:1">⋮</button></div><div class="chat" id="mlist"></div><div id="rbar" class="rbar" style="display:none"></div><div class="row" style="flex-wrap:nowrap"><button class="btn s" id="mplus" aria-label="Attach" style="padding:10px 14px;font-size:18px;line-height:1">＋</button><input id="mi" placeholder="Message" maxlength="1000"><button class="btn" id="ms">Send</button></div></div>`;
return `<div class="card"><input id="fh" placeholder="🔍 Find friends by @username" autocomplete="off"><div id="fres"></div><p style="color:var(--mute);font-size:12px;margin:8px 0 0">Your username: <b>@${esc(C.me.handle)}</b></p></div><div class="card" id="flist"></div>`};

function resBtn(u,r){return r=='none'?`<button class="btn" data-add="${u.uid}">Add</button>`:r=='friend'?`<button class="btn" data-gchat="${u.uid}">💬 Chat</button>`:`<span class="chip">${{sent:'Pending',incoming:'Wants to add you'}[r]}</span>`}
function bindRes(e){e.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>sendReq(b.dataset.add));e.querySelectorAll('[data-vp]').forEach(b=>b.onclick=()=>{viewProfile(b.dataset.vp)});e.querySelectorAll('[data-gchat]').forEach(b=>b.onclick=()=>{const f=C.fr.find(x=>x.id==pidOf(C.user.uid,b.dataset.gchat));if(!f)return;const p=document.getElementById('gsr');if(p)p.style.display='none';if(tab!='friends'){go('friends')}openChat(f)})}
async function setNick(uid){const v=await dialog({title:'Nickname for '+uName(uid),text:'Only you can see it. Leave empty to remove.',input:1,value:nick(uid),ok:'Save',cancel:1});if(v===null)return;const n=v.trim().slice(0,30);if(n)C.nicks[uid]=n;else delete C.nicks[uid];
try{await F.setDoc(F.doc(C.db,'private',C.user.uid),{nicks:C.nicks});toast(n?'Nickname saved 🏷️':'Nickname removed');if(C.chat)render();else{drawFriends();drawResults()}}catch(x){toast(msg(x))}}
// ---- global search bar
function gsDraw(){const p=document.getElementById('gsr');if(!p)return;p.style.display='block';
if(!ok){p.innerHTML='<div style="padding:12px;font-size:13px">🌍 Community isn\'t switched on yet. See <b>SETUP.md</b> to turn it on.</div>';return}
if(!C.ready){p.innerHTML='<div style="padding:12px;font-size:13px">Connecting…</div>';return}
if(!C.user||!C.me){p.innerHTML='<div style="padding:12px;font-size:13px">Sign in to find friends. <button class="btn" id="gsin" style="padding:6px 12px">Sign in</button></div>';const b=document.getElementById('gsin');if(b)b.onclick=()=>{p.style.display='none';C.mode='in';go('feed')};return}
const q=document.getElementById('gsi').value.trim();
if(q.replace(/^@/,'').length<2){p.innerHTML='<div style="padding:12px;font-size:13px;color:var(--mute)">Type at least 2 letters of a username</div>';return}
p.innerHTML=C.gres.length?C.gres.map(u=>{const r=relation(u.uid);return `<div class="item" style="align-items:center;padding:8px 12px"><div style="display:flex;gap:10px;align-items:center;flex:1;cursor:pointer" data-vp="${u.uid}">${av(u.uid,u.name,36)}<div><b>${esc(disp(u.uid,u.name))}</b><div style="color:var(--mute);font-size:12px">@${esc(u.handle)}</div></div></div>${resBtn(u,r)}</div>`}).join(''):'<div style="padding:12px;font-size:13px;color:var(--mute)">No one found</div>';bindRes(p)}
let gt;function gsInput(){clearTimeout(gt);const q=document.getElementById('gsi').value.trim().toLowerCase().replace(/^@/,'');gsDraw();if(!(ok&&C.ready&&C.user&&C.me)||q.length<2)return;
gt=setTimeout(async()=>{try{const s=await F.getDocs(F.query(F.collection(C.db,'users'),F.where('handle','>=',q),F.where('handle','<=',q+'\uf8ff'),F.limit(8)));C.gres=s.docs.map(d=>({uid:d.id,...d.data()})).filter(u=>u.uid!=C.user.uid);C.gres.forEach(u=>C.users[u.uid]=u);gsDraw()}catch(e){toast(msg(e))}},300)}
function mountSearch(){if(document.getElementById('gs'))return;const h=document.getElementById('hdr');if(!h)return;
h.insertAdjacentHTML('afterend','<div id="gs" style="position:relative;margin-top:10px"><input id="gsi" placeholder="🔍 Find friends by @username" autocomplete="off" style="border-radius:18px"><div id="gsr" style="display:none;position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:7;background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px #0002;max-height:55vh;overflow:auto"></div></div>');
const i=document.getElementById('gsi');i.oninput=gsInput;i.onfocus=gsDraw;
document.addEventListener('click',e=>{const g=document.getElementById('gs');const p=document.getElementById('gsr');if(g&&p&&!g.contains(e.target)&&!(document.getElementById('ov')||{contains:()=>false}).contains(e.target))p.style.display='none'})}
// ---- profile viewer / editors
async function viewProfile(uid){if(C.pc)return C.pc(uid);let u=C.users[uid];if(!u){try{const s=await F.getDoc(F.doc(C.db,'users',uid));if(!s.exists())return;u=C.users[uid]=s.data()}catch{return}}
const i=lvl(u.xp||0),rel=C.user&&uid!=C.user.uid?relation(uid):'me';
const c=modal(`${coverHtml(u.cover,120)}<div id="pvav" style="margin:-34px 0 0 14px;width:68px;cursor:zoom-in">${av(uid,u.name,68)}</div><div style="padding:6px 4px"><h3 style="margin:6px 0 0">${esc(u.name)}</h3><div style="color:var(--mute);font-size:13px">@${esc(u.handle)} · ${LEVELS[i][1]} Lv ${i+1} ${LEVELS[i][2]} · ${u.xp||0} XP</div><p style="font-size:14px">${esc(u.bio||'')}</p></div><div class="row">${rel=='none'?'<button class="btn" id="pvadd">Add friend</button>':rel=='me'?'<button class="btn s" id="pvedit">Edit cover</button>':''}<button class="btn s" id="pvx">Close</button></div>`);
$('#pvx').onclick=c;$('#pvav').onclick=()=>{if(!u.avatar)return toast('No photo yet');c();const z=modal(`<img src="${esc(u.avatar)}" alt="" style="width:100%;border-radius:18px;display:block"><div style="text-align:center;margin-top:8px;font-weight:700">${esc(u.name)}</div><div class="row"><button class="btn s" id="pzx">Close</button></div>`);$('#pzx').onclick=z};const a=$('#pvadd');if(a)a.onclick=async()=>{await sendReq(uid);c()};const ed=$('#pvedit');if(ed)ed.onclick=()=>{c();editCover()}}
function editCover(){if(!C.me)return toast('Sign in first');const T=JSON.parse(JSON.stringify(C.me.cover||{kind:'grad',id:6,stickers:[]}));T.stickers=T.stickers||[];
let c;const draw=()=>{$('#cvp').innerHTML=coverHtml(T,130);
$('#cvp').querySelectorAll('span').forEach((sp,i)=>{sp.style.cursor='grab';sp.style.touchAction='none';sp.onpointerdown=ev=>{ev.preventDefault();const box=$('#cvp').firstChild.getBoundingClientRect();sp.setPointerCapture(ev.pointerId);sp.onpointermove=e=>{T.stickers[i].x=Math.max(3,Math.min(97,(e.clientX-box.left)/box.width*100));T.stickers[i].y=Math.max(8,Math.min(92,(e.clientY-box.top)/box.height*100));sp.style.left=T.stickers[i].x+'%';sp.style.top=T.stickers[i].y+'%'};sp.onpointerup=()=>{sp.onpointermove=null}}})};
c=modal(`<h3>🎨 Edit profile cover</h3><div id="cvp"></div><p style="font-size:12px;color:var(--mute);margin:6px 0">Tap a sticker to add it, then drag it on the cover.</p>
<b style="font-size:13px">Background</b><div style="margin:6px 0">${COVERS.map((cv,i)=>`<span class="sws" data-bg="${i}" title="${cv[0]}" style="background:linear-gradient(135deg,${cv[1]})"></span>`).join('')}<button class="btn s" id="cup" style="padding:6px 10px">📷 Photo</button><input type="file" id="cuf" accept="image/*" hidden></div>
<b style="font-size:13px">Stickers</b><div style="font-size:26px;line-height:1.5">${STICKERS.map(s=>`<span data-st="${s}" style="cursor:pointer;padding:2px">${s}</span>`).join('')}</div>
<div class="row"><button class="btn" id="csv">Save</button><button class="btn s" id="cun">Undo</button><button class="btn s" id="ccl">Clear</button><button class="btn s" id="cca">Cancel</button></div>`);
draw();
document.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{T.kind='grad';T.id=+b.dataset.bg;delete T.src;draw()});
document.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{if(T.stickers.length>=12)return toast('Max 12 stickers');T.stickers.push({e:b.dataset.st,x:20+Math.random()*60,y:30+Math.random()*40});draw()});
$('#cup').onclick=()=>$('#cuf').click();$('#cuf').onchange=e=>{const f=e.target.files[0];if(f)resize(f,640,240,d=>{T.kind='img';T.src=d;draw()})};
$('#cun').onclick=()=>{T.stickers.pop();draw()};$('#ccl').onclick=()=>{T.stickers=[];draw()};$('#cca').onclick=c;
$('#csv').onclick=async()=>{try{await F.updateDoc(F.doc(C.db,'users',C.user.uid),{cover:T});C.me.cover=T;C.users[C.user.uid]=C.me;toast('Cover saved ✨');c();if(tab=='sunday')loadLb()}catch(x){toast(msg(x))}}}
function daysLeft(ts,days){if(!ts)return 0;const left=ms(ts)+days*864e5-Date.now();return left>0?Math.ceil(left/864e5):0}
function editProfile(){if(!C.me)return;const nl=daysLeft(C.me.nameChangedAt,NAME_DAYS),hl=daysLeft(C.me.handleChangedAt,HANDLE_DAYS);
const c=modal(`<h3>✏️ Edit community profile</h3><label style="font-size:13px">Display name ${nl?`<span style="color:var(--danger)">(locked ${nl} more day${nl>1?'s':''})</span>`:'<span style="color:var(--mute)">(once every '+NAME_DAYS+' days)</span>'}</label><input id="enm" value="${esc(C.me.name)}" maxlength="30" ${nl?'disabled':''}>
<label style="font-size:13px;display:block;margin-top:8px">Username ${hl?`<span style="color:var(--danger)">(locked ${hl} more day${hl>1?'s':''})</span>`:'<span style="color:var(--mute)">(once every '+HANDLE_DAYS+' days)</span>'}</label><input id="ehd" value="${esc(C.me.handle)}" maxlength="20" ${hl?'disabled':''}>
<label style="font-size:13px;display:block;margin-top:8px">Bio</label><textarea id="ebi" style="min-height:70px" maxlength="150">${esc(C.me.bio||'')}</textarea>
<div class="row"><button class="btn" id="esv">Save</button><button class="btn s" id="ecn">Cancel</button></div>`);
$('#ecn').onclick=c;$('#esv').onclick=async()=>{const name=$('#enm').value.trim(),h=$('#ehd').value.trim().toLowerCase().replace(/^@/,''),bio=$('#ebi').value.trim();
if(!name)return toast('Name can\'t be empty');if(!/^[a-z0-9_]{3,20}$/.test(h))return toast('Username: 3-20 letters, numbers or _');
const upd={bio};const nameCh=name!==C.me.name,hCh=h!==C.me.handle;if(nameCh&&nl)return toast('Name is locked for '+nl+' days');if(hCh&&hl)return toast('Username is locked for '+hl+' days');
try{const b=F.writeBatch(C.db);if(nameCh){upd.name=name;upd.nameChangedAt=F.serverTimestamp()}
if(hCh){const ex=await F.getDoc(F.doc(C.db,'handles',h));if(ex.exists())return toast('That username is taken');b.delete(F.doc(C.db,'handles',C.me.handle));b.set(F.doc(C.db,'handles',h),{uid:C.user.uid});upd.handle=h;upd.handleChangedAt=F.serverTimestamp()}
b.update(F.doc(C.db,'users',C.user.uid),upd);await b.commit();
const s=await F.getDoc(F.doc(C.db,'users',C.user.uid));C.me=s.data();C.users[C.user.uid]=C.me;toast('Profile updated ✅');c();render()}catch(x){toast(msg(x))}}}
function changePhoto(){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(f)resize(f,200,200,async d=>{profile.avatar=d;DB.set('profile',profile);renderHdr();try{if(C.user){await F.updateDoc(F.doc(C.db,'users',C.user.uid),{avatar:d});C.me.avatar=d;C.users[C.user.uid]=C.me}toast('Photo updated 📸')}catch(x){toast(msg(x))}if(['more','profile'].includes(tab))render()})};i.click()}
// ---- Sunday portal
async function loadLb(){const e=document.getElementById('lb');if(!e)return;e.innerHTML='<div class="empty">Loading top members…</div>';
try{const s=await F.getDocs(F.query(F.collection(C.db,'users'),F.orderBy('xp','desc'),F.limit(10)));C.lb=s.docs.map(d=>({uid:d.id,...d.data()}));C.lb.forEach(u=>C.users[u.uid]=u);drawLb()}catch(x){e.innerHTML=`<div class="empty">${esc(msg(x))}</div>`}}
function drawLb(){const e=document.getElementById('lb');if(!e||!C.lb)return;const med=['🥇','🥈','🥉'];
e.innerHTML=C.lb.length?C.lb.map((u,i)=>{const L=lvl(u.xp||0);return `<div data-vp="${u.uid}" style="cursor:pointer;margin-bottom:12px"><div style="position:relative">${coverHtml(u.cover,i<3?96:64)}<div style="position:absolute;left:12px;bottom:-16px">${av(u.uid,u.name,i<3?52:42)}</div><div style="position:absolute;right:10px;top:8px;font-size:${i<3?28:18}px">${med[i]||'#'+(i+1)}</div></div><div style="margin:20px 0 0 ${i<3?76:64}px"><b>${esc(u.name)}</b> <span style="color:var(--mute);font-size:12px">@${esc(u.handle)}</span><div style="font-size:13px;color:var(--deep)">${LEVELS[L][1]} Lv ${L+1} · <b>${u.xp||0}</b> XP</div></div></div>`}).join(''):'<div class="empty">No one has points yet.</div>';
e.querySelectorAll('[data-vp]').forEach(b=>b.onclick=()=>viewProfile(b.dataset.vp))}
V.sunday=function(){const g=gateHtml();const open=sunOpen();
if(!open){const n=nextOpen(),h=Math.max(0,Math.round((n-new Date())/36e5));return `<div class="card" style="text-align:center"><div style="font-size:54px">🌙</div><h3 style="margin:6px 0">Sunday Portal is closed</h3><p style="color:var(--mute)">It opens every Sunday from ${SUN_FROM}:00 AM to ${SUN_TO-12}:00 PM to show the top members.</p><p><b>Next opening:</b> ${n.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short'})}, ${SUN_FROM}:00 AM<br><span style="color:var(--mute)">in about ${h>=24?Math.floor(h/24)+' day'+(Math.floor(h/24)>1?'s':''):h+' hour'+(h==1?'':'s')}</span></p><p style="color:var(--mute);font-size:13px">Earn XP all week to climb the board!</p></div>`}
if(g)return `<div class="card" style="text-align:center"><div style="font-size:44px">🌅</div><h3>The Sunday Portal is open!</h3><p style="color:var(--mute)">Sign in to see this week's top members.</p></div>`+g;
return `<div class="card" style="text-align:center"><div style="font-size:44px">🌅</div><h3 style="margin:4px 0">Sunday Portal</h3><p style="color:var(--mute);margin:0">Open until ${SUN_TO-12}:00 PM · Top members by XP</p><div class="row" style="justify-content:center"><button class="btn" id="sce">🎨 Edit my cover</button><button class="btn s" id="srf">↻ Refresh</button></div></div><div class="card" id="lb"></div>`};
// ---- actions
async function signUp(){const email=$('#ae').value.trim(),pw=$('#ap').value,h=$('#ah').value.trim().toLowerCase().replace(/^@/,''),name=$('#an').value.trim();
if(!/^[a-z0-9_]{3,20}$/.test(h))return toast('Username: 3-20 letters, numbers or _');if(!name)return toast('Enter a display name');if(!$('#ag').checked)return toast('Please agree to the community rules');
try{const hs=await F.getDoc(F.doc(C.db,'handles',h));if(hs.exists())return toast('That username is taken');
const cr=await F.createUserWithEmailAndPassword(C.auth,email,pw);const uid=cr.user.uid;
const me={name,handle:h,bio:profile.bio||'',avatar:profile.avatar||'',xp,cover:{kind:'grad',id:6,stickers:[]},createdAt:F.serverTimestamp()};
try{const b=F.writeBatch(C.db);b.set(F.doc(C.db,'handles',h),{uid});b.set(F.doc(C.db,'users',uid),me);await b.commit()}catch(e){try{await cr.user.delete()}catch{}throw e}
C.me={...me,createdAt:Date.now()};C.users[uid]=C.me;listen();redraw();award(15,'Welcome to the community 🌍')}catch(e){toast(msg(e))}}
async function signIn(){try{await F.signInWithEmailAndPassword(C.auth,$('#ae').value.trim(),$('#ap').value)}catch(e){toast(msg(e))}}
async function sendReq(ou){try{const me=C.user.uid;if(ou==me)return toast("That's you 🙂");const pid=pidOf(me,ou);if(C.fr.some(f=>f.id==pid))return toast('Already connected or requested');
let o=C.users[ou];if(!o){o=(await F.getDoc(F.doc(C.db,'users',ou))).data()}
await F.setDoc(F.doc(C.db,'friendships',pid),{users:[me,ou].sort(),requester:me,status:'pending',names:{[me]:C.me.name,[ou]:o.name},handles:{[me]:C.me.handle,[ou]:o.handle},at:F.serverTimestamp()});toast('Request sent ✉️')}catch(e){toast(msg(e))}}
async function sendMsg(){const t=$('#mi').value.trim();if(!t)return;$('#mi').value='';const rp=C.rep;C.rep=null;paintRep();try{await F.addDoc(F.collection(C.db,'friendships',C.chat.pid,'messages'),Object.assign({from:C.user.uid,text:t,at:F.serverTimestamp()},rp?{reply:rp}:{}))}catch(e){toast(msg(e))}}
async function doPost(){const tx=$('#ptx').value.trim();if(!tx&&!C.pimg)return toast('Write something or add a photo first');const type=C.ptype||'quote';
try{await F.addDoc(F.collection(C.db,'posts'),{uid:C.user.uid,name:C.me.name,handle:C.me.handle,type,title:type=='quote'?'':$('#pti').value.trim().slice(0,80),author:$('#pau').value.trim().slice(0,60),text:tx,likeCount:0,likedBy:[],at:F.serverTimestamp(),...(C.pimg?{img:C.pimg}:{})});C.pimg=null;$('#ptx').value='';$('#pti').value='';$('#pau').value='';award(10,'Shared a post 📝')}catch(e){toast(msg(e))}}
// ---- bind
function cbind(){
const authed=ok&&C.ready&&C.user&&C.me;
if(tab=='feed'&&authed){document.querySelectorAll('[data-pt]').forEach(c=>c.onclick=()=>{C.ptype=c.dataset.pt;render()});document.querySelectorAll('[data-f]').forEach(c=>c.onclick=()=>{C.filter=c.dataset.f;render()});$('#ppost').onclick=doPost;drawPosts()}
if(tab=='friends'&&authed){if(C.chat){$('#cname').onclick=()=>viewProfile(C.chat.uid);$('#cmenu').onclick=chatMenu;$('#cback').onclick=closeChat;$('#ms').onclick=sendMsg;$('#mi').onkeydown=e=>e.key=='Enter'&&sendMsg();const mp=$('#mplus');if(mp)mp.onclick=()=>{if(C.attach)C.attach()};drawMsgs();paintRep()}else if($('#fh')){$('#fh').oninput=e=>liveSearch(e.target.value);drawFriends();drawResults()}}
if(tab=='sunday'&&authed&&sunOpen()){$('#sce').onclick=editCover;$('#srf').onclick=loadLb;loadLb()}
if(['feed','friends','sunday'].includes(tab)&&ok&&C.ready&&!C.user){$('#asw').onclick=()=>{C.mode=C.mode=='up'?'in':'up';render()};$('#ago').onclick=()=>C.mode=='up'?signUp():signIn();$('#ap').onkeydown=e=>e.key=='Enter'&&$('#ago').click();const rl=$('#arl');if(rl)rl.onclick=e=>{e.preventDefault();showRules()};const fg=$('#afg');if(fg)fg.onclick=async e=>{e.preventDefault();const em=$('#ae').value.trim();if(!em)return toast('Type your email first');try{await F.sendPasswordResetEmail(C.auth,em);toast('Reset email sent')}catch(x){toast(msg(x))}}}
if(tab=='more'){const g=id=>document.getElementById(id);if(g('cso'))g('cso').onclick=async()=>{await F.signOut(C.auth);toast('Signed out of community')};if(g('cep'))g('cep').onclick=editProfile;if(g('cph'))g('cph').onclick=changePhoto;if(g('cco'))g('cco').onclick=editCover;if(g('crl'))g('crl').onclick=showRules}}
const _bind=bind;bind=function(){_bind();cbind()};
const _award=award;award=function(n,w){const r=_award(n,w);syncXp();return r};
const _more=V.more;V.more=function(){const on=ok&&C.user&&C.me;return _more()+`<div class="card"><b>🌍 Community account</b><p style="color:var(--mute);font-size:13px">${!ok?'Not set up yet (see SETUP.md).':on?`Signed in as <b>@${esc(C.me.handle)}</b>`:'Not signed in. Open the Feed tab to sign in.'}</p><div class="row"><button class="btn s" id="crl">📜 Rules</button>${on?'<button class="btn s" id="cso">Sign out</button>':''}</div></div>`};
C.X={blockUser,drawPosts,postHtml,bindPosts,findPost,openChat,setNick,sendReq,changePhoto,editProfile,editCover,showRules,coverHtml,F:()=>F,msg,av,viewProfile,disp,uName,uHandle,COVERS,STICKERS,ms,ago,other,need,modal,resize};
TABS.splice(1,0,['feed','🌍 Feed'],['friends','👥 Friends'],['sunday','🏆 Sunday']);
renderNav();
init();
})();
