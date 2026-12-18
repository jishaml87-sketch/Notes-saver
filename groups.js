/* Studio add-on: Groups + Sparks (needs cloud.js) */
(function(){
if(!window.C||!C.X||!C.ok)return;
const X=C.X,F=()=>X.F(),db=()=>C.db,me=()=>C.user.uid;
const COV=X.COVERS,DAY=864e5;
const G={sub:'fr',groups:[],gid:null,msgs:[],sparks:[],u:null,unG:null,unS:null,unM:null,reqs:{},rqU:{},ann:[],mail:[],unA:null,unMail:null,admin:false,banned:false,poll:null,myVote:null,unP:null,cfg:null,unSv:null,dl:false,upd:[]};
const SV={open:false,uid:null,i:0,list:false,seen:{},del:false};
const EMO=['😀','😂','🥹','😍','🤩','😎','🥳','😭','😴','🤔','👍','👏','🙌','🙏','💪','🔥','💯','✨','🌟','💖','❤️','🎨','✍️','📚','💡','🎧','🌸','🍀','☕','🎉'];
const STK=['🥳','😍','🤩','😂','🥹','😎','🤝','👏','🙌','💪','🔥','💯','🎉','🎨','✍️','📖','💡','🌟','🫶','💖','😴','🤔','🙏','👀'].concat(X.STICKERS.slice(0,12));
const ROLES=['Writer','Designer','Artist','Editor','Moderator','Helper','Poet','Reviewer'];
const GICONS=['🎨','✍️','📚','🌙','🔥','💡','🌸','🎧','🦋','👑','🌈','🪐'];
const gr=g=>COV[g.theme]?g.theme:6;
const gradOf=g=>(COV[gr(g)]||COV[6])[1];
const wallCss=g=>g.wall?`linear-gradient(rgba(255,255,255,.22),rgba(255,255,255,.22)),url(${g.wall}) center/cover`:`linear-gradient(rgba(255,255,255,.4),rgba(255,255,255,.4)),linear-gradient(160deg,${gradOf(g)})`;
const uname=(u,fb)=>X.disp(u,fb);
const rl=(g,u)=>(g.mrole&&g.mrole[u])||{rank:'member',title:'',canAdd:false,canEdit:false};
const isAdmin=(g,u)=>g.owner==u||rl(g,u).rank=='admin';
const canAdd=(g,u)=>isAdmin(g,u)||rl(g,u).canAdd===true;
const canEdit=(g,u)=>isAdmin(g,u)||rl(g,u).canEdit===true;
const cur=()=>G.groups.find(g=>g.id==G.gid);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function gicon(g,sz){const base=`width:${sz}px;height:${sz}px;border-radius:50%;flex:none;overflow:hidden;display:flex;align-items:center;justify-content:center;border:2px solid var(--gold);font-size:${Math.round(sz*.52)}px;`;
 if(g.icon&&String(g.icon).startsWith('data:'))return `<div style="${base}background:var(--soft)"><img src="${esc(g.icon)}" alt="" style="width:100%;height:100%;object-fit:cover"></div>`;
 return `<div style="${base}background:linear-gradient(135deg,${gradOf(g)})">${esc(g.icon||'👥')}</div>`}
function shrink(file,max,q,limit,cb){const r=new FileReader();r.onerror=()=>cb(null);r.onload=()=>{const im=new Image();im.onerror=()=>cb(null);im.onload=()=>{let k=Math.min(1,max/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k),qq=q,out='';
 for(let i=0;i<8;i++){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);out=c.toDataURL('image/jpeg',qq);if(out.length<=limit)break;qq-=.1;if(qq<.35){qq=.55;w=Math.round(w*.8);h=Math.round(h*.8)}}
 cb(out.length<=limit?out:null)};im.src=r.result};r.readAsDataURL(file)}
function pickPhoto(max,q,limit,cb){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;shrink(f,max,q,limit,d=>d?cb(d):toast('Could not shrink that photo'))};i.click()}
async function users(ids){await Promise.all([...new Set(ids)].map(async id=>{if(C.users[id])return;try{const s=await F().getDoc(F().doc(db(),'users',id));if(s.exists())C.users[id]=s.data()}catch{}}))}
const fst=document.createElement('style');fst.textContent=`.fschat{position:fixed;inset:0;z-index:8;margin:0!important;border-radius:0!important;border:0!important;box-shadow:none!important;display:flex!important;flex-direction:column;background:var(--bg);padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px!important;height:100dvh;max-height:100dvh;box-sizing:border-box}
.fschat .chat{flex:1 1 auto;min-height:0!important;max-height:none!important;margin:10px -12px!important;border-radius:0!important;overflow:auto;overscroll-behavior:contain;padding:12px!important}
.fschat .row{flex-shrink:0}
body:has(.fschat){overflow:hidden}
.ov:has(.fsm),.ov:has(.fsp){padding:0}
.ov:has(.fsm) .dlg,.ov:has(.fsp) .dlg{max-width:none;width:100%;height:100%;max-height:none;border-radius:0;padding:0;display:flex;flex-direction:column;overflow:hidden;box-shadow:none}
.ov:has(.fsm) .dlg{background:#000;color:#fff}
.fsm,.fsp{flex:1;min-height:0;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 12px) 14px calc(env(safe-area-inset-bottom,0px) + 14px);box-sizing:border-box}
.fsm h3,.fsm .item{color:#fff}
.gtr{display:flex;gap:10px;justify-content:center;margin:14px 0}
.gt{display:flex;flex-direction:column;align-items:center;gap:6px;border:0;background:none;color:var(--deep);cursor:pointer;min-width:74px;font-family:inherit}
.gt span{width:54px;height:54px;border-radius:50%;background:var(--soft);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:22px}
.gt small{font-size:12px;font-weight:700}
.gt:active span{transform:scale(.94)}
.gcard{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:8px 14px;margin:10px 0}
.gcard .item{border-bottom:1px solid var(--line)}.gcard .item:last-child{border-bottom:0}
.gsec{font:700 12px Quicksand,sans-serif;color:var(--mute);text-transform:uppercase;letter-spacing:.8px;margin:16px 4px 0}
.gdz{width:100%;border:0;background:none;color:var(--danger);font:700 15px Quicksand,sans-serif;padding:12px;cursor:pointer}
.qt{border-left:3px solid var(--gold);background:rgba(0,0,0,.09);padding:4px 8px;border-radius:8px;font-size:12px;margin-bottom:6px;display:flex;flex-direction:column;gap:1px;max-width:100%}.qt b{font-size:11px}.qt span{opacity:.85;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rbar{align-items:center;gap:10px;margin:8px 0 0;padding:8px 12px;border-radius:14px;background:var(--soft);border-left:3px solid var(--gold)}.rbar .rq{flex:1;min-width:0;display:flex;flex-direction:column;font-size:12px}.rbar .rq b{font-size:12px}.rbar .rq span{color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rbar .rx{cursor:pointer;padding:4px 8px;font-size:15px;color:var(--mute)}
.wnnum{width:78px;height:78px;border-radius:50%;margin:0 auto;display:flex;align-items:center;justify-content:center;font:700 34px 'Playfair Display',serif;color:#fff;background:linear-gradient(135deg,var(--gold),#DDB93F);box-shadow:0 8px 20px #c9a22755}.wnpg{font:700 12px Quicksand,sans-serif;letter-spacing:.8px;text-transform:uppercase;opacity:.75}
.fst{display:flex;gap:8px;margin-top:12px}.fst{gap:6px}.fst>div{flex:1;border:1px solid var(--line);background:var(--soft);border-radius:12px;padding:6px 2px 5px;display:flex;flex-direction:column;align-items:center;gap:2px;user-select:none;-webkit-user-select:none}.fst b{font:700 15px/1 Outfit,Quicksand,sans-serif;color:var(--deep)}.fst span{font:600 8.5px Outfit,Quicksand,sans-serif;letter-spacing:.9px;text-transform:uppercase;color:var(--mute)}.fst .clk{cursor:pointer;border-color:var(--gold)}.fst .clk:active{transform:scale(.97)}
.kh{display:flex;gap:6px;justify-content:space-between;margin:16px 0 10px}.kh button{flex:1;position:relative;border:1px solid var(--line);background:var(--soft);border-radius:16px;padding:12px 2px 8px;display:flex;flex-direction:column;align-items:center;gap:5px;font-family:inherit;color:inherit;cursor:pointer;transition:transform .2s,box-shadow .2s,background .2s}.kh .e{font-size:28px;line-height:1;animation:khf 3s ease-in-out infinite}.kh button:nth-child(2) .e{animation-delay:.3s}.kh button:nth-child(3) .e{animation-delay:.6s}.kh button:nth-child(4) .e{animation-delay:.9s}.kh button:nth-child(5) .e{animation-delay:1.2s}.kh small{font-size:9.5px;font-weight:700;text-align:center;line-height:1.15;color:var(--mute)}.kh button.on{background:linear-gradient(135deg,var(--gold),#DDB93F);border-color:var(--gold);transform:translateY(-5px);box-shadow:0 10px 20px #c9a22755}.kh button.on small{color:#fff}.kh button.on .e{animation:khb .75s ease both}.khp{position:absolute;left:50%;top:40%;width:7px;height:7px;border-radius:50%;pointer-events:none;animation:khx .8s ease-out forwards}.khbar{height:8px;border-radius:6px;background:var(--line);overflow:hidden}.khbar i{display:block;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,var(--gold),#DDB93F);transition:width .6s cubic-bezier(.2,.9,.3,1)}@keyframes khf{50%{transform:translateY(-3px)}}@keyframes khb{0%{transform:scale(1)}30%{transform:scale(1.65) rotate(-14deg)}60%{transform:scale(.9) rotate(8deg)}100%{transform:scale(1.25) rotate(0)}}@keyframes khx{from{opacity:1;transform:translate(-50%,-50%) rotate(var(--a)) translateY(0)}to{opacity:0;transform:translate(-50%,-50%) rotate(var(--a)) translateY(-46px)}}@media (prefers-reduced-motion:reduce){.kh .e,.kh button.on .e,.khp{animation:none!important}}
.khbox{margin-top:10px;border:1px solid var(--line);border-radius:14px;padding:10px 12px;background:linear-gradient(135deg,var(--soft),transparent)}.khh{display:flex;gap:10px;align-items:center;margin-bottom:8px}.khh .e{font-size:26px;line-height:1;animation:khf 3s ease-in-out infinite}.khh b{display:block;font:700 14px Outfit,Quicksand,sans-serif}.khh small{font-size:11px;color:var(--mute)}.khc{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px;font-size:10px;color:var(--mute);font-weight:700;letter-spacing:.3px}.khc b{color:var(--deep)}
.pw{position:relative;margin-top:8px}.pw input{padding-right:52px;margin:0;width:100%;box-sizing:border-box}.pweye{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:var(--soft);color:var(--deep);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}.pweye:active{transform:translateY(-50%) scale(.92)}.pweye svg{animation:pwp .28s ease}@keyframes pwp{from{transform:scale(.6) rotate(-20deg);opacity:.3}to{transform:none;opacity:1}}
.rdot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#E5484D;margin-left:6px;vertical-align:middle}.rdot.sn{background:#9aa0a6}.ubc.rd{background:#E5484D;box-shadow:0 0 0 3px #e5484d33}.ubc.sn{background:#9aa0a6;box-shadow:0 0 0 3px #9aa0a633}
.ubc{display:inline-block;width:12px;height:12px;border-radius:50%;background:#25B866;box-shadow:0 0 0 3px #25b86633}
.ubw{display:inline-flex;align-items:center;flex:none;min-width:12px}
.ubd{display:inline-block;min-width:18px;height:18px;border-radius:9px;background:#25B866;color:#fff;font:700 11px/18px Quicksand,sans-serif;text-align:center;padding:0 5px;margin-left:6px;vertical-align:middle}`;document.head.appendChild(fst);


// ---------- gif, friend pictures, seen-by list ----------
function pickGif(cb){const i=document.createElement('input');i.type='file';i.accept='image/gif';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;if(f.size>250*1024)return toast('That GIF is over 250 KB. Pick a smaller one.');const r=new FileReader();r.onload=()=>{const d=String(r.result||'');if(!d.startsWith('data:image/gif')||d.length>340000)return toast('Could not use that GIF');cb(d)};r.onerror=()=>toast('Could not read that GIF');r.readAsDataURL(f)};i.click()}
async function sendF(img){if(!C.chat||G.banned)return;try{await F().addDoc(F().collection(db(),'friendships',C.chat.pid,'messages'),Object.assign({from:me(),kind:'img',text:'',img,at:F().serverTimestamp()},(()=>{const r=C.rep;C.rep=null;if(C.paintRep)C.paintRep();return r?{reply:r}:{}})()))}catch(e){toast(X.msg(e))}}
C.attach=()=>{if(!C.chat)return;const c=X.modal(`<h3 style="margin:0 0 10px">Send</h3><div class="chmn"><button class="btn s" id="atp">${IC.img} Photo</button><button class="btn s" id="atg">${IC.gif} GIF</button><button class="btn s" id="atx">Cancel</button></div>`);
 $('#atx').onclick=c;$('#atp').onclick=()=>{c();pickPhoto(720,.72,125000,d=>sendF(d))};$('#atg').onclick=()=>{c();pickGif(d=>sendF(d))}};
C.seenInfo=async(id,at)=>{const o=othersOf(id),r=UB.rd[id]||{};if(!o.length)return;await users(o);const seen=o.filter(u=>(r[u]||0)>=at),not=o.filter(u=>!seen.includes(u));
 const row=u=>`<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center;min-width:0">${X.av(u,uname(u),36)}<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(uname(u))}</b></div></div>`;
 const c=X.modal(`<h3 style="margin:0 0 6px">Seen by ${seen.length} of ${o.length}</h3><div style="max-height:52vh;overflow:auto">${seen.length?`<div class="gsec" style="margin-top:6px">Seen</div>${seen.map(row).join('')}`:''}${not.length?`<div class="gsec">Not yet</div>${not.map(row).join('')}`:''}</div><div class="row"><button class="btn s" id="sbx">Close</button></div>`);$('#sbx').onclick=c};

// ---------- post views (owner sees how many people saw a post) ----------
const PV={n:{}};
function pvMark(id){try{const p=X.findPost(id);if(!p||p.uid==me()||G.banned)return;const s=DB.get('pviewed',[]);if(s.includes(id))return;s.push(id);DB.set('pviewed',s.slice(-400));F().setDoc(F().doc(db(),'posts',id,'views',me()),{at:F().serverTimestamp()}).catch(()=>{})}catch{}}
function pvCount(b,id){const c=PV.n[id];if(c&&Date.now()-c.t<60000){b.innerHTML=IC.eye+' Seen by '+c.n;return}F().getCountFromServer(F().collection(db(),'posts',id,'views')).then(s=>{PV.n[id]={n:s.data().count,t:Date.now()};b.innerHTML=IC.eye+' Seen by '+s.data().count}).catch(()=>{b.innerHTML=IC.eye+' Seen by'})}
async function pvOpen(id){let ids=[];try{const s=await F().getDocs(F().query(F().collection(db(),'posts',id,'views'),F().limit(100)));ids=s.docs.map(d=>d.id)}catch(e){return toast(X.msg(e))}
 await users(ids);const c=X.modal(`<h3 style="margin:0 0 6px">Seen by ${ids.length}</h3><div style="max-height:52vh;overflow:auto">${ids.length?ids.map(u=>`<div class="item" style="align-items:center;cursor:pointer" data-vp="${u}"><div style="display:flex;gap:10px;align-items:center;min-width:0">${X.av(u,uname(u),36)}<b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(uname(u))}</b></div></div>`).join(''):'<div class="empty">Nobody has seen this post yet</div>'}</div><div class="row"><button class="btn s" id="pvx">Close</button></div>`);
 $('#pvx').onclick=c;document.querySelectorAll('[data-vp]').forEach(b=>b.onclick=()=>{c();X.viewProfile(b.dataset.vp)})}
function pvScan(){if(!C.user||!C.me||!('IntersectionObserver' in window))return;const list=document.getElementById('plist');if(!list)return;
 if(!PV.io)PV.io=new IntersectionObserver(es=>es.forEach(en=>{const el=en.target;if(en.isIntersecting)el._pvt=setTimeout(()=>pvMark(el.dataset.pvid),900);else clearTimeout(el._pvt)}),{threshold:.6});
 list.querySelectorAll('.item').forEach(it=>{if(it._pvo)return;const lk=it.querySelector('[data-like]');if(!lk)return;it._pvo=1;it.dataset.pvid=lk.dataset.like;PV.io.observe(it);
  const dl=it.querySelector('[data-delp]');if(dl&&!it.querySelector('[data-pv]')){const b=document.createElement('button');b.className='btn s';b.dataset.pv=lk.dataset.like;b.style.cssText='padding:6px 12px;font-size:12px';b.innerHTML=IC.eye+' Seen by';dl.parentNode.insertBefore(b,dl);b.onclick=()=>pvOpen(lk.dataset.like);pvCount(b,lk.dataset.like)}})}
setInterval(pvScan,1500);

// ---------- following, followers, mutuals ----------
async function followUser(uid){if(G.banned)return toast('Your account is suspended');try{await F().setDoc(F().doc(db(),'follows',me()+'_'+uid),{a:me(),b:uid,at:F().serverTimestamp()});toast('Following')}catch(e){toast(X.msg(e))}}
async function unfollowUser(uid){try{await F().deleteDoc(F().doc(db(),'follows',me()+'_'+uid));toast('Unfollowed')}catch(e){toast(X.msg(e))}}
async function followIds(kind,uid){const col=F().collection(db(),'follows');
 if(kind=='following'){const s=await F().getDocs(F().query(col,F().where('a','==',uid),F().limit(150)));return s.docs.map(d=>d.data().b)}
 if(kind=='followers'){const s=await F().getDocs(F().query(col,F().where('b','==',uid),F().limit(150)));return s.docs.map(d=>d.data().a)}
 if(uid==me())return C.fr.filter(f=>f.status=='accepted').map(X.other);
 const s=await F().getDocs(F().query(col,F().where('a','==',uid),F().limit(200)));const mine=new Set(G.follows||[]);return s.docs.map(d=>d.data().b).filter(x=>mine.has(x)&&x!=me())}
async function followList(kind,uid,u){if(kind!='mutual'||uid==me())return;const own=false,title=kind=='following'?'Following':kind=='followers'?'Followers':(own?'Friends':'Mutuals');
 let ids=[];try{ids=await followIds(kind,uid)}catch(e){return toast(X.msg(e))}
 await users(ids);const sub=kind=='mutual'&&!own?`People you and ${esc(u.name)} both follow`:'';
 const c=X.modal(`<div class="fsp"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><button class="btn s" id="flb" style="padding:8px 14px">‹</button><div><b style="font-size:17px">${title}</b><div style="font-size:12px;color:var(--mute)">${esc(u.name)} · ${ids.length}</div></div></div>${sub?`<div style="font-size:12px;color:var(--mute);margin:2px 0 6px">${sub}</div>`:''}<div id="fll" style="flex:1;min-height:0;overflow:auto;overscroll-behavior:contain"></div></div>`);
 const draw=()=>{const e=$('#fll');if(!e)return;e.innerHTML=ids.length?ids.map(x=>{const f=C.fol&&C.fol.has(x);return `<div class="item" style="align-items:center;gap:10px"><div data-lu="${x}" style="display:flex;gap:10px;align-items:center;min-width:0;flex:1;cursor:pointer">${X.av(x,uname(x),44)}<div style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(uname(x))}</b><div style="font-size:12px;color:var(--mute)">@${esc((C.users[x]&&C.users[x].handle)||'')}</div></div></div>${x==me()?'':`<button class="btn ${f?'s':''}" data-lf="${x}" style="padding:6px 14px;font-size:13px">${f?'Following':'Follow'}</button>`}</div>`}).join(''):'<div class="empty" style="padding:24px 0">Nobody here yet</div>';
  e.querySelectorAll('[data-lu]').forEach(b=>b.onclick=()=>{c();X.viewProfile(b.dataset.lu)});
  e.querySelectorAll('[data-lf]').forEach(b=>b.onclick=async()=>{b.disabled=true;const x=b.dataset.lf;if(C.fol&&C.fol.has(x)){await unfollowUser(x);C.fol.delete(x)}else{await followUser(x);if(C.fol)C.fol.add(x)}draw()})};draw();
 $('#flb').onclick=()=>{c();profileCard(uid)}}
async function knowBox(uid,u,mineP,o){const el=document.getElementById('khx');if(!el)return;o=o||{fo:0,fe:0,fr:0};let posts=0;try{const s=await F().getCountFromServer(F().query(F().collection(db(),'posts'),F().where('uid','==',uid)));posts=s.data().count}catch{}
 const lv=lvlOf(u),days=u.createdAt?Math.max(0,(Date.now()-X.ms(u.createdAt))/DAY):0,cv=u.cover,cov=!!(cv&&(cv.kind=='img'||(cv.stickers||[]).length||cv.id!=6));
 const parts=[['Activity',Math.min(50,Math.round(lv/12*50))],['Posts',Math.min(15,posts*3)],['Profile',(u.avatar?5:0)+(u.bio?5:0)+(cov?5:0)],['Time',Math.min(10,Math.floor(days/2))],['Social',Math.min(10,(o.fo+o.fe+o.fr)*2)]];
 const sc=Math.min(100,parts.reduce((a,p)=>a+p[1],0)),t=sc>=80?4:sc>=60?3:sc>=40?2:sc>=20?1:0,k=KH[t];const e2=document.getElementById('khx');if(!e2)return;
 e2.innerHTML=`<div class="khh"><span class="e">${k[0]}</span><div><b>${k[1]}</b><small>Studio know-how · ${sc}/100</small></div></div><div class="khbar"><i style="width:0"></i></div><div class="khc">${parts.map(p=>`<span>${p[0]} <b>${p[1]}</b></span>`).join('')}</div>`;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const i=e2.querySelector('.khbar i');if(i)i.style.width=sc+'%'}))}
async function fillFollowStats(uid,u,mineP){const out={fo:0,fe:0,fr:0};const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};const col=F().collection(db(),'follows');
 try{const [a,b]=await Promise.all([F().getCountFromServer(F().query(col,F().where('a','==',uid))),F().getCountFromServer(F().query(col,F().where('b','==',uid)))]);out.fo=a.data().count;out.fe=b.data().count;set('fn1',out.fo);set('fn2',out.fe)}catch{}
 try{if(mineP){out.fr=C.fr.filter(f=>f.status=='accepted').length;set('fn3',out.fr)}else{set('fn3',(await followIds('mutual',uid)).length);const y=await F().getDoc(F().doc(db(),'follows',uid+'_'+me()));const e=document.getElementById('pfy');if(e&&y.exists())e.innerHTML='<span class="chip">Follows you</span>'}}catch{}return out}

// ---------- how well do you know Studio? ----------
const KH=[['🌱','Just landed','You just started exploring Studio'],['🧭','Finding my way','You know the basics and are learning more'],['😊','Comfortable','You use most of Studio with ease'],['🚀','Power user','You know the tips, tricks and hidden corners'],['👑','Studio master','You could teach everyone else']];
// ---------- unread message circles ----------
const UB={last:{},uns:{},rd:{},rdu:{},wrote:{}},DOT='<span class="ubc"></span>',RDOT='<span class="ubc rd"></span>',GDOT='<span class="ubc sn"></span>';
const seenMap=()=>DB.get('chatseen',{});
function baseT(){let b=DB.get('ubase',0);if(!b){b=Date.now();DB.set('ubase',b)}return b}
function markSeen(id,t){const s=seenMap();if((s[id]||0)<t){s[id]=t;DB.set('chatseen',s)}}
function isUnread(id){const l=UB.last[id];if(!l||l.from==me())return false;return l.at>(seenMap()[id]||baseT())}
function othersOf(id){const g=G.groups.find(x=>x.id==id);if(g)return(g.members||[]).filter(u=>u!=me());const f=C.fr.find(x=>x.id==id);return f?(f.users||[]).filter(u=>u!=me()):[]}
function readAtMin(id){const o=othersOf(id);if(!o.length)return 0;const r=UB.rd[id]||{};return Math.min(...o.map(u=>r[u]||0))}
C.rdAt=readAtMin;
C.paintDots=()=>{const id=C.chat?C.chat.pid:G.gid;if(!id)return;const t=readAtMin(id);document.querySelectorAll('.rdot').forEach(d=>d.classList.toggle('sn',t>=+d.dataset.rdt))};
function outDot(id){if(isUnread(id))return DOT;const l=UB.last[id];if(l&&l.from==me()&&Date.now()-l.at<600000)return readAtMin(id)>=l.at?GDOT:RDOT;return''}
function syncLast(){const want={};C.fr.filter(f=>f.status=='accepted').forEach(f=>want[f.id]=['friendships',f.id,'messages']);G.groups.forEach(g=>want[g.id]=['groups',g.id,'messages']);
 Object.keys(UB.uns).forEach(id=>{if(!want[id]){try{UB.uns[id]()}catch{}try{UB.rdu[id]&&UB.rdu[id]()}catch{}delete UB.uns[id];delete UB.rdu[id];delete UB.last[id];delete UB.rd[id]}});
 Object.keys(want).forEach(id=>{if(!UB.rdu[id])UB.rdu[id]=F().onSnapshot(F().query(F().collection(db(),'reads'),F().where('chat','==',id)),s=>{const r={};s.docs.forEach(d=>{const x=d.data();r[x.uid]=x.at?X.ms(x.at):Date.now()});UB.rd[id]=r;paintUnread();C.paintDots()},()=>{});if(UB.uns[id])return;UB.uns[id]=F().onSnapshot(F().query(F().collection(db(),...want[id]),F().orderBy('at','desc'),F().limit(1)),s=>{const d=s.docs[0];if(!d){delete UB.last[id];paintUnread();return}const x=d.data();UB.last[id]={from:x.from,at:x.at?X.ms(x.at):Date.now()};paintUnread()},()=>{})})}
function paintUnread(){if(!C.user||!C.me)return;const open=C.chat?C.chat.pid:G.gid;if(open&&UB.last[open])markSeen(open,UB.last[open].at);
 if(open&&UB.last[open]&&UB.last[open].from!=me()&&UB.last[open].at>(UB.wrote[open]||0)){UB.wrote[open]=UB.last[open].at;F().setDoc(F().doc(db(),'reads',open+'_'+me()),{chat:open,uid:me(),at:F().serverTimestamp()}).catch(()=>{})}
 let n=0;Object.keys(UB.last).forEach(id=>{if(isUnread(id))n++});
 document.querySelectorAll('[data-ub]').forEach(e=>{e.innerHTML=outDot(e.dataset.ub)});
 document.querySelectorAll('[data-og]').forEach(r=>{let b=r.querySelector('.ubw');if(!b){b=document.createElement('span');b.className='ubw';b.dataset.ub=r.dataset.og;r.insertBefore(b,r.lastElementChild)}b.innerHTML=outDot(r.dataset.og)});
 const fb=document.querySelector('#nav button[data-k="friends"]');if(fb){let t=fb.querySelector('.ubd');if(n){if(!t){t=document.createElement('span');t.className='ubd';fb.appendChild(t)}t.textContent=n>9?'9+':n}else if(t)t.remove()}C.paintDots()}
setInterval(()=>{if(C.user&&C.me){try{syncLast();paintUnread()}catch{}}},1200);

// ---------- lifecycle ----------
function reset(){[G.unG,G.unS,G.unM,G.unA,G.unMail,G.unP].forEach(f=>{try{f&&f()}catch{}});G.unP=null;if(G.unFol){try{G.unFol()}catch{}G.unFol=null}G.follows=[];C.fol=new Set();if(G.unSv){try{G.unSv()}catch{}G.unSv=null}C.saved=new Set();Object.values(UB.uns).forEach(f=>{try{f()}catch{}});Object.values(UB.rdu).forEach(f=>{try{f()}catch{}});UB.uns={};UB.last={};UB.rd={};UB.rdu={};UB.wrote={};G.admin=false;G.banned=false;G.poll=null;G.myVote=null;Object.values(G.rqU).forEach(f=>{try{f()}catch{}});G.rqU={};G.reqs={};G.unG=G.unS=G.unM=G.unA=G.unMail=null;G.groups=[];G.sparks=[];G.ann=[];G.mail=[];G.gid=null;G.msgs=[];G.u=null;SV.open=false;paintMail()}
function start(){G.u=C.user;
 G.unFol=F().onSnapshot(F().query(F().collection(db(),'follows'),F().where('a','==',me())),s=>{G.follows=s.docs.map(d=>d.data().b);C.fol=new Set(G.follows);if(tab=='feed'&&C.filter=='Following')X.drawPosts()},()=>{});
 G.unG=F().onSnapshot(F().query(F().collection(db(),'groups'),F().where('members','array-contains',me())),s=>{G.groups=s.docs.map(d=>({id:d.id,...d.data()}));G.groups.sort((a,b)=>X.ms(b.at)-X.ms(a.at));X.need(G.groups.flatMap(g=>g.members||[]));syncReq();paintMail();
  if(G.gid&&!cur()){closeG(true);toast('You are no longer in that group')}else{const sc=document.querySelector('[data-sub="gr"]');if(sc)sc.textContent='💬 Groups ('+G.groups.length+')';if(G.gid&&tab=='friends'&&!document.getElementById('gml')&&!C.chat)render();else{drawGList();drawGHead();drawGMsgs()}}},e=>toast(X.msg(e)));
 G.unS=F().onSnapshot(F().query(F().collection(db(),'sparks'),F().where('at','>',F().Timestamp.fromMillis(Date.now()-DAY)),F().orderBy('at','desc'),F().limit(100)),s=>{G.sparks=s.docs.map(d=>({id:d.id,...d.data()}));X.need(G.sparks.map(x=>x.uid));drawBar();if(SV.open)drawSpark()},e=>toast(X.msg(e)));
 G.unA=F().onSnapshot(F().query(F().collection(db(),'announcements'),F().orderBy('at','desc'),F().limit(20)),s=>{G.ann=s.docs.map(d=>({id:d.id,...d.data()}));paintMail()},()=>{});
 G.unMail=F().onSnapshot(F().query(F().collection(db(),'users',me(),'mail'),F().orderBy('at','desc'),F().limit(50)),s=>{G.mail=s.docs.map(d=>({id:d.id,...d.data()}));paintMail()},()=>{});
 F().getDoc(F().doc(db(),'admins',me())).then(s=>{G.admin=s.exists();paintMaint()}).catch(()=>{});
 F().getDoc(F().doc(db(),'bans',me())).then(s=>{G.banned=s.exists();if(G.banned)toast('Your account is suspended from posting')}).catch(()=>{});
 G.unP=F().onSnapshot(F().query(F().collection(db(),'polls'),F().orderBy('at','desc'),F().limit(10)),s=>{G.polls=s.docs.map(d=>({id:d.id,...d.data()}));const p=G.polls.find(x=>x.active)||null;const ch=!G.poll||!p||G.poll.id!=p.id;G.poll=p;
   if(ch&&p){G.myVote=null;F().getDoc(F().doc(db(),'polls',p.id,'votes',me())).then(v=>{G.myVote=v.exists()?v.data().v:null;drawPoll()}).catch(()=>drawPoll())}else drawPoll()},()=>{});
 G.unSv=F().onSnapshot(F().collection(db(),'users',me(),'saved'),s=>{C.saved=new Set(s.docs.map(d=>d.id));loadSavedExtra();if(tab=='feed')X.drawPosts()},()=>{});
 const pm=location.search.match(/[?&]post=([A-Za-z0-9]+)/);if(pm&&!G.dl){G.dl=true;setTimeout(()=>openPostById(pm[1]),500)}
 C.unsubs.push(()=>reset());cleanOld()}
async function cleanOld(){try{const s=await F().getDocs(F().query(F().collection(db(),'sparks'),F().where('uid','==',me())));for(const d of s.docs){if(Date.now()-X.ms(d.data().at)>DAY+36e5)await F().deleteDoc(d.ref)}}catch{}}
function ensure(){const on=!!(C.user&&C.me);if(!on){if(G.u)reset();return false}if(G.u!==C.user){reset();start()}return true}
const SVG=(p,fill,stroke)=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="${fill||'none'}" stroke="${stroke||'currentColor'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;flex:none">${p}</svg>`;
const IC={eye:SVG('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),heart:on=>SVG('<path d="M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1z"/>',on?'#E5484D':'none',on?'#E5484D':'currentColor'),gif:SVG('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M8.5 10.2H7.3a1.3 1.3 0 0 0 0 3.6h1.2v-1.2M12 10v4M15 14v-4h2.2M15 12h1.8"/>'),img:SVG('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>')};
// ---------- sparks ----------
function friendsSet(){const s=new Set([me()]);C.fr.filter(f=>f.status=='accepted').forEach(f=>s.add(X.other(f)));return s}
function liveSparks(){const fs=friendsSet(),now=Date.now();return G.sparks.filter(x=>fs.has(x.uid)&&now-X.ms(x.at)<DAY).sort((a,b)=>X.ms(a.at)-X.ms(b.at))}
function byUser(){const m={};liveSparks().forEach(x=>(m[x.uid]=m[x.uid]||[]).push(x));return m}
function barInner(){const m=byUser(),mine=m[me()]||[],ids=Object.keys(m).filter(u=>u!=me());
 ids.sort((a,b)=>{const ua=m[a].every(x=>(x.viewers||[]).includes(me())),ub=m[b].every(x=>(x.viewers||[]).includes(me()));return ua-ub});
 const ring=(u,seen,nm)=>`<div style="padding:3px;border-radius:50%;background:${seen?'var(--line)':'linear-gradient(135deg,var(--gold),#E26A9B)'}"><div style="border:2px solid var(--card);border-radius:50%">${X.av(u,nm,48)}</div></div>`;
 return `<div style="display:flex;gap:14px;overflow-x:auto;padding:2px 2px 6px"><div style="text-align:center;flex:none;width:62px;cursor:pointer" ${mine.length?`data-sp="${me()}"`:'data-spnew="1"'}>${ring(me(),!mine.length,C.me.name)}<div style="font-size:11px;margin-top:2px">${mine.length?'Your spark':'＋ Spark'}</div></div>`+
 ids.map(u=>`<div data-sp="${u}" style="text-align:center;flex:none;width:62px;cursor:pointer">${ring(u,m[u].every(x=>(x.viewers||[]).includes(me())),uname(u))}<div style="font-size:11px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(uname(u))}</div></div>`).join('')+
 (mine.length?`<div data-spnew="1" style="text-align:center;flex:none;width:50px;cursor:pointer"><div class="btn s" style="padding:12px 0;border-radius:50%;width:48px;margin:3px auto 0">＋</div><div style="font-size:11px;margin-top:2px">Add</div></div>`:'')+`</div>`}
function barHtml(){return `<div class="card" style="padding:12px 14px"><b style="font-size:13px">✨ Sparks <span style="color:var(--mute);font-weight:500">· vanish after 24h</span></b><div id="sbar" style="margin-top:8px">${barInner()}</div></div>`}
function bindBar(){const b=document.getElementById('sbar');if(!b)return;b.querySelectorAll('[data-sp]').forEach(e=>e.onclick=()=>openSpark(e.dataset.sp));b.querySelectorAll('[data-spnew]').forEach(e=>e.onclick=newSpark)}
function drawBar(){const b=document.getElementById('sbar');if(!b||!C.me)return;b.innerHTML=barInner();bindBar()}
function newSpark(){let bg=0,img='';
 const c=X.modal(`<h3>✨ New spark</h3><div id="snp" style="height:190px;border-radius:16px;display:flex;align-items:center;justify-content:center;text-align:center;padding:14px;color:#fff;font:700 20px 'Playfair Display',serif;text-shadow:0 1px 6px #0006"></div>
 <textarea id="snt" maxlength="200" placeholder="Say something… (optional with a photo)" style="min-height:70px;margin-top:8px"></textarea>
 <div style="margin:6px 0">${COV.map((v,i)=>`<span class="sws" data-sbg="${i}" style="background:linear-gradient(135deg,${v[1]})"></span>`).join('')}<button class="btn s" id="snph" style="padding:6px 10px">📷 Photo</button><button class="btn s" id="snrm" style="padding:6px 10px;display:none">Remove photo</button></div>
 <div class="row"><button class="btn" id="snok">Post spark</button><button class="btn s" id="snx">Cancel</button></div>`);
 const draw=()=>{const p=$('#snp'),t=$('#snt').value;p.style.background=img?`#111 url(${img}) center/contain no-repeat`:`linear-gradient(160deg,${COV[bg][1]})`;p.textContent=img?'':(t||'Your spark');$('#snrm').style.display=img?'':'none'};
 draw();$('#snt').oninput=draw;document.querySelectorAll('[data-sbg]').forEach(e=>e.onclick=()=>{bg=+e.dataset.sbg;draw()});
 $('#snph').onclick=()=>pickPhoto(800,.72,130000,d=>{img=d;draw()});$('#snrm').onclick=()=>{img='';draw()};$('#snx').onclick=c;
 $('#snok').onclick=async()=>{const text=$('#snt').value.trim().slice(0,200);if(!text&&!img)return toast('Add text or a photo');
  const o={uid:me(),name:C.me.name,handle:C.me.handle,kind:img?'img':'text',text,bg,viewers:[],likedBy:[],at:F().serverTimestamp()};if(img)o.img=img;
  try{$('#snok').disabled=true;await F().addDoc(F().collection(db(),'sparks'),o);c();toast('Spark posted ✨');award(5,'Posted a spark ✨')}catch(e){$('#snok').disabled=false;toast(X.msg(e))}}}
function openSpark(uid){const l=byUser()[uid]||[];if(!l.length)return;let i=l.findIndex(x=>uid==me()||!(x.viewers||[]).includes(me()));if(i<0)i=0;SV.open=true;SV.uid=uid;SV.i=i;SV.list=false;SV.del=false;
 X.modal('<div id="spc" class="fsm"></div>',()=>{SV.open=false});drawSpark()}
function drawSpark(){const box=document.getElementById('spc');if(!box){SV.open=false;return}
 const l=byUser()[SV.uid]||[];if(!l.length){window._dc&&window._dc();return}if(SV.i>=l.length)SV.i=l.length-1;if(SV.i<0)SV.i=0;const sp=l[SV.i],mine=sp.uid==me(),liked=(sp.likedBy||[]).includes(me());
 if(!mine&&!(sp.viewers||[]).includes(me())&&!SV.seen[sp.id]){SV.seen[sp.id]=1;F().updateDoc(F().doc(db(),'sparks',sp.id),{viewers:F().arrayUnion(me())}).catch(()=>{})}
 if(SV.list){const ids=[...new Set([...(sp.viewers||[]),...(sp.likedBy||[])])].filter(u=>u!=sp.uid);
  box.innerHTML=`<h3>${IC.eye} Seen by ${(sp.viewers||[]).length} · ${IC.heart(1)} ${(sp.likedBy||[]).length}</h3><div style="flex:1;min-height:0;overflow:auto">${ids.length?ids.map(u=>`<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center;cursor:pointer" data-vp="${u}">${X.av(u,uname(u),38)}<b>${esc(uname(u))}</b></div><span>${(sp.likedBy||[]).includes(u)?IC.heart(1):''}</span></div>`).join(''):'<div class="empty">Nobody yet</div>'}</div><div class="row"><button class="btn s" id="spb">Back</button></div>`;
  users(ids).then(()=>{if(SV.list&&document.getElementById('spc')){box.querySelectorAll('[data-vp]').forEach(e=>{const u=e.dataset.vp;e.innerHTML=X.av(u,uname(u),38)+`<b>${esc(uname(u))}</b>`})}});
  $('#spb').onclick=()=>{SV.list=false;drawSpark()};box.querySelectorAll('[data-vp]').forEach(e=>e.onclick=()=>{window._dc&&window._dc();X.viewProfile(e.dataset.vp)});return}
 const body=sp.kind=='img'&&sp.img?`<div style="flex:1;min-height:0;border-radius:18px;background:#111 url(${esc(sp.img)}) center/contain no-repeat;position:relative">${sp.text?`<div style="position:absolute;left:0;right:0;bottom:0;padding:12px;color:#fff;background:linear-gradient(transparent,#000a);border-radius:0 0 18px 18px">${esc(sp.text)}</div>`:''}</div>`:
 `<div style="flex:1;min-height:0;border-radius:18px;display:flex;align-items:center;justify-content:center;text-align:center;padding:22px;color:#fff;font:700 22px 'Playfair Display',serif;text-shadow:0 1px 6px #0006;word-break:break-word;background:linear-gradient(160deg,${(COV[sp.bg]||COV[6])[1]})">${esc(sp.text||'')}</div>`;
 box.innerHTML=`<div style="display:flex;gap:4px;margin-bottom:8px">${l.map((x,k)=>`<div style="flex:1;height:4px;border-radius:3px;background:${k<=SV.i?'var(--gold)':'var(--line)'}"></div>`).join('')}</div>
 <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;cursor:pointer" id="sph">${X.av(sp.uid,uname(sp.uid,sp.name),36)}<div><b>${esc(mine?'You':uname(sp.uid,sp.name))}</b><div style="font-size:11px;color:var(--mute)">${X.ago(X.ms(sp.at))}</div></div></div>
 <div id="spbody" style="cursor:pointer;flex:1;min-height:0;display:flex;flex-direction:column">${body}</div>
 ${mine?'':`<div class="row" style="flex-wrap:nowrap;margin:10px 0 0"><input id="spri" maxlength="300" placeholder="Reply to ${esc(uname(sp.uid,sp.name))}…"><button class="btn" id="sprs">Send</button></div>`}<div class="row" style="justify-content:space-between;margin-top:10px">${mine?`<button class="btn s" id="spseen">${IC.eye} ${(sp.viewers||[]).length} · ${IC.heart(1)} ${(sp.likedBy||[]).length}</button><button class="btn d" id="spdel">${SV.del?'Tap again to delete':'🗑️ Delete'}</button>`:`<button class="btn ${liked?'':'s'}" id="splike">${IC.heart(liked)} ${liked?'Liked':'Like'} · ${(sp.likedBy||[]).length}</button>`}<button class="btn s" id="spx">Close</button></div>`;
 $('#spx').onclick=()=>window._dc&&window._dc();
 $('#sph').onclick=()=>{window._dc&&window._dc();X.viewProfile(sp.uid)};
 $('#spbody').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();if(e.clientX-r.left<r.width/2){if(SV.i>0){SV.i--;SV.del=false;drawSpark()}}else if(SV.i<l.length-1){SV.i++;SV.del=false;drawSpark()}else window._dc&&window._dc()};
 const sr=$('#sprs');if(sr){const go=async()=>{const t=$('#spri').value.trim();if(!t)return;if(G.banned)return toast('Your account is suspended from posting');const pid=[me(),sp.uid].sort().join('_'),fr=C.fr.find(x=>x.id==pid&&x.status=='accepted');if(!fr)return toast('You can only reply to a friend\'s spark');sr.disabled=true;try{await F().addDoc(F().collection(db(),'friendships',pid,'messages'),{from:me(),text:t.slice(0,1000),reply:{id:sp.id,from:sp.uid,text:String(sp.text||'Photo spark').slice(0,100),k:'spark'},at:F().serverTimestamp()});$('#spri').value='';toast('Reply sent')}catch(e){toast(X.msg(e))}sr.disabled=false};sr.onclick=go;$('#spri').onkeydown=e=>e.key=='Enter'&&go()}
 const lk=$('#splike');if(lk)lk.onclick=()=>F().updateDoc(F().doc(db(),'sparks',sp.id),{likedBy:liked?F().arrayRemove(me()):F().arrayUnion(me())}).catch(e=>toast(X.msg(e)));
 const sn=$('#spseen');if(sn)sn.onclick=()=>{SV.list=true;drawSpark()};
 const dl=$('#spdel');if(dl)dl.onclick=async()=>{if(!SV.del){SV.del=true;drawSpark();setTimeout(()=>{SV.del=false;if(SV.open&&!SV.list)drawSpark()},3000);return}try{await F().deleteDoc(F().doc(db(),'sparks',sp.id));toast('Spark deleted')}catch(e){toast(X.msg(e))}}}
// ---------- groups: list ----------
function segHtml(){const on=(k)=>G.sub==k?'background:var(--gold);color:#fff':'';return `<div class="chips"><span class="chip" data-sub="fr" style="${on('fr')}">👥 Friends</span><span class="chip" data-sub="gr" style="${on('gr')}">💬 Groups (${G.groups.length})</span></div>`}
function listHtml(){return `<div class="card"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1">💬 Your groups</b><button class="btn s" id="gjoin">🔑 Join</button><button class="btn" id="gnew">＋ New</button></div><div id="glist" style="margin-top:6px"></div></div>`}
function drawGList(){const e=document.getElementById('glist');if(!e)return;const m=me();
 e.innerHTML=G.groups.length?G.groups.map(g=>{const r=rl(g,m);return `<div class="item" style="align-items:center;cursor:pointer" data-og="${g.id}"><div style="display:flex;gap:10px;align-items:center;min-width:0">${gicon(g,44)}<div style="min-width:0"><b>${esc(g.name)}</b><div style="color:var(--mute);font-size:12px">${(g.members||[]).length} members · ${g.owner==m?'👑 Owner':r.rank=='admin'?'🛡️ Admin':'Member'}${r.title?' · '+esc(r.title):''}</div></div></div><span>›</span></div>`}).join(''):'<div class="empty">No groups yet. Tap “New group” and add your friends.</div>';
 e.querySelectorAll('[data-og]').forEach(b=>b.onclick=()=>openG(b.dataset.og))}
// ---------- groups: create ----------
function newGroup(){let icon='🎨',theme=6,wall='';const frs=C.fr.filter(f=>f.status=='accepted').map(X.other);
 const c=X.modal(`<h3>＋ New group</h3><input id="gnn" maxlength="40" placeholder="Group name"><div style="margin:8px 0 2px;font-size:13px;font-weight:700">Icon</div><div id="gic" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"></div>
 <div style="margin:8px 0 2px;font-size:13px;font-weight:700">Background theme</div><div id="gth"></div>
 <div style="margin:6px 0 0"><button class="btn s" id="gwp" style="padding:8px 12px">📷 Wallpaper photo</button> <span id="gwi" style="font-size:12px;color:var(--mute)"></span></div>
 <div style="margin:8px 0 2px;font-size:13px;font-weight:700">Add friends</div><div id="gfr" style="max-height:24vh;overflow:auto">${frs.length?frs.map(u=>`<label style="display:flex;gap:10px;align-items:center;padding:6px 0"><input type="checkbox" data-gf="${u}" style="width:20px;height:20px;flex:none">${X.av(u,uname(u),30)}<span>${esc(uname(u))}</span></label>`).join(''):'<div class="empty" style="padding:8px">You can add friends later.</div>'}</div>
 <div class="row"><button class="btn" id="gok">Create</button><button class="btn s" id="gx">Cancel</button></div>`);
 const dI=()=>{$('#gic').innerHTML=GICONS.map(e=>`<span data-ic="${e}" style="font-size:26px;cursor:pointer;padding:2px 4px;border-radius:10px;${icon==e?'background:var(--soft)':''}">${e}</span>`).join('')+`<button class="btn s" id="gphx" style="padding:6px 10px">📷</button>${icon.startsWith('data:')?`<img src="${icon}" alt="" style="width:34px;height:34px;border-radius:50%;object-fit:cover">`:''}`;
  $('#gic').querySelectorAll('[data-ic]').forEach(b=>b.onclick=()=>{icon=b.dataset.ic;dI()});$('#gphx').onclick=()=>pickPhoto(160,.7,30000,d=>{icon=d;dI()})};
 const dT=()=>{$('#gth').innerHTML=COV.map((v,i)=>`<span class="sws" data-th="${i}" style="background:linear-gradient(135deg,${v[1]});${theme==i?'outline:2px solid var(--gold)':''}"></span>`).join('');$('#gth').querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{theme=+b.dataset.th;dT()})};
 dI();dT();$('#gx').onclick=c;$('#gwp').onclick=()=>pickPhoto(720,.72,110000,d=>{wall=d;$('#gwi').textContent='Wallpaper added ✓'});
 $('#gok').onclick=async()=>{const name=$('#gnn').value.trim();if(!name)return toast('Give the group a name');const picks=[...document.querySelectorAll('[data-gf]:checked')].map(x=>x.dataset.gf);
  $('#gok').disabled=true;$('#gok').textContent='Creating…';
  try{const ref=F().doc(F().collection(db(),'groups'));const doc0={name:name.slice(0,40),icon,theme,owner:me(),members:[me()],mrole:{[me()]:{rank:'owner',title:'Founder',canAdd:true,canEdit:true}},at:F().serverTimestamp()};if(wall)doc0.wall=wall;let code='';for(let t=0;t<6&&!code;t++){const k=genCode();const ex=await F().getDoc(F().doc(db(),'gcodes',k));if(!ex.exists())code=k}
   if(!code)throw new Error('Could not make a join code, try again');doc0.code=code;const bt=F().writeBatch(db());bt.set(ref,doc0);bt.set(F().doc(db(),'gcodes',code),{gid:ref.id,owner:me(),name:doc0.name,icon:icon.startsWith('data:')?'👥':icon,at:F().serverTimestamp()});await bt.commit();
   let fail=0;for(const u of picks){try{await addMember(ref.id,u)}catch{fail++}}
   c();toast(fail?`Group created. ${fail} friend(s) could not be added`:'Group created ✨');award(10,'Started a group 💬');openG(ref.id)}
  catch(e){$('#gok').disabled=false;$('#gok').textContent='Create';toast(X.msg(e))}}}
function addMember(gid,u){return F().updateDoc(F().doc(db(),'groups',gid),{members:F().arrayUnion(u),['mrole.'+u]:{rank:'member',title:'',canAdd:false,canEdit:false}})}
// ---------- groups: chat ----------
function openG(id){closeM();G.rep=null;G.gid=id;G.msgs=[];G.pick='';
 G.unM=F().onSnapshot(F().query(F().collection(db(),'groups',id,'messages'),F().orderBy('at','asc'),F().limitToLast(60)),s=>{G.msgs=s.docs.map(d=>({id:d.id,...d.data()}));drawGMsgs()},e=>toast(X.msg(e)));render()}
function closeM(){if(G.unM){try{G.unM()}catch{}G.unM=null}}
function closeG(quiet){closeM();G.rep=null;G.gid=null;G.msgs=[];if(!quiet||['friends'].includes(tab))render()}
function chatHtml(){const g=cur();if(!g)return '';
 return `<div class="card fschat"><div style="display:flex;gap:10px;align-items:center"><button class="btn s" id="gback">‹</button><div id="ghead" style="display:flex;gap:10px;align-items:center;flex:1;cursor:pointer;min-width:0"></div></div>
 <div class="chat" id="gml" style="background:${wallCss(g).replace(/"/g,'')}"></div>
 <div id="gpick" style="display:none;margin-bottom:8px"></div>
 <div class="row" id="gtools" style="margin:0 0 8px;display:none"><button class="btn s" id="gemo">😊 Emoji</button><button class="btn s" id="gstk">🏷️ Stickers</button><button class="btn s" id="gimg">📷 Photo</button><button class="btn s" id="ggif">GIF</button><button class="btn s" id="gwork">📝 Share work</button>${canEdit(g,me())?'<button class="btn s" id="gwall">🖼️ Wallpaper</button>':''}</div>
 <div id="grbar" class="rbar" style="display:none"></div>
 ${g.adminOnly&&!isAdmin(g,me())?'<div class="empty" style="padding:10px 0">🔒 Only admins can send messages in this group.</div>':'<div class="row" style="flex-wrap:nowrap;margin:0"><button class="btn s" id="gplus" aria-label="More" style="padding:10px 14px;font-size:18px;line-height:1">＋</button><input id="gi" placeholder="Message" maxlength="1000"><button class="btn" id="gsend">Send</button></div>'}</div>`}
function drawGHead(){const e=document.getElementById('ghead'),g=cur();if(!e||!g)return;e.innerHTML=`${gicon(g,40)}<div style="min-width:0"><b>${esc(g.name)}</b><div style="color:var(--mute);font-size:11px">${(g.members||[]).length} members · tap for info</div></div>`;
 const bg=document.getElementById('gml');if(bg)bg.style.background=wallCss(g)}
function drawGMsgs(){const e=document.getElementById('gml'),g=cur();if(!e||!g)return;const m=me(),adm=isAdmin(g,m);
 e.innerHTML=G.msgs.length?G.msgs.map(x=>{const mine=x.from==m,r=rl(g,x.from);let body;
  if(x.deleted)body='<div class="b bot" style="max-width:100%;opacity:.7;font-style:italic">🚫 Message deleted</div>';
  else if(x.kind=='sticker')body=`<div style="font-size:56px;line-height:1.1">${esc(x.text)}</div>`;
  else{const inner=(x.kind=='img'&&x.img?`<img src="${esc(x.img)}" alt="photo" data-zoom="${x.id}" style="max-width:100%;border-radius:12px;display:block;cursor:zoom-in">`:'')+(x.kind=='work'?`<div style="font-size:11px;font-weight:700;opacity:.8">📝 Shared work</div>`:'')+(x.text?`<div>${C.lk(esc(x.text))}${x.edited?' <small style="opacity:.65">(edited)</small>':''}</div>`:'');
   body=`<div class="b ${mine?'me':'bot'}" data-gmid="${x.id}" style="max-width:100%;cursor:pointer${x.kind=='work'?';border-left:4px solid var(--gold)':''}">${qtG(x)}${inner}</div>`}
  const tools=!x.deleted&&(mine||adm)?`<div style="font-size:13px;text-align:${mine?'right':'left'}">${mine&&x.kind=='text'?`<span data-gedit="${x.id}" style="cursor:pointer;padding:4px">✏️</span>`:''}${mine?`<span data-gseen="${x.id}" title="Seen by" style="cursor:pointer;padding:4px;color:var(--mute)">${IC.eye}</span>`:''}<span data-gdel="${x.id}" style="cursor:pointer;padding:4px">🗑️</span></div>`:'';
  return `<div style="align-self:${mine?'flex-end':'flex-start'};max-width:84%">${mine?'':`<div style="font-size:12px;margin:0 0 2px 4px;cursor:pointer" data-gvp="${x.from}"><b>${esc(uname(x.from))}</b>${r.title?` <span class="chip" style="padding:1px 7px;font-size:10px">${esc(r.title)}</span>`:''}${x.from==g.owner?' 👑':r.rank=='admin'?' 🛡️':''}</div>`}${body}${tools}</div>`}).join(''):'<div class="empty">Say hi 👋</div>';
 e.scrollTop=e.scrollHeight;C.paintDots();
 e.querySelectorAll('[data-gvp]').forEach(b=>b.onclick=()=>X.viewProfile(b.dataset.gvp));
 e.querySelectorAll('[data-gmid]').forEach(b=>b.onclick=()=>gMsgMenu(b.dataset.gmid));
 e.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const x=G.msgs.find(k=>k.id==b.dataset.zoom);if(!x)return;const c=X.modal(`<div class="fsm" style="justify-content:center"><img src="${esc(x.img)}" alt="photo" style="width:100%;max-height:82vh;object-fit:contain;display:block"><div class="row" style="justify-content:center;margin-top:14px"><button class="btn s" id="gzx">Close</button></div></div>`);$('#gzx').onclick=c});
 e.querySelectorAll('[data-gseen]').forEach(b=>b.onclick=()=>{const x=G.msgs.find(k=>k.id==b.dataset.gseen);if(x)C.seenInfo(G.gid,X.ms(x.at))});
 e.querySelectorAll('[data-gedit]').forEach(b=>b.onclick=async()=>{const x=G.msgs.find(k=>k.id==b.dataset.gedit);const v=await dialog({title:'Edit message',input:1,value:x.text,ok:'Save',cancel:1});if(v===null||!v.trim()||v.trim()==x.text)return;try{await F().updateDoc(F().doc(db(),'groups',G.gid,'messages',x.id),{text:v.trim().slice(0,1000),edited:true})}catch(er){toast(X.msg(er))}});
 e.querySelectorAll('[data-gdel]').forEach(b=>b.onclick=async()=>{const x=G.msgs.find(k=>k.id==b.dataset.gdel);if(!await dialog({title:'Delete message?',text:'It will show as deleted for everyone in the group.',ok:'Delete',cancel:1}))return;const u={text:'',deleted:true};if(x.img)u.img=F().deleteField();try{await F().updateDoc(F().doc(db(),'groups',G.gid,'messages',x.id),u)}catch(er){toast(X.msg(er))}})}
async function sendG(kind,text,img){const o={from:me(),kind,text:text||'',at:F().serverTimestamp()};if(img)o.img=img;if(G.rep){o.reply=G.rep;G.rep=null;paintGRep()}try{await F().addDoc(F().collection(db(),'groups',G.gid,'messages'),o)}catch(e){toast(X.msg(e))}}
function paintGRep(){const b=document.getElementById('grbar');if(!b)return;if(!G.rep){b.style.display='none';b.innerHTML='';return}b.style.display='flex';b.innerHTML=`<div class="rq"><b>Replying to ${esc(G.rep.from==me()?'yourself':uname(G.rep.from))}</b><span>${esc(G.rep.text)}</span></div><span id="grx" class="rx" role="button" aria-label="Cancel reply">✕</span>`;document.getElementById('grx').onclick=()=>{G.rep=null;paintGRep()}}
function qtG(x){const r=x.reply;return r&&!x.deleted?`<div class="qt"><b>${esc(r.k=='spark'?(r.from==me()?'Your spark':uname(r.from)+"'s spark"):(r.from==me()?'You':uname(r.from)))}</b><span>${esc(r.text||'')}</span></div>`:''}
function gMsgMenu(id){const x=G.msgs.find(k=>k.id==id);if(!x||x.deleted)return;const mine=x.from==me();
 const c=X.modal(`<h3 style="margin:0 0 8px">Message</h3><div style="font-size:14px;word-break:break-word;color:var(--mute);margin-bottom:10px">${esc(x.kind=='img'&&!x.text?'Photo':String(x.text||'').slice(0,140))}</div><div class="chmn"><button class="btn" id="gmR">Reply</button>${mine?'<button class="btn s" id="gmS">Seen by</button>':''}${x.text?'<button class="btn s" id="gmC">Copy text</button>':''}<button class="btn s" id="gmX">Close</button></div>`);
 $('#gmX').onclick=c;$('#gmR').onclick=()=>{c();G.rep={id:x.id,from:x.from,text:x.kind=='img'&&!x.text?'Photo':String(x.text||'').slice(0,100)};paintGRep();const i=$('#gi');if(i)i.focus()};
 const s=$('#gmS');if(s)s.onclick=()=>{c();C.seenInfo(G.gid,X.ms(x.at))};const cp=$('#gmC');if(cp)cp.onclick=async()=>{c();try{await navigator.clipboard.writeText(x.text);toast('Copied')}catch{toast('Could not copy')}}}
function togglePick(kind){const p=$('#gpick');if(!p)return;if(G.pick==kind){G.pick='';p.style.display='none';return}G.pick=kind;p.style.display='block';
 const list=kind=='emo'?EMO:STK,sz=kind=='emo'?26:34;p.innerHTML=`<div style="display:flex;gap:6px;flex-wrap:wrap;max-height:24vh;overflow:auto;background:var(--soft);border-radius:14px;padding:8px">${list.map(e=>`<span data-pk="${e}" style="font-size:${sz}px;cursor:pointer;padding:2px 4px">${e}</span>`).join('')}</div>`;
 p.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{if(kind=='emo'){const i=$('#gi');if(!i)return;i.value=(i.value+b.dataset.pk).slice(0,1000);i.focus()}else{sendG('sticker',b.dataset.pk);togglePick('stk')}})}
function shareWork(){const list=(typeof ideas!=='undefined'?ideas:[]).slice(0,30);
 const c=X.modal(`<h3>📝 Share a work</h3><p style="font-size:13px;color:var(--mute);margin:0 0 6px">Pick one of your Vault ideas to share with the group.</p><div style="max-height:46vh;overflow:auto">${list.length?list.map((x,i)=>`<div class="item" style="cursor:pointer" data-wk="${i}"><div style="word-break:break-word">${esc(String(x.text).slice(0,160))}</div><span>➤</span></div>`).join(''):'<div class="empty">Your Vault is empty. Save an idea first.</div>'}</div><div class="row"><button class="btn s" id="wkx">Cancel</button></div>`);
 $('#wkx').onclick=c;document.querySelectorAll('[data-wk]').forEach(b=>b.onclick=()=>{const x=list[+b.dataset.wk];c();sendG('work',String(x.text).slice(0,1000));award(5,'Shared a work 📝')})}
function bindChat(){const g=cur();if(!g)return;$('#gback').onclick=()=>closeG();$('#ghead').onclick=openInfo;drawGHead();drawGMsgs();paintGRep();const gg=$('#ggif');if(gg)gg.onclick=()=>pickGif(d=>sendG('img','',d));const gp=$('#gplus');if(gp)gp.onclick=()=>{const t=$('#gtools');t.style.display=t.style.display=='none'?'flex':'none'};
 const send=()=>{const i=$('#gi'),t=i.value.trim();if(!t)return;i.value='';sendG('text',t)};if($('#gsend')){$('#gsend').onclick=send;$('#gi').onkeydown=e=>e.key=='Enter'&&send()}
 const wl=$('#gwall');if(wl)wl.onclick=()=>pickPhoto(720,.72,110000,async d=>{try{await F().updateDoc(F().doc(db(),'groups',g.id),{wall:d});toast('Wallpaper updated ✨')}catch(e){toast(X.msg(e))}});
 $('#gemo').onclick=()=>togglePick('emo');$('#gstk').onclick=()=>togglePick('stk');$('#gwork').onclick=shareWork;
 $('#gimg').onclick=()=>pickPhoto(720,.72,125000,d=>sendG('img','',d))}
// ---------- groups: info + manage ----------
async function openInfo(){const g=cur();if(!g)return;await users(g.members);const m=me(),adm=isAdmin(g,m),reqs=adm?(G.reqs[g.id]||[]):[];
 const rows=(g.members||[]).slice().sort((a,b)=>(a==g.owner?-1:b==g.owner?1:0)||(isAdmin(g,b)-isAdmin(g,a))).map(u=>{const r=rl(g,u);return `<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center;cursor:pointer;min-width:0;flex:1" data-mp="${u}">${X.av(u,uname(u),40)}<div style="min-width:0"><b>${esc(uname(u))}${u==m?' (you)':''}</b><div style="font-size:12px;color:var(--mute)">${u==g.owner?'👑 Owner':r.rank=='admin'?'🛡️ Admin':'Member'}${r.title?' · '+esc(r.title):''}${r.canAdd&&u!=g.owner&&r.rank!='admin'?' · can add':''}${r.canEdit&&u!=g.owner&&r.rank!='admin'?' · can edit':''}</div></div></div>${adm&&u!=g.owner&&u!=m&&(g.owner==m||rl(g,u).rank!='admin')?`<button class="btn s" data-mg="${u}">⚙️</button>`:''}</div>`}).join('');
 const reqHtml=reqs.length?`<div style="margin-top:8px"><b style="font-size:13px">🔔 Join requests (${reqs.length})</b>${reqs.map(q=>`<div class="item" style="align-items:center"><div style="min-width:0"><b>${esc(q.name||'User')}</b><div style="font-size:12px;color:var(--mute)">@${esc(q.handle||'')}</div></div><div class="row" style="margin:0"><button class="btn" data-rq-ok="${q.id}">Accept</button><button class="btn s" data-rq-no="${q.id}">✕</button></div></div>`).join('')}</div>`:'';
 const codeHtml=g.code?`<div class="gcard" style="display:flex;align-items:center;gap:10px;justify-content:space-between"><div><div style="font-size:12px;color:var(--mute)">Join code</div><b style="letter-spacing:3px;font-size:18px">${esc(g.code)}</b></div><button class="btn s" id="gcp" style="padding:6px 14px">Copy</button></div>`:(g.owner==m?'<div class="gcard"><button class="btn s" id="gcg" style="width:100%">🔑 Create join code</button></div>':'');
 const tile=(id,ic,t)=>`<button class="gt" id="${id}"><span>${ic}</span><small>${t}</small></button>`,nM=(g.members||[]).length;
 const c=X.modal(`<div class="fsp"><div style="display:flex;align-items:center;gap:10px;margin-bottom:6px"><button class="btn s" id="gcx" style="padding:8px 14px">‹</button><b style="font-size:17px">Group info</b></div>
 <div style="flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding-bottom:12px">
 <div style="text-align:center;padding:10px 0 4px">${gicon(g,96)}<h3 style="margin:10px 0 2px;font-size:24px">${esc(g.name)}</h3><div style="font-size:13px;color:var(--mute)">Group · ${nM} member${nM==1?'':'s'}</div>${g.desc?`<p style="font-size:14px;margin:10px 8px 0;line-height:1.5">${esc(g.desc)}</p>`:''}</div>
 <div class="gtr">${canAdd(g,m)?tile('gadd','＋','Add')+tile('ginv','✉️','Invite'):''}${canEdit(g,m)?tile('ged','✏️','Edit'):''}</div>
 ${codeHtml}${reqs.length?`<div class="gcard">${reqHtml}</div>`:''}
 <div class="gsec">${nM} member${nM==1?'':'s'}</div><div class="gcard">${rows}</div>
 <div class="gcard" style="margin-top:14px">${g.owner==m?'<button class="gdz" id="gdl">🗑️ Delete group</button>':'<button class="gdz" id="glv">🚪 Leave group</button>'}</div></div></div>`);
 $('#gcx').onclick=c;document.querySelectorAll('[data-mp]').forEach(b=>b.onclick=()=>{c();X.viewProfile(b.dataset.mp)});
 document.querySelectorAll('[data-mg]').forEach(b=>b.onclick=()=>{c();manage(b.dataset.mg)});
 document.querySelectorAll('[data-rq-ok]').forEach(b=>b.onclick=async()=>{b.disabled=true;await acceptReq(g.id,b.dataset.rqOk);c();openInfo()});
 document.querySelectorAll('[data-rq-no]').forEach(b=>b.onclick=async()=>{b.disabled=true;await declineReq(g.id,b.dataset.rqNo);c();openInfo()});
 const cp=$('#gcp');if(cp)cp.onclick=()=>{try{navigator.clipboard.writeText(g.code);toast('Code copied')}catch{toast(g.code)}};
 const cg=$('#gcg');if(cg)cg.onclick=async()=>{cg.disabled=true;try{const code=await makeCode(g);c();toast('Code '+code+' created');openInfo()}catch(e){cg.disabled=false;toast(X.msg(e))}};
 const a=$('#gadd');if(a)a.onclick=()=>{c();addPeople()};const iv=$('#ginv');if(iv)iv.onclick=()=>{c();inviteModal()};const ed=$('#ged');if(ed)ed.onclick=()=>{c();editGroup()};
 const lv=$('#glv');if(lv)lv.onclick=async()=>{c();if(!await dialog({title:'Leave this group?',ok:'Leave',cancel:1}))return;try{await F().updateDoc(F().doc(db(),'groups',g.id),{members:F().arrayRemove(m),['mrole.'+m]:F().deleteField()});closeG(true);render();toast('You left the group')}catch(e){toast(X.msg(e))}};
 const dl=$('#gdl');if(dl)dl.onclick=async()=>{c();if(!await dialog({title:'Delete this group?',text:'The group and its messages will be removed for everyone.',ok:'Delete',cancel:1}))return;try{await wipe(g.id);const bt=F().writeBatch(db());bt.delete(F().doc(db(),'groups',g.id));if(g.code)bt.delete(F().doc(db(),'gcodes',g.code));await bt.commit();toast('Group deleted')}catch(e){toast(X.msg(e))}}}
async function wipe(gid){try{const s=await F().getDocs(F().query(F().collection(db(),'groups',gid,'messages'),F().limit(450)));const b=F().writeBatch(db());s.docs.forEach(d=>b.delete(d.ref));if(s.docs.length)await b.commit()}catch{}}
function manage(u){const g=cur();if(!g)return;const r=Object.assign({rank:'member',title:'',canAdd:false,canEdit:false},rl(g,u)),owner=g.owner==me();let rank=r.rank=='admin'?'admin':'member',title=r.title||'',ca=!!r.canAdd,ce=!!r.canEdit;
 const c=X.modal(`<h3>⚙️ ${esc(uname(u))}</h3><div style="font-size:13px;font-weight:700;margin-top:6px">Role</div><div id="mgr" class="chips" style="margin:6px 0"></div><input id="mgt" maxlength="20" placeholder="Custom role (e.g. Poet)" value="${esc(title)}">
 <div id="mgf" style="margin:10px 0"></div><div class="row"><button class="btn" id="mgs">Save</button><button class="btn d" id="mgk">Remove</button><button class="btn s" id="mgx">Cancel</button></div>`);
 const sw=(id,on,t)=>`<label style="display:flex;gap:10px;align-items:center;padding:6px 0"><input type="checkbox" id="${id}" ${on?'checked':''} style="width:20px;height:20px;flex:none"><span>${t}</span></label>`;
 const draw=()=>{$('#mgr').innerHTML=ROLES.map(x=>`<span class="chip" data-rt="${x}" style="cursor:pointer;${title==x?'background:var(--gold);color:#fff':''}">${x}</span>`).join('');$('#mgr').querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>{title=title==b.dataset.rt?'':b.dataset.rt;$('#mgt').value=title;draw()});
  $('#mgf').innerHTML=(owner?sw('mga',rank=='admin','🛡️ Make admin (can manage members and group)'):'')+(rank=='admin'?'':sw('mgc',ca,'Can add people')+sw('mge',ce,'Can edit group icon and theme'))};
 draw();$('#mgt').oninput=e=>{title=e.target.value;draw();$('#mgt').focus()};$('#mgx').onclick=()=>{c();openInfo()};
 $('#mgs').onclick=async()=>{const a=$('#mga'),cc=$('#mgc'),ee=$('#mge');const nr=a?(a.checked?'admin':'member'):rank;
  try{await F().updateDoc(F().doc(db(),'groups',g.id),{['mrole.'+u]:{rank:nr,title:$('#mgt').value.trim().slice(0,20),canAdd:cc?cc.checked:(nr=='admin'),canEdit:ee?ee.checked:(nr=='admin')}});c();toast('Saved');openInfo()}catch(e){toast(X.msg(e))}};
 $('#mgk').onclick=()=>{c();setTimeout(async()=>{const ok=await dialog({title:'Remove '+uname(u)+'?',text:'They will leave this group and lose their role. You can add them back later from Add people, but their role will reset.',ok:'Remove',cancel:1});if(!ok){manage(u);return}
  try{await F().updateDoc(F().doc(db(),'groups',g.id),{members:F().arrayRemove(u),['mrole.'+u]:F().deleteField()});sendMail(u,{kind:'removed',gid:g.id,gname:g.name,text:'You were removed from '+g.name});toast('Removed');openInfo()}catch(e){toast(X.msg(e));openInfo()}},60)}}
function addPeople(){const g=cur();if(!g)return;const ids=C.fr.filter(f=>f.status=='accepted').map(X.other).filter(u=>!(g.members||[]).includes(u));
 const c=X.modal(`<h3>＋ Add people</h3><div style="max-height:44vh;overflow:auto">${ids.length?ids.map(u=>`<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center">${X.av(u,uname(u),38)}<b>${esc(uname(u))}</b></div><button class="btn" data-ad="${u}">Add</button></div>`).join(''):'<div class="empty">All your friends are already here, or you have no friends yet.</div>'}</div><div class="row"><button class="btn s" id="adx">Done</button></div>`);
 $('#adx').onclick=()=>{c();openInfo()};document.querySelectorAll('[data-ad]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await addMember(g.id,b.dataset.ad);b.textContent='Added ✓'}catch(e){b.disabled=false;toast(X.msg(e))}})}
function editGroup(){const g=cur();if(!g)return;const m=me(),adm=isAdmin(g,m);let icon=g.icon||'🎨',theme=gr(g),wall=g.wall||'',wallCh=false;
 const c=X.modal(`<h3>🎨 Edit group</h3>${adm?`<input id="egn" maxlength="40" value="${esc(g.name)}" placeholder="Group name"><textarea id="egd" maxlength="150" placeholder="Group description (optional)" style="min-height:60px;margin-top:8px">${esc(g.desc||'')}</textarea>`:''}<div style="margin:8px 0 2px;font-size:13px;font-weight:700">Icon</div><div id="gic" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"></div>
 <div style="margin:8px 0 2px;font-size:13px;font-weight:700">Wallpaper</div><div id="egw"></div>
 <div style="margin:8px 0 2px;font-size:13px;font-weight:700">Colour theme</div><div id="gth"></div>
 ${adm?`<label style="display:flex;gap:10px;align-items:center;padding:10px 0 0"><input type="checkbox" id="ego" ${g.adminOnly?'checked':''} style="width:20px;height:20px;flex:none"><span>Only admins can send messages</span></label>`:''}
 <div class="row"><button class="btn" id="egs">Save</button><button class="btn s" id="egx">Cancel</button></div>`);
 const dW=()=>{$('#egw').innerHTML=`<div style="height:84px;border-radius:14px;margin-bottom:6px;background:${wall?`url(${wall}) center/cover`:`linear-gradient(160deg,${COV[theme][1]})`}"></div><button class="btn s" id="egc" style="padding:8px 12px">📷 Choose wallpaper</button> ${wall?'<button class="btn s" id="egr" style="padding:8px 12px">Remove wallpaper</button>':''}`;
  $('#egc').onclick=()=>pickPhoto(720,.72,110000,d=>{wall=d;wallCh=true;dW()});const r=$('#egr');if(r)r.onclick=()=>{wall='';wallCh=true;dW()}};
 const dI=()=>{$('#gic').innerHTML=GICONS.map(e=>`<span data-ic="${e}" style="font-size:26px;cursor:pointer;padding:2px 4px;border-radius:10px;${icon==e?'background:var(--soft)':''}">${e}</span>`).join('')+`<button class="btn s" id="gphx" style="padding:6px 10px">📷</button>${icon.startsWith('data:')?`<img src="${icon}" alt="" style="width:34px;height:34px;border-radius:50%;object-fit:cover">`:''}`;$('#gic').querySelectorAll('[data-ic]').forEach(b=>b.onclick=()=>{icon=b.dataset.ic;dI()});$('#gphx').onclick=()=>pickPhoto(160,.7,30000,d=>{icon=d;dI()})};
 const dT=()=>{$('#gth').innerHTML=COV.map((v,i)=>`<span class="sws" data-th="${i}" style="background:linear-gradient(135deg,${v[1]});${theme==i?'outline:2px solid var(--gold)':''}"></span>`).join('');$('#gth').querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{theme=+b.dataset.th;dT();if(!wall)dW()})};
 dI();dT();dW();$('#egx').onclick=()=>{c();openInfo()};
 $('#egs').onclick=async()=>{const u={icon,theme};if(wallCh)u.wall=wall?wall:F().deleteField();
  if(adm){const n=$('#egn').value.trim();if(!n)return toast('Name cannot be empty');u.name=n.slice(0,40);const ds=$('#egd').value.trim().slice(0,150);u.desc=ds?ds:F().deleteField();if(!!$('#ego').checked!==!!g.adminOnly)u.adminOnly=!!$('#ego').checked}
  try{await F().updateDoc(F().doc(db(),'groups',g.id),u);if(g.code&&(u.name||u.icon)){F().updateDoc(F().doc(db(),'gcodes',g.code),{name:u.name||g.name,icon:String(u.icon||g.icon).startsWith('data:')?'👥':(u.icon||g.icon)}).catch(()=>{})}c();toast('Group updated ✨')}catch(e){toast(X.msg(e))}}}

// ---------- join codes, requests, invites ----------
const CODE_CH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function genCode(){let s='';const a=new Uint32Array(8);crypto.getRandomValues(a);a.forEach(n=>s+=CODE_CH[n%CODE_CH.length]);return s}
async function makeCode(g){for(let t=0;t<6;t++){const code=genCode();const ex=await F().getDoc(F().doc(db(),'gcodes',code));if(ex.exists())continue;
  const b=F().writeBatch(db());b.update(F().doc(db(),'groups',g.id),{code});b.set(F().doc(db(),'gcodes',code),{gid:g.id,owner:me(),name:g.name,icon:String(g.icon||'👥').startsWith('data:')?'👥':(g.icon||'👥'),at:F().serverTimestamp()});await b.commit();return code}
 throw new Error('Could not make a code, try again')}
function syncReq(){const want=new Set(G.groups.filter(g=>isAdmin(g,me())).map(g=>g.id));
 Object.keys(G.rqU).forEach(id=>{if(!want.has(id)){try{G.rqU[id]()}catch{}delete G.rqU[id];delete G.reqs[id]}});
 want.forEach(id=>{if(G.rqU[id])return;G.rqU[id]=F().onSnapshot(F().collection(db(),'groups',id,'requests'),s=>{G.reqs[id]=s.docs.map(d=>({id:d.id,...d.data()}));paintMail()},()=>{})})}
function sendMail(to,o){return F().addDoc(F().collection(db(),'users',to,'mail'),{kind:o.kind,gid:o.gid,gname:String(o.gname||'').slice(0,40),text:String(o.text||'').slice(0,200),from:me(),fromName:C.me.name,at:F().serverTimestamp(),read:false}).catch(()=>{})}
async function acceptReq(gid,u){try{await addMember(gid,u);const g=G.groups.find(x=>x.id==gid)||{};await F().deleteDoc(F().doc(db(),'groups',gid,'requests',u));sendMail(u,{kind:'accepted',gid,gname:g.name,text:'Your request to join '+(g.name||'the group')+' was accepted 🎉'});toast('Accepted ✅')}catch(e){toast(X.msg(e))}}
async function declineReq(gid,u){try{const g=G.groups.find(x=>x.id==gid)||{};await F().deleteDoc(F().doc(db(),'groups',gid,'requests',u));sendMail(u,{kind:'declined',gid,gname:g.name,text:'Your request to join '+(g.name||'the group')+' was not accepted'});toast('Declined')}catch(e){toast(X.msg(e))}}
function joinModal(){const c=X.modal(`<h3>🔑 Join a group</h3><p style="font-size:13px;color:var(--mute);margin:0 0 8px">Type the group's 8-letter code. The owner or an admin has to accept your request.</p><input id="jcd" maxlength="8" placeholder="e.g. K7M2Q9XA" style="text-transform:uppercase;letter-spacing:3px;text-align:center"><div id="jres" style="margin-top:10px"></div><div class="row"><button class="btn" id="jgo">Find group</button><button class="btn s" id="jx">Close</button></div>`);
 $('#jx').onclick=c;
 $('#jgo').onclick=async()=>{const code=$('#jcd').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!=8)return toast('The code has 8 letters and numbers');const r=$('#jres');r.innerHTML='<div class="empty" style="padding:8px">Searching…</div>';
  try{const s=await F().getDoc(F().doc(db(),'gcodes',code));if(!s.exists()){r.innerHTML='<div class="empty" style="padding:8px">No group with that code</div>';return}
   const d=s.data();if(G.groups.some(x=>x.id==d.gid)){r.innerHTML='<div class="empty" style="padding:8px">You are already in this group 🙂</div>';return}
   let pend=false;try{pend=(await F().getDoc(F().doc(db(),'groups',d.gid,'requests',me()))).exists()}catch{}
   const ic=d.icon&&String(d.icon).length<9?d.icon:'👥';
   r.innerHTML=`<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center"><div style="width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;background:var(--soft);border:2px solid var(--gold)">${esc(ic)}</div><b>${esc(d.name)}</b></div>${pend?'<button class="btn s" id="jcan">Cancel request</button>':'<button class="btn" id="jreq">Send request</button>'}</div>${pend?'<div style="font-size:12px;color:var(--mute)">⏳ Request sent. Waiting for the owner.</div>':''}`;
   const rq=$('#jreq');if(rq)rq.onclick=async()=>{rq.disabled=true;try{await F().setDoc(F().doc(db(),'groups',d.gid,'requests',me()),{uid:me(),name:C.me.name,handle:C.me.handle,at:F().serverTimestamp()});c();toast('Request sent ✉️ The owner will see it')}catch(e){rq.disabled=false;toast(X.msg(e))}};
   const cn=$('#jcan');if(cn)cn.onclick=async()=>{try{await F().deleteDoc(F().doc(db(),'groups',d.gid,'requests',me()));c();toast('Request cancelled')}catch(e){toast(X.msg(e))}}}
  catch(e){r.innerHTML=`<div class="empty" style="padding:8px">${esc(X.msg(e))}</div>`}}}
function inviteModal(){const g=cur();if(!g)return;const c=X.modal(`<h3>✉️ Invite to ${esc(g.name)}</h3><p style="font-size:13px;color:var(--mute);margin:0 0 8px">Type their @username. They get the invite in their mailbox and can accept or decline.</p><input id="ivu" maxlength="21" placeholder="@username"><div class="row"><button class="btn" id="ivs">Send invite</button><button class="btn s" id="ivx">Cancel</button></div>`);
 $('#ivx').onclick=()=>{c();openInfo()};
 $('#ivs').onclick=async()=>{const h=$('#ivu').value.trim().toLowerCase().replace(/^@/,'');if(!/^[a-z0-9_]{3,20}$/.test(h))return toast('Enter a valid username');$('#ivs').disabled=true;
  try{const hs=await F().getDoc(F().doc(db(),'handles',h));if(!hs.exists()){$('#ivs').disabled=false;return toast('No user @'+h)}const u=hs.data().uid;
   if(u==me()){$('#ivs').disabled=false;return toast("That's you 🙂")}if((g.members||[]).includes(u)){$('#ivs').disabled=false;return toast('Already in the group')}
   await F().setDoc(F().doc(db(),'groups',g.id,'invites',u),{to:u,by:me(),gname:g.name,at:F().serverTimestamp()});
   await sendMail(u,{kind:'invite',gid:g.id,gname:g.name,text:C.me.name+' invited you to join '+g.name});c();toast('Invite sent ✉️');openInfo()}
  catch(e){$('#ivs').disabled=false;toast(X.msg(e))}}}
// ---------- mailbox ----------
const seenKey=()=>'mailseen_'+me(),likeKey=()=>'likeseen_'+me();
const MT=document.createElement('div');MT.id='mailtop';MT.style.cssText='display:none;justify-content:flex-end;margin-top:10px';
MT.innerHTML='<button class="btn s" id="mailbtn" style="position:relative;padding:8px 14px">✉️ Mail<span id="mailbadge" style="display:none;position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;border-radius:10px;background:#E5484D;color:#fff;font-size:11px;line-height:20px;text-align:center;padding:0 5px"></span></button>';
const hdrEl=document.getElementById('hdr');if(hdrEl)hdrEl.parentNode.insertBefore(MT,hdrEl);
MT.querySelector('#mailbtn').onclick=openMail;
function mailItems(){if(!(C.user&&C.me))return[];const m=me(),seen=DB.get(seenKey(),0),ls=DB.get(likeKey(),{}),L=[];
 const joinedAt=C.me&&C.me.createdAt?X.ms(C.me.createdAt):0;
 G.upd.forEach(u=>{const at=Date.parse(u.date)||0;L.push({id:'u'+u.v,tag:'🆕 Update',icon:'🆕',title:`Studio ${u.v}${u.title?': '+u.title:''}`,text:(u.items||[]).map(x=>'• '+x).join('\n'),at,unread:at>Math.max(seen,joinedAt)})});
 G.ann.forEach(a=>L.push({id:'a'+a.id,tag:'🏛️ Studio team',icon:'🏛️',title:a.title||'Message from the Studio team',text:a.body||a.text||'',at:X.ms(a.at),unread:X.ms(a.at)>seen}));
 G.mail.forEach(x=>{const t=x.kind;L.push({id:'m'+x.id,mail:x,tag:'👥 Group',icon:t=='invite'?'✉️':t=='accepted'?'✅':t=='removed'?'🚪':'❌',title:t=='invite'?'Group invite':t=='accepted'?'Request accepted':t=='removed'?'Removed from group':'Request declined',text:x.text||'',at:X.ms(x.at),unread:X.ms(x.at)>seen,act:t=='invite'?'invite':''})});
 Object.keys(G.reqs).forEach(gid=>{const g=G.groups.find(x=>x.id==gid);(G.reqs[gid]||[]).forEach(q=>L.push({id:'q'+gid+q.id,tag:'👥 Group',icon:'🔔',title:'Join request',text:`${q.name||'Someone'} (@${q.handle||''}) wants to join ${g?g.name:'your group'}`,at:X.ms(q.at),unread:true,act:'req',gid,uid:q.id}))});
 C.fr.filter(f=>f.status=='pending'&&f.requester!=m).forEach(f=>L.push({id:'f'+f.id,tag:'🤝 Friends',icon:'🤝',title:'Friend request',text:`${(f.names&&f.names[f.requester])||'Someone'} wants to be your friend`,at:X.ms(f.at),unread:true,act:'fr'}));
 (C.posts||[]).filter(p=>p.uid==m&&(p.likeCount||0)>0).forEach(p=>L.push({id:'p'+p.id,tag:'❤️ Likes',icon:'❤️',title:`${p.likeCount} like${p.likeCount>1?'s':''} on your ${p.type||'post'}`,text:String(p.title||p.text||'').slice(0,80),at:X.ms(p.at),unread:(p.likeCount||0)>(ls[p.id]||0),lk:p.id,n:p.likeCount}));
 (C.posts||[]).filter(p=>p.uid==m&&(p.commentCount||0)>0).forEach(p=>L.push({id:'c'+p.id,tag:'💬 Comments',icon:'💬',title:`${p.commentCount} comment${p.commentCount>1?'s':''} on your ${p.type||'post'}`,text:String(p.title||p.text||'').slice(0,80),at:X.ms(p.at),unread:(p.commentCount||0)>(ls['c'+p.id]||0),lk:'c'+p.id,n:p.commentCount}));
 liveSparks().filter(x=>x.uid==m&&((x.likedBy||[]).length||(x.viewers||[]).length)).forEach(x=>L.push({id:'s'+x.id,tag:'✨ Spark',icon:'✨',title:`Your spark: ${(x.viewers||[]).length} seen · ${(x.likedBy||[]).length} liked`,text:String(x.text||'Photo spark').slice(0,60),at:X.ms(x.at),unread:((x.likedBy||[]).length+(x.viewers||[]).length)>(ls[x.id]||0),lk:x.id,n:(x.likedBy||[]).length+(x.viewers||[]).length}));
 return L.sort((a,b)=>b.at-a.at)}
function paintMail(){const b=document.getElementById('mailbadge');if(!b)return;const on=!!(C.user&&C.me);MT.style.display=on?'flex':'none';if(!on)return;const n=mailItems().filter(x=>x.unread).length;b.style.display=n?'block':'none';b.textContent=n>9?'9+':n}
function openMail(){if(!(C.user&&C.me))return;const items=mailItems();
 const row=x=>`<div class="item" style="align-items:flex-start;gap:10px;${x.unread?'background:linear-gradient(90deg,var(--soft),transparent);border-radius:12px;padding-left:8px':''}"><div style="font-size:22px;flex:none;width:30px;text-align:center">${x.icon}</div><div style="flex:1;min-width:0"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><b style="font-size:14px">${esc(x.title)}</b><span class="chip" style="font-size:10px;padding:1px 7px">${x.tag}</span></div><div style="font-size:13px;word-break:break-word;margin-top:2px;white-space:pre-line">${esc(x.text)}</div><div style="font-size:11px;color:var(--mute);margin-top:2px">${X.ago(x.at)}</div>
 ${x.act=='invite'?`<div class="row" style="margin-top:6px"><button class="btn" data-mi-ok="${x.id}">Accept</button><button class="btn s" data-mi-no="${x.id}">Decline</button></div>`:x.act=='req'?`<div class="row" style="margin-top:6px"><button class="btn" data-mq-ok="${x.id}">Accept</button><button class="btn s" data-mq-no="${x.id}">Decline</button></div>`:x.act=='fr'?`<div class="row" style="margin-top:6px"><button class="btn s" data-mf="1">Open Friends</button></div>`:''}</div>${x.mail&&x.act!='invite'?`<span data-mdel="${x.id}" style="cursor:pointer;padding:4px;color:var(--mute)">✕</span>`:''}</div>`;
 const c=X.modal(`<h3>✉️ Mailbox</h3><div style="max-height:62vh;overflow:auto">${items.length?items.map(row).join(''):'<div class="empty"><b>📭</b>Nothing yet. Group updates, team news and likes will show up here.</div>'}</div><div class="row"><button class="btn s" id="mbx">Close</button></div>`);
 $('#mbx').onclick=c;const by=id=>items.find(x=>x.id==id);
 document.querySelectorAll('[data-mi-ok]').forEach(b=>b.onclick=async()=>{const x=by(b.dataset.miOk);b.disabled=true;try{await F().updateDoc(F().doc(db(),'groups',x.mail.gid),{members:F().arrayUnion(me()),['mrole.'+me()]:{rank:'member',title:'',canAdd:false,canEdit:false}});F().deleteDoc(F().doc(db(),'groups',x.mail.gid,'invites',me())).catch(()=>{});F().deleteDoc(F().doc(db(),'users',me(),'mail',x.mail.id)).catch(()=>{});c();toast('You joined '+x.mail.gname+' 🎉')}catch(e){b.disabled=false;toast(X.msg(e))}});
 document.querySelectorAll('[data-mi-no]').forEach(b=>b.onclick=async()=>{const x=by(b.dataset.miNo);F().deleteDoc(F().doc(db(),'groups',x.mail.gid,'invites',me())).catch(()=>{});F().deleteDoc(F().doc(db(),'users',me(),'mail',x.mail.id)).catch(()=>{});c();toast('Invite declined')});
 document.querySelectorAll('[data-mq-ok]').forEach(b=>b.onclick=async()=>{const x=by(b.dataset.mqOk);b.disabled=true;await acceptReq(x.gid,x.uid);c();openMail()});
 document.querySelectorAll('[data-mq-no]').forEach(b=>b.onclick=async()=>{const x=by(b.dataset.mqNo);b.disabled=true;await declineReq(x.gid,x.uid);c();openMail()});
 document.querySelectorAll('[data-mf]').forEach(b=>b.onclick=()=>{c();G.sub='fr';G.gid=null;go('friends')});
 document.querySelectorAll('[data-mdel]').forEach(b=>b.onclick=()=>{const x=by(b.dataset.mdel);F().deleteDoc(F().doc(db(),'users',me(),'mail',x.mail.id)).catch(()=>{});c();setTimeout(openMail,250)});
 DB.set(seenKey(),Date.now());const ls=DB.get(likeKey(),{});items.forEach(x=>{if(x.lk)ls[x.lk]=x.n});DB.set(likeKey(),ls);paintMail()}
setInterval(()=>{ensure();paintMail()},800);

// ---------- level effects + profile card ----------
const FXCSS=`.fxw{position:relative;flex:none}.fxw .rg{position:absolute;inset:0;border-radius:50%;z-index:0}.fxw .fi{position:absolute;inset:5px;z-index:2}
.fxw.l0 .rg{background:#8FBF7A;opacity:.75}.fxw.l1 .rg{background:#7FB8D6;animation:fxp 2.6s ease-in-out infinite}.fxw.l2 .rg{background:var(--gold);animation:fxg 2.2s ease-in-out infinite}
.fxw.l3 .rg{background:conic-gradient(#F29E4C,#fff6,#F29E4C,#fff6,#F29E4C);animation:fxs 4s linear infinite}.fxw.l4 .rg{background:conic-gradient(#F0602D,#FFC857,#F0602D,#FFC857,#F0602D);animation:fxs 2.6s linear infinite,fxg 1.2s ease-in-out infinite}
.fxw.l5 .rg{background:conic-gradient(#B86BE0,#5ee7ff,#B86BE0,#5ee7ff,#B86BE0);animation:fxs 3s linear infinite,fxg 2s ease-in-out infinite}.fxw.l6 .rg{background:conic-gradient(#E5B800,#fff,#E5B800,#fff,#E5B800);animation:fxs 2.6s linear infinite,fxg 1.8s ease-in-out infinite}
.fxw.l7 .rg{background:conic-gradient(#ff4f9a,#ffd23f,#3ddc97,#4cc9f0,#b86be0,#ff4f9a);animation:fxs 2s linear infinite,fxg 1.6s ease-in-out infinite}
.fxw .cr{position:absolute;top:-16px;left:50%;transform:translateX(-50%);font-size:20px;z-index:3;animation:fxb 2s ease-in-out infinite}
@keyframes fxs{to{transform:rotate(360deg)}}@keyframes fxp{50%{transform:scale(1.07);opacity:.7}}@keyframes fxg{50%{box-shadow:0 0 16px 4px var(--lc,#C9A227)}}@keyframes fxb{50%{transform:translateX(-50%) translateY(-4px)}}
.fxc{position:relative;overflow:hidden;border-radius:16px}.fxc .pt{position:absolute;bottom:-20px;font-size:16px;opacity:0;animation:fxf 4.5s ease-in infinite;pointer-events:none}
@keyframes fxf{0%{transform:translateY(0) scale(.7);opacity:0}15%{opacity:.95}100%{transform:translateY(-190px) scale(1.15) rotate(25deg);opacity:0}}
.fxc.shm::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,#fff7 50%,transparent 65%);transform:translateX(-100%);animation:fxsh 3.2s ease-in-out infinite;pointer-events:none}
@keyframes fxsh{60%,100%{transform:translateX(100%)}}
.anv{display:inline-flex;gap:5px;align-items:center;padding:4px 11px;border-radius:14px;font-size:12px;font-weight:700;color:#4a3500;background:linear-gradient(110deg,#F6E27A,#fff6bf,#E5B800,#F6E27A);background-size:250% 100%;animation:fxan 2.8s linear infinite}
@keyframes fxan{to{background-position:-250% 0}}.pcard.anvc{box-shadow:0 0 0 2px #E5B800,0 0 22px #E5B80066;animation:fxpc 2.8s ease-in-out infinite}@keyframes fxpc{50%{box-shadow:0 0 0 2px #F6E27A,0 0 32px #E5B800aa}}
@media (prefers-reduced-motion:reduce){.fxw .rg,.fxc .pt,.fxc.shm::after,.anv,.pcard.anvc,.fxw .cr{animation:none!important}}`;
const stl=document.createElement('style');stl.textContent=FXCSS;document.head.appendChild(stl);
const FX2=`.fxw.l8 .rg{background:conic-gradient(#00e5ff,#fff,#00e5ff,#2979ff,#00e5ff);animation:fxs 2.2s linear infinite,fxg 1.4s ease-in-out infinite}
.fxw.l9 .rg{background:conic-gradient(#7c4dff,#00e5ff,#69f0ae,#7c4dff);animation:fxs 2s linear infinite,fxg 1.2s ease-in-out infinite,fxh 4s linear infinite}
.fxw.l10 .rg{background:conic-gradient(#fff176,#fff,#ffeb3b,#fff,#fff176);animation:fxs 1.2s linear infinite,fxg .9s ease-in-out infinite}
.fxw.l11 .rg{background:conic-gradient(#ff1744,#ff9100,#2979ff,#00e5ff,#ff1744);animation:fxs 1.6s linear infinite,fxg 1s ease-in-out infinite,fxh 3s linear infinite}
.fxw.l12 .rg{background:conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red);animation:fxs 1.4s linear infinite,fxg .8s ease-in-out infinite,fxh 2.4s linear infinite}
.fxw.l11::after,.fxw.l12::after{content:'✨';position:absolute;inset:-8px;display:flex;justify-content:center;align-items:flex-start;font-size:14px;animation:fxs 3s linear infinite;z-index:4;pointer-events:none}
@keyframes fxh{to{filter:hue-rotate(360deg)}}
.pcard.lx8{--lx:#00e5ff}.pcard.lx9{--lx:#7c4dff}.pcard.lx10{--lx:#ffeb3b}.pcard.lx11{--lx:#ff9100}.pcard.lx12{--lx:#ff4f9a}
.pcard.lx8,.pcard.lx9,.pcard.lx10,.pcard.lx11,.pcard.lx12{box-shadow:0 0 0 2px var(--lx),0 0 22px var(--lx);animation:fxl 2.4s ease-in-out infinite}
.pcard.lx12{animation:fxl 1.8s ease-in-out infinite,fxh 5s linear infinite}
@keyframes fxl{50%{box-shadow:0 0 0 3px var(--lx),0 0 40px var(--lx)}}
.song{display:flex;align-items:center;gap:10px;margin:10px 0 0;padding:9px 12px;border-radius:14px;border:1px solid var(--line);background:var(--soft)}
.song .eq{display:flex;gap:2px;align-items:flex-end;height:16px;flex:none}.song .eq i{width:3px;background:var(--gold);border-radius:2px;animation:fxq 1s ease-in-out infinite}.song .eq i:nth-child(2){animation-delay:.2s}.song .eq i:nth-child(3){animation-delay:.4s}
@keyframes fxq{0%,100%{height:4px}50%{height:16px}}
.song .st{flex:1;min-width:0}.song .st b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.song .st small{color:var(--mute);font-size:11px}.song a{flex:none;font-size:12px;font-weight:700;color:var(--deep);text-decoration:none;padding:5px 10px;border-radius:999px;border:1px solid var(--gold)}
@media (prefers-reduced-motion:reduce){.fxw .rg,.fxw::after,.pcard[class*=" lx"],.song .eq i{animation:none!important}}`;
(function(){const s=document.createElement('style');s.textContent=FX2;document.head.appendChild(s)})();
const LVE=['🌱','✏️','🎨','🌟','🔥','💎','👑','🏆','🚀','🌌','⚡','🔱','🪐'];
function fxAv(uid,u,sz){const i=lvl(u.xp||0);return `<div class="fxw l${i}" style="width:${sz+10}px;height:${sz+10}px"><div class="rg"></div><div class="fi">${X.av(uid,u.name,sz)}</div>${i>=6?`<div class="cr">${i>=8?LVE[i]:'👑'}</div>`:''}</div>`}
function particles(i,anv){const e=[];if(i>=2)e.push(LVE[i]);if(i>=8)e.push('✨','⭐');if(anv)e.push('🎉','✨');if(!e.length)return'';const n=i>=8?12:8;return Array.from({length:n},(_,k)=>`<span class="pt" style="left:${4+Math.round(k*92/n)}%;animation-delay:${(k*0.4).toFixed(2)}s">${e[k%e.length]}</span>`).join('')}
function joined(u){const t=u.createdAt?X.ms(u.createdAt):0;if(!t)return{txt:'',years:0};const d=Math.floor((Date.now()-t)/DAY),yrs=Math.floor(d/365);
 const dt=new Date(t).toLocaleDateString(undefined,{month:'short',year:'numeric'});const len=d<1?'new today':d<30?d+' day'+(d>1?'s':''):d<365?Math.floor(d/30)+' month'+(Math.floor(d/30)>1?'s':''):yrs+' year'+(yrs>1?'s':'');return{txt:`Joined ${dt} · ${len}`,years:yrs}}
function lvlOf(u){return lvl(u.xp||0)}
if(!document.getElementById('fout')){const fo=document.createElement('link');fo.id='fout';fo.rel='stylesheet';fo.href='https://fonts.googleapis.com/css2?family=Outfit:wght@600;700&display=swap';document.head.appendChild(fo)}
if(!document.getElementById('fcav')){const fl=document.createElement('link');fl.id='fcav';fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap';document.head.appendChild(fl)}
const pst=document.createElement('style');pst.textContent=`.dlg:has(.pcard){max-width:440px;padding:12px}.pcard .fxw .cr,.pcard .fxc .pt{display:none!important}.pbio{margin:12px 0 0;padding:14px 16px;border-radius:16px;background:linear-gradient(135deg,var(--soft),transparent);border:1px solid var(--line);font:600 23px/1.4 Caveat,'Segoe Script',cursive;word-break:break-word;white-space:pre-wrap}.pdots{width:42px;height:42px;border-radius:50%!important;padding:0!important;font-size:22px;line-height:1;font-weight:700}.pmenu{position:absolute;right:10px;bottom:62px;min-width:210px;background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:0 14px 34px #0003;padding:6px;z-index:20}.pmi{display:flex;gap:10px;align-items:center;width:100%;border:0;background:none;padding:11px 12px;border-radius:12px;font:700 14px Quicksand,sans-serif;color:var(--deep);text-align:left;cursor:pointer}.pmi:active{background:var(--soft)}.pmi.d{color:var(--danger)}`;document.head.appendChild(pst);

async function saveCardImage(u){
 try{await document.fonts.load('600 46px Caveat')}catch{}
 const i=lvlOf(u),jn=joined(u),W=900,pad=56,CH=340,SER="'Playfair Display',Georgia,serif",SAN="Quicksand,Arial,sans-serif";
 const ld=src=>new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=src});
 const mx=document.createElement('canvas').getContext('2d');
 const wrap=(t,f,mw)=>{mx.font=f;const out=[];t.split('\n').forEach(p=>{let line='';p.split(' ').forEach(w=>{const tt=line?line+' '+w:w;if(mx.measureText(tt).width>mw&&line){out.push(line);line=w}else line=tt});out.push(line)});return out};
 const bio=(u.bio||'').trim(),bf='600 46px Caveat,cursive',lines=bio?wrap(bio,bf,W-pad*2-48):[];
 const nameY=CH+150,handleY=nameY+54,joinY=handleY+50,bioTop=joinY+(jn.txt?30:0),boxH=lines.length*58+44,H=bioTop+(bio?boxH+30:10)+90;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 const rr=(a,b,w,h,r)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
 x.fillStyle='#ffffff';x.fillRect(0,0,W,H);
 x.save();rr(0,0,W,H,44);x.clip();x.fillStyle='#FBF9FF';x.fillRect(0,0,W,H);
 const cov=u.cover||{kind:'grad',id:6,stickers:[]};let ci=null;
 if(cov.kind=='img'&&cov.src)ci=await ld(cov.src);
 if(ci){const k=Math.max(W/ci.width,CH/ci.height),w=ci.width*k,hh=ci.height*k;x.drawImage(ci,(W-w)/2,(CH-hh)/2,w,hh)}
 else{const cs=((X.COVERS[cov.id]||X.COVERS[6])[1]).split(',');const g=x.createLinearGradient(0,0,W,CH);g.addColorStop(0,cs[0]);g.addColorStop(1,cs[1]||cs[0]);x.fillStyle=g;x.fillRect(0,0,W,CH)}
 x.textAlign='center';x.textBaseline='middle';x.font='80px '+SAN;
 (cov.stickers||[]).forEach(s=>{x.fillText(s.e,W*s.x/100,CH*s.y/100)});
 x.textAlign='left';x.textBaseline='alphabetic';
 const ax=pad+95,ay=CH,ar=95;
 x.beginPath();x.arc(ax,ay,ar+12,0,7);x.fillStyle='#ffffff';x.fill();
 x.beginPath();x.arc(ax,ay,ar+6,0,7);x.fillStyle='#C9A227';x.fill();
 x.save();x.beginPath();x.arc(ax,ay,ar,0,7);x.clip();
 const av=u.avatar?await ld(u.avatar):null;
 if(av){const k=Math.max(2*ar/av.width,2*ar/av.height),w=av.width*k,hh=av.height*k;x.drawImage(av,ax-w/2,ay-hh/2,w,hh)}
 else{x.fillStyle='#F5ECD2';x.fillRect(ax-ar,ay-ar,2*ar,2*ar);x.fillStyle='#8A6D14';x.font='700 90px '+SER;x.textAlign='center';x.textBaseline='middle';x.fillText((u.name||'?').trim().charAt(0).toUpperCase(),ax,ay);x.textAlign='left';x.textBaseline='alphabetic'}
 x.restore();
 x.fillStyle='#3B3220';x.font='700 62px '+SER;x.fillText(u.name||'',pad,nameY);
 x.fillStyle='#8A7F6A';x.font='600 30px '+SAN;x.fillText('@'+(u.handle||''),pad,handleY);
 x.fillStyle='#8A6D14';x.font='700 30px '+SAN;x.fillText('Lv '+(i+1)+' · '+LEVELS[i][2]+'   ·   '+(u.xp||0)+' XP',pad,joinY-(jn.txt?0:0));
 if(jn.txt){x.fillStyle='#8A7F6A';x.font='600 26px '+SAN;x.fillText(jn.txt,pad,joinY+38)}
 if(bio){const by=bioTop+(jn.txt?24:0)+10;x.fillStyle='#F5ECD2';rr(pad,by,W-pad*2,boxH,26);x.fill();x.fillStyle='#3B3220';x.font=bf;lines.forEach((l,k)=>x.fillText(l,pad+24,by+22+(k+1)*58-16))}
 x.fillStyle='#B8AE95';x.font='700 28px '+SER;x.textAlign='right';x.fillText('Studio',W-pad,H-34);
 x.restore();
 cv.toBlob(async b=>{if(!b)return toast('Could not make the picture');const url=URL.createObjectURL(b),fn='studio-'+(u.handle||'profile')+'.png';
  const file=new File([b],fn,{type:'image/png'});const canShare=navigator.canShare&&navigator.canShare({files:[file]});
  const m=X.modal(`<h3>Profile card</h3><img src="${url}" alt="" style="width:100%;border-radius:18px;display:block"><div class="row" style="margin-top:10px"><button class="btn" id="dls">⬇️ Save</button>${canShare?'<button class="btn s" id="dlh">Share</button>':''}<button class="btn s" id="dlx">Close</button></div>`);
  document.getElementById('dlx').onclick=m;
  document.getElementById('dls').onclick=()=>{const a=document.createElement('a');a.href=url;a.download=fn;document.body.appendChild(a);a.click();a.remove();toast('Saving… check your Downloads')};
  const sh=document.getElementById('dlh');if(sh)sh.onclick=async()=>{try{await navigator.share({files:[file],title:'Studio profile'})}catch{}}},'image/png')}

async function profileCard(uid){let u=C.users[uid];if(uid!=me()||!u){try{const s=await F().getDoc(F().doc(db(),'users',uid));if(s.exists())u=C.users[uid]=s.data();else if(!u)return}catch{if(!u)return}}
 const i=lvlOf(u),mineP=uid==me(),pid=[me(),uid].sort().join('_'),fr=C.fr.find(f=>f.id==pid),rel=mineP?'me':!fr?'none':fr.status=='accepted'?'friend':fr.requester==me()?'sent':'incoming',jn=joined(u);
 const groupsToInvite=rel=='friend'?G.groups.filter(g=>canAdd(g,me())&&!(g.members||[]).includes(uid)):[];
 const mi=(id,t,d)=>`<button class="pmi${d?' d':''}" id="${id}">${t}</button>`;
 const items=(rel=='friend'?mi('pcc','💬 Chat')+mi('pcn','🏷️ Nickname')+(groupsToInvite.length?mi('pcg','👥 Add to group'):''):rel=='none'?mi('pca','➕ Add friend'):rel=='sent'?'<div class="pmi" style="opacity:.6;cursor:default">⏳ Request sent</div>':rel=='incoming'?mi('pcy','✅ Accept request'):mi('pce','✏️ Edit profile')+mi('pcv','🖼️ Change cover'))+(mineP?'':mi('pcf',(C.fol&&C.fol.has(uid))?'➖ Unfollow':'➕ Follow'))+mi('pcd','⬇️ Download profile card')+(mineP?'':mi('pcb',(C.blocked.includes(uid)?'🔓 Unblock':'🚫 Block'),1))+mi('pcx','✕ Close');
 const c=X.modal(`<div class="pcard ${jn.years>=1?'anvc':''} ${i>=8?'lx'+i:''}" style="border-radius:20px;position:relative;padding-bottom:6px"><div class="fxc ${i>=5?'shm':''}">${X.coverHtml(u.cover,160)}</div>
 <div style="display:flex;align-items:flex-end;justify-content:space-between;padding:0 14px;margin-top:-46px;position:relative;z-index:3"><div id="pvav" style="cursor:zoom-in">${fxAv(uid,u,80)}</div>${jn.years>=1?`<span class="anv">${jn.years} year${jn.years>1?'s':''} with Studio</span>`:''}</div>
 <div style="padding:8px 16px 0"><h3 style="margin:2px 0 0;font-family:'Playfair Display',serif;font-size:24px">${esc(u.name)}</h3><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px"><span style="color:var(--mute);font-size:13px">@${esc(u.handle)}</span><span class="chip">${LEVELS[i][1]} Lv ${i+1} ${LEVELS[i][2]}</span><span class="chip">⚡ ${u.xp||0} XP</span><span id="pfy"></span></div>
 ${jn.txt?`<div style="font-size:12px;color:var(--mute);margin-top:8px">${esc(jn.txt)}</div>`:''}${u.bio?`<div class="pbio">${esc(u.bio)}</div>`:''}<div class="fst"><div><b id="fn1">·</b><span>Following</span></div><div><b id="fn2">·</b><span>Followers</span></div><div ${mineP?'':'data-fl="mutual" class="clk"'}><b id="fn3">·</b><span>${mineP?'Friends':'Mutuals'}</span></div></div><div class="khbox" id="khx"><div class="khh"><span class="e">…</span><div><b>Studio know-how</b><small>Checking…</small></div></div></div></div>
 <div style="display:flex;justify-content:flex-end;padding:12px 12px 6px"><button class="btn s pdots" id="pcm" aria-label="Menu">⋯</button></div>
 <div class="pmenu" id="pmn" style="display:none">${items}</div></div>`);
 const b=id=>document.getElementById(id),mn=b('pmn');
 b('pcm').onclick=e=>{e.stopPropagation();mn.style.display=mn.style.display=='none'?'block':'none'};
 const card=document.querySelector('#dlg .pcard');if(card)card.onclick=e=>{if(!e.target.closest('#pcm,#pmn'))mn.style.display='none'};
 b('pcx').onclick=c;
 b('pvav').onclick=()=>{if(!u.avatar)return toast('No photo yet');c();const z=X.modal(`<img src="${esc(u.avatar)}" alt="" style="width:100%;border-radius:18px;display:block"><div style="text-align:center;margin-top:8px;font-weight:700">${esc(u.name)}</div><div class="row"><button class="btn s" id="pzx">Close</button></div>`);$('#pzx').onclick=z};
 document.querySelectorAll('[data-fl="mutual"]').forEach(t=>t.onclick=()=>{c();followList('mutual',uid,u)});fillFollowStats(uid,u,mineP).then(o=>knowBox(uid,u,mineP,o));
 if(b('pcf'))b('pcf').onclick=async()=>{mn.style.display='none';if(C.fol&&C.fol.has(uid)){await unfollowUser(uid);C.fol.delete(uid)}else{await followUser(uid);if(C.fol)C.fol.add(uid)}b('pcf').textContent=(C.fol&&C.fol.has(uid))?'➖ Unfollow':'➕ Follow';fillFollowStats(uid,u,mineP).then(o=>knowBox(uid,u,mineP,o))};
 if(b('pcd'))b('pcd').onclick=()=>{mn.style.display='none';toast('Making your card…');saveCardImage(u).catch(()=>toast('Could not make the picture'))};
 if(b('pcc'))b('pcc').onclick=()=>{c();G.sub='fr';G.gid=null;go('friends');X.openChat(fr)};
 if(b('pcn'))b('pcn').onclick=()=>{c();X.setNick(uid)};
 if(b('pca'))b('pca').onclick=async()=>{await X.sendReq(uid);c()};
 if(b('pcy'))b('pcy').onclick=async()=>{try{await F().updateDoc(F().doc(db(),'friendships',pid),{status:'accepted'});c();toast('You are friends now 🤝')}catch(e){toast(X.msg(e))}};
 if(b('pce'))b('pce').onclick=()=>{c();X.editProfile()};
 if(b('pcv'))b('pcv').onclick=()=>{c();coverPhoto()};
 if(b('pcb'))b('pcb').onclick=()=>{c();if(C.blocked.includes(uid)){C.blocked=C.blocked.filter(x=>x!=uid);DB.set('blocked',C.blocked);toast('Unblocked');if(tab=='feed')X.drawPosts()}else X.blockUser(uid)};
 if(b('pcg'))b('pcg').onclick=()=>{c();const m=X.modal(`<h3>👥 Add ${esc(u.name)} to…</h3><div style="max-height:44vh;overflow:auto">${groupsToInvite.map(x=>`<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center">${gicon(x,38)}<b>${esc(x.name)}</b></div><button class="btn" data-ag="${x.id}">Add</button></div>`).join('')}</div><div class="row"><button class="btn s" id="agx">Done</button></div>`);$('#agx').onclick=m;document.querySelectorAll('[data-ag]').forEach(k=>k.onclick=async()=>{k.disabled=true;try{await addMember(k.dataset.ag,uid);k.textContent='Added ✓'}catch(e){k.disabled=false;toast(X.msg(e))}})}}
C.pc=profileCard;




// ---------- online presence (admin sees the count) ----------
function beat(){try{if(!C.user||!C.me||document.hidden||G.banned)return;F().setDoc(F().doc(db(),'presence',me()),{at:F().serverTimestamp()}).catch(()=>{})}catch{}}
setInterval(beat,150000);setTimeout(beat,6000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(beat,1500)});

// ---------- update notes from updates.json (everyone gets a mail + popup) ----------
async function loadUpd(){try{const r=await fetch('updates.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();G.upd=(j.updates||[]).filter(u=>u&&u.v&&u.date).sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0)).slice(0,15);paintMail();setTimeout(showUpdPopup,1800)}catch{}}
function showUpdPopup(){const u=G.upd[0];if(!u||!(C.user&&C.me))return;const joinedAt=C.me.createdAt?X.ms(C.me.createdAt):0;if((Date.parse(u.date)||0)<=joinedAt)return;if(String(DB.get('upd_seen',''))===String(u.v))return;
 const ov=document.getElementById('ov');if((ov&&ov.classList.contains('show'))||document.getElementById('maint'))return;
 const c=X.modal(`<div style="text-align:center;font-size:40px">🆕</div><h3 style="text-align:center;margin:4px 0 8px">Studio ${esc(u.v)}${u.title?' · '+esc(u.title):''}</h3><div style="max-height:46vh;overflow:auto">${(u.items||[]).slice(0,15).map(t=>`<div style="display:flex;gap:8px;padding:6px 0;font-size:14px"><span>✨</span><span style="word-break:break-word">${esc(t)}</span></div>`).join('')}</div><div class="row" style="justify-content:center"><button class="btn" id="updok">Got it</button></div>`,()=>DB.set('upd_seen',u.v));$('#updok').onclick=c}
loadUpd();setInterval(loadUpd,10*60*1000);setTimeout(()=>{if(C.user&&C.me)showUpdPopup()},4000);
// ---------- like / comment / save / share ----------
const BTNCSS=`
.btn{border-radius:999px!important;padding:11px 18px;position:relative;overflow:hidden;box-shadow:0 3px 0 color-mix(in srgb,var(--gold) 55%,#2b1d00 30%),0 8px 16px color-mix(in srgb,var(--gold) 25%,transparent);transition:transform .12s,box-shadow .12s,filter .2s;-webkit-tap-highlight-color:transparent}
.btn:active{transform:translateY(2px);box-shadow:0 1px 0 color-mix(in srgb,var(--gold) 55%,#2b1d00 30%),0 3px 8px color-mix(in srgb,var(--gold) 20%,transparent)}
.btn::after{content:'';position:absolute;top:0;left:-70%;width:45%;height:100%;background:linear-gradient(100deg,transparent,#ffffff55,transparent);transform:skewX(-20deg);animation:btnsh 5s ease-in-out infinite;pointer-events:none}
@keyframes btnsh{0%,70%{left:-70%}100%{left:140%}}
.btn.s{box-shadow:0 2px 0 var(--line);border:1.5px solid var(--line)}.btn.s::after{display:none}.btn.s:active{box-shadow:none}
.btn.d{box-shadow:0 2px 0 #e7c4b8}.btn.d::after{display:none}
.btn:disabled{opacity:.55;filter:grayscale(.3);box-shadow:none}.btn:disabled::after{display:none}
.chip{border:1.5px solid var(--line)}.chips .chip{padding:6px 13px;border-radius:999px;transition:transform .12s,background .2s}.chips .chip:active{transform:scale(.94)}
nav button{border-radius:999px!important;transition:transform .12s,box-shadow .2s}nav button:active{transform:scale(.94)}nav button.on{animation:navpop .35s ease}
@keyframes navpop{50%{transform:scale(1.08)}}
.pbar{display:flex;gap:6px;margin-top:10px}
.act{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;position:relative;padding:9px 4px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--deep);font:700 13px Quicksand,sans-serif;cursor:pointer;transition:transform .12s,background .2s,border-color .2s;-webkit-tap-highlight-color:transparent}
.act:active{transform:scale(.93)}
.act .ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.act .ic .sp{stroke:var(--gold)}
.act[data-like].on{background:linear-gradient(135deg,#ffe3ee,#fff1d6);border-color:#f2a7c3;color:#d6336c}.act[data-like].on .ic path:first-child{fill:#e84c88;stroke:#d6336c}
.act[data-sv].on{background:linear-gradient(135deg,#fff3c4,#ffe39a);border-color:var(--gold);color:#8a6d14}.act[data-sv].on .ic path:first-child{fill:var(--gold);stroke:#8a6d14}
.act .bst{position:absolute;left:50%;top:50%;font-style:normal;font-size:12px;pointer-events:none;animation:bstf .7s ease-out forwards}
@keyframes bstf{0%{transform:translate(-50%,-50%) rotate(var(--a)) translateY(0);opacity:1}100%{transform:translate(-50%,-50%) rotate(var(--a)) translateY(-34px);opacity:0}}
@media (prefers-reduced-motion:reduce){.btn::after,nav button.on,.act .bst{animation:none!important}}`;
const bst=document.createElement('style');bst.textContent=BTNCSS;document.head.appendChild(bst);
async function loadSavedExtra(){const have=new Set([...C.posts,...(C.extra||[])].map(p=>p.id));C.extra=C.extra||[];let add=false;
 for(const id of [...(C.saved||[])].slice(0,40)){if(have.has(id))continue;try{const s=await F().getDoc(F().doc(db(),'posts',id));if(s.exists()){C.extra.push({id,...s.data()});add=true;X.need([s.data().uid])}}catch{}}if(add&&tab=='feed')X.drawPosts()}
C.toggleSave=async id=>{if(!(C.user&&C.me))return;const has=C.saved&&C.saved.has(id);try{if(has){await F().deleteDoc(F().doc(db(),'users',me(),'saved',id));toast('Removed from Saved')}else{await F().setDoc(F().doc(db(),'users',me(),'saved',id),{at:F().serverTimestamp()});toast('Saved 🔖')}}catch(e){toast(X.msg(e))}};
// comments
C.openComments=id=>{const p=X.findPost(id);if(!p)return;let un=null,list=[],rto=null;
 const c=X.modal(`<div class="fsp"><div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><button class="btn s" id="cmx" style="padding:8px 14px">‹</button><h3 style="margin:0">Comments</h3></div><div id="cml" style="flex:1;min-height:0;overflow:auto;overscroll-behavior:contain"></div><div id="crb" class="rbar" style="display:none"></div><div class="row" style="flex-wrap:nowrap;margin:8px 0 0"><input id="cmi" maxlength="300" placeholder="Write a comment…"><button class="btn" id="cms">Send</button></div></div>`,()=>{if(un)un()});
 const rowC=x=>`<div class="item" style="align-items:flex-start;${x.parent?'margin-left:30px;':''}"><div style="display:flex;gap:10px;min-width:0;flex:1"><span data-cvp="${x.uid}" style="cursor:pointer">${X.av(x.uid,x.name,x.parent?28:34)}</span><div style="min-width:0"><div><b style="font-size:13px">${esc(X.disp(x.uid,x.name))}</b> <span style="font-size:11px;color:var(--mute)">${X.ago(X.ms(x.at))}</span></div>${x.to?`<div style="font-size:11px;color:var(--mute)">Replying to ${esc(x.to)}</div>`:''}<div style="font-size:14px;word-break:break-word">${esc(x.text)}</div><span data-crp="${x.id}" style="font-size:12px;font-weight:700;color:var(--mute);cursor:pointer;display:inline-block;padding:4px 0">Reply</span></div></div>${x.uid==me()||p.uid==me()?`<span data-cdel="${x.id}" style="cursor:pointer;padding:4px;color:var(--mute)">${SVG('<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>')}</span>`:''}</div>`;
 const paintCR=()=>{const b=$('#crb');if(!b)return;if(!rto){b.style.display='none';b.innerHTML='';return}b.style.display='flex';b.innerHTML=`<div class="rq"><b>Replying to ${esc(rto.name)}</b></div><span id="crx" class="rx" role="button" aria-label="Cancel reply">✕</span>`;$('#crx').onclick=()=>{rto=null;paintCR()}};
 const draw=()=>{const e=$('#cml');if(!e)return;const ids=new Set(list.map(x=>x.id)),tops=list.filter(x=>!x.parent||!ids.has(x.parent)),kids=pid=>list.filter(x=>x.parent==pid);
  e.innerHTML=list.length?tops.map(t=>rowC(t)+kids(t.id).map(rowC).join('')).join(''):'<div class="empty" style="padding:16px 0">No comments yet. Start the conversation.</div>';
  e.scrollTop=e.scrollHeight;e.querySelectorAll('[data-cvp]').forEach(b=>b.onclick=()=>{c();X.viewProfile(b.dataset.cvp)});
  e.querySelectorAll('[data-crp]').forEach(b=>b.onclick=()=>{const x=list.find(k=>k.id==b.dataset.crp);if(!x)return;rto={name:X.disp(x.uid,x.name).slice(0,30),parent:x.parent&&ids.has(x.parent)?x.parent:x.id};paintCR();const i=$('#cmi');if(i)i.focus()});
  e.querySelectorAll('[data-cdel]').forEach(b=>b.onclick=async()=>{try{const bt=F().writeBatch(db());bt.delete(F().doc(db(),'posts',id,'comments',b.dataset.cdel));bt.update(F().doc(db(),'posts',id),{commentCount:F().increment(-1)});await bt.commit()}catch(e2){toast(X.msg(e2))}})};
 un=F().onSnapshot(F().query(F().collection(db(),'posts',id,'comments'),F().orderBy('at','asc'),F().limitToLast(60)),s=>{list=s.docs.map(d=>({id:d.id,...d.data()}));X.need(list.map(x=>x.uid));draw()},e=>toast(X.msg(e)));
 $('#cmx').onclick=c;
 const send=async()=>{const t=$('#cmi').value.trim();if(!t)return;if(G.banned)return toast('Your account is suspended from posting');$('#cmi').value='';
  try{const bt=F().writeBatch(db());bt.set(F().doc(F().collection(db(),'posts',id,'comments')),Object.assign({uid:me(),name:C.me.name,handle:C.me.handle,text:t.slice(0,300),at:F().serverTimestamp()},rto?{to:rto.name,parent:rto.parent}:{}));rto=null;paintCR();bt.update(F().doc(db(),'posts',id),{commentCount:F().increment(1)});await bt.commit();award(3,'Commented 💬')}catch(e){toast(X.msg(e))}};
 $('#cms').onclick=send;$('#cmi').onkeydown=e=>e.key=='Enter'&&send()};
// share
const postLink=id=>location.origin+location.pathname+'?post='+id;
C.sharePost=id=>{const p=X.findPost(id);if(!p)return;const frs=C.fr.filter(f=>f.status=='accepted'),grs=G.groups.filter(x=>!x.adminOnly||isAdmin(x,me()));
 const snip=String(p.text||'Photo post').slice(0,90);const txt=`📌 ${p.name||'Someone'} on Studio: “${snip}${String(p.text||'').length>90?'…':''}”\n${postLink(id)}`;
 const row=(k,i,t,s2)=>`<label style="display:flex;gap:10px;align-items:center;padding:7px 0"><input type="checkbox" data-sk="${k}" style="width:20px;height:20px;flex:none">${i}<span style="min-width:0"><b style="font-size:14px">${esc(t)}</b>${s2?`<div style="font-size:11px;color:var(--mute)">${s2}</div>`:''}</span></label>`;
 const c=X.modal(`<h3>📤 Share with friends</h3><div style="max-height:40vh;overflow:auto">${frs.length||grs.length?(frs.length?'<div style="font-size:12px;font-weight:700;color:var(--mute)">FRIENDS</div>'+frs.map(f=>{const u=X.other(f);return row('f:'+f.id,X.av(u,X.disp(u),32),X.disp(u),'')}).join(''):'')+(grs.length?'<div style="font-size:12px;font-weight:700;color:var(--mute);margin-top:6px">GROUPS</div>'+grs.map(x=>row('g:'+x.id,gicon(x,32),x.name,(x.members||[]).length+' members')).join(''):''):'<div class="empty">Add a friend first to share with them</div>'}</div>
 <div class="row"><button class="btn" id="shs">Send</button><button class="btn s" id="shl">🔗 Copy link</button><button class="btn s" id="shm">⋯ More</button><button class="btn s" id="shx">Close</button></div>`);
 $('#shx').onclick=c;
 $('#shl').onclick=async()=>{try{await navigator.clipboard.writeText(postLink(id));toast('Link copied 🔗')}catch{toast(postLink(id))}};
 $('#shm').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'Studio',text:txt})}catch{}}else{try{await navigator.clipboard.writeText(txt);toast('Copied')}catch{toast('Sharing is not supported here')}}};
 $('#shs').onclick=async()=>{const ks=[...document.querySelectorAll('[data-sk]:checked')].map(x=>x.dataset.sk);if(!ks.length)return toast('Pick who to send it to');if(G.banned)return toast('Your account is suspended from posting');$('#shs').disabled=true;let ok=0;
  for(const k of ks){try{if(k.startsWith('f:'))await F().addDoc(F().collection(db(),'friendships',k.slice(2),'messages'),{from:me(),text:txt.slice(0,1000),at:F().serverTimestamp()});else await F().addDoc(F().collection(db(),'groups',k.slice(2),'messages'),{from:me(),kind:'text',text:txt.slice(0,1000),at:F().serverTimestamp()});ok++}catch{}}
  c();toast(ok?`Sent to ${ok} chat${ok>1?'s':''} ✅`:'Could not send');if(ok)award(3,'Shared a post 📤')}};
async function openPostById(id){try{const s=await F().getDoc(F().doc(db(),'posts',id));history.replaceState(null,'',location.pathname);if(!s.exists())return toast('That post is no longer available');const p={id,...s.data()};C.extra=C.extra||[];if(!C.extra.some(x=>x.id==id))C.extra.push(p);X.need([p.uid]);await sleep(300);
  const c=X.modal(`<div id="dlp">${X.postHtml(p)}</div><div class="row"><button class="btn s" id="dlx">Close</button></div>`);$('#dlx').onclick=c;X.bindPosts(document.getElementById('dlp'))}catch{}}
// ---------- post photo + cards to feed ----------
const PIC_MAX=720,PIC_LIM=90000;
function paintPostPic(){const e=document.getElementById('ppv');if(!e)return;e.innerHTML=C.pimg?`<span style="display:inline-flex;gap:6px;align-items:center"><img src="${C.pimg}" alt="" style="width:44px;height:44px;border-radius:10px;object-fit:cover"><span id="pprm" style="cursor:pointer;color:var(--danger)">✕</span></span>`:'';const r=document.getElementById('pprm');if(r)r.onclick=()=>{C.pimg=null;paintPostPic()}}
C.pickPostPic=()=>pickPhoto(PIC_MAX,.72,PIC_LIM,d=>{C.pimg=d;paintPostPic()});
async function postCard(){const cv=document.getElementById('cv'),q=$('#cq');if(!q||!q.value.trim())return toast('Write something first');if(!(C.user&&C.me))return toast('Sign in from the Feed tab first');if(G.banned)return toast('Your account is suspended from posting');
 const t=document.createElement('canvas');t.width=PIC_MAX;t.height=PIC_MAX;t.getContext('2d').drawImage(cv,0,0,PIC_MAX,PIC_MAX);let img='',qq=.8;for(let i=0;i<6;i++){img=t.toDataURL('image/jpeg',qq);if(img.length<=PIC_LIM)break;qq-=.1}
 if(img.length>PIC_LIM)return toast('That card is too detailed to post');
 const b=$('#cpost');b.disabled=true;try{await F().addDoc(F().collection(db(),'posts'),{uid:me(),name:C.me.name,handle:C.me.handle,type:'quote',title:'',author:($('#ca').value||'').trim().slice(0,60),text:q.value.trim().slice(0,3000),img,likeCount:0,likedBy:[],at:F().serverTimestamp()});toast('Posted to the feed 🌍');award(10,'Shared a card 🖋️')}catch(e){toast(X.msg(e))}b.disabled=false}
const _vc=V.cards;V.cards=function(){return _vc().replace('📤 Share</button>','📤 Share</button><button class="btn s" id="cpost">🌍 Post to feed</button>')};
// ---------- Sunday poll ----------
function pollHtml(){const p=G.poll;if(!p)return'';const tot=(p.yes||0)+(p.no||0),py=tot?Math.round((p.yes||0)/tot*100):0,voted=!!G.myVote;
 const kind={suggestion:'💡 Suggestion',update:'🆕 Update',vote:'🗳️ Vote'}[p.kind]||'🗳️ Poll';
 return `<div class="card" id="pollbox"><div style="display:flex;gap:8px;align-items:center"><span class="chip">${kind}</span><span style="font-size:12px;color:var(--mute)">from the Studio team</span></div><div style="font-weight:700;font-size:16px;margin:8px 0;word-break:break-word">${esc(p.q)}</div>
 ${voted?`<div style="font-size:13px;margin-bottom:6px">You voted <b>${G.myVote=='yes'?'👍 Yes':'👎 No'}</b>. Thank you!</div>`:`<div class="row" style="margin-top:0"><button class="btn" data-vote="yes">👍 Yes</button><button class="btn s" data-vote="no">👎 No</button></div>`}
 <div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:12px"><span>👍 Yes ${p.yes||0}</span><span>${tot} vote${tot==1?'':'s'}</span><span>👎 No ${p.no||0}</span></div><div style="height:10px;border-radius:6px;background:#e9d4cf;overflow:hidden;margin-top:4px"><div style="height:100%;width:${py}%;background:linear-gradient(90deg,var(--gold2),var(--gold))"></div></div></div></div>`}
function bindPoll(){document.querySelectorAll('[data-vote]').forEach(b=>b.onclick=async()=>{const p=G.poll;if(!p||G.myVote)return;if(G.banned)return toast('Your account is suspended');const v=b.dataset.vote;document.querySelectorAll('[data-vote]').forEach(x=>x.disabled=true);
 try{const bt=F().writeBatch(db());bt.set(F().doc(db(),'polls',p.id,'votes',me()),{v,at:F().serverTimestamp()});bt.update(F().doc(db(),'polls',p.id),{[v]:F().increment(1)});await bt.commit();G.myVote=v;toast('Vote counted ✅');award(5,'Voted in a poll 🗳️')}catch(e){document.querySelectorAll('[data-vote]').forEach(x=>x.disabled=false);toast(X.msg(e))}drawPoll()})}
function drawPoll(){const e=document.getElementById('pollbox');if(!e)return;e.outerHTML=pollHtml()||'<div id="pollbox"></div>';bindPoll()}
const _vs=V.sunday;V.sunday=function(){const base=_vs();return(C.user&&C.me&&G.poll)?pollHtml()+base:base};
// ---------- maintenance ----------
function paintMaint(){let o=document.getElementById('maint');const cfg=G.cfg,on=cfg&&cfg.maintenance&&!G.admin&&!/[?&]staff/.test(location.search);
 if(!on){if(o)o.remove();const bn=document.getElementById('maintbn');if(cfg&&cfg.maintenance&&G.admin){if(!bn){const d=document.createElement('div');d.id='maintbn';d.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:50;background:#E5484D;color:#fff;text-align:center;font-size:12px;padding:4px';d.textContent='🛠️ Maintenance mode is ON for everyone else';document.body.appendChild(d)}}else if(bn)bn.remove();return}
 if(!o){o=document.createElement('div');o.id='maint';o.style.cssText='position:fixed;inset:0;z-index:9999;background:linear-gradient(160deg,#FBF6EA,#EADFC0);display:flex;align-items:center;justify-content:center;text-align:center;padding:30px;color:#3B3220';document.body.appendChild(o)}
 o.innerHTML=`<div><div style="font-size:64px">🛠️</div><h2 style="font-family:'Playfair Display',serif;margin:8px 0">Studio is taking a short break</h2><p style="max-width:300px;margin:0 auto 16px">${esc(cfg.message||'We are making things better. Please check back soon.')}</p><button class="btn" id="mretry">Try again</button></div>`;o.querySelector('#mretry').onclick=()=>location.reload()}
(function waitCfg(){if(!C.ready||!C.db){setTimeout(waitCfg,500);return}try{F().onSnapshot(F().doc(db(),'config','site'),s=>{G.cfg=s.exists()?s.data():null;paintMaint()},()=>{});
 F().onSnapshot(F().doc(db(),'config','whatsnew'),s=>{G.wn=s.exists()?s.data():null;setTimeout(showWhatsNew,1500)},()=>{})}catch{setTimeout(waitCfg,1500)}})();
function wnStyle(bg){if(!bg)return{css:'',color:''};if(bg.kind=='img'&&bg.src)return{css:`background:linear-gradient(rgba(0,0,0,.52),rgba(0,0,0,.52)),url(${esc(bg.src)}) center/cover;`,color:'color:#fff;'};const cv=X.COVERS[bg.id];if(!cv)return{css:'',color:''};return{css:`background:linear-gradient(135deg,${cv[1]});`,color:bg.id==5?'color:#fff;':'color:#3B3220;'}}
function openWn(list,i,done,preview){const w=list[i],st=wnStyle(w.bg),n=list.length,items=(w.items||[]).slice(0,12);let nav=false;
 const c=X.modal(`<div style="margin:-22px;padding:22px;border-radius:24px;${st.css}${st.color}"><div class="wnpg">${n>1?(i+1)+' of '+n:(preview?'Preview':'New')}</div><h3 style="margin:6px 0 10px;${st.color?'color:inherit':''}">${esc(w.title||'What’s new in Studio')}</h3><div style="max-height:46vh;overflow:auto">${items.map(t=>`<div style="display:flex;gap:10px;padding:6px 0;font-size:14px"><span style="width:7px;height:7px;border-radius:50%;background:var(--gold);flex:none;margin-top:7px"></span><span style="word-break:break-word">${esc(t)}</span></div>`).join('')}</div>
 <div class="row" style="justify-content:space-between;align-items:center;margin-top:14px">${n>1?`<button class="btn s" id="wnpv" aria-label="Previous" ${i==0?'disabled':''}>‹</button>`:'<span></span>'}<button class="btn ${n>1&&i<n-1?'s':''}" id="wnok">${preview?'Close preview':(i==n-1?'Done':'Close')}</button>${n>1?`<button class="btn" id="wnnx" aria-label="Next" ${i==n-1?'disabled':''}>›</button>`:'<span></span>'}</div></div>`,()=>{if(!nav&&done)done()});
 $('#wnok').onclick=c;const pv=$('#wnpv'),nx=$('#wnnx');if(pv)pv.onclick=()=>{if(i==0)return;nav=true;c();openWn(list,i-1,done,preview)};if(nx)nx.onclick=()=>{if(i>=n-1)return;nav=true;c();openWn(list,i+1,done,preview)};return c}
function wnModal(w,after){return openWn([w],0,after,true)}
function wnSummary(list,done){const n=list.length,today=list.every(x=>new Date(x.atMs).toDateString()==new Date().toDateString());
 const c=X.modal(`<div style="text-align:center;padding:6px 0 2px"><div class="wnnum">${n}</div><h3 style="margin:12px 0 4px">${n==1?'update':'updates'} ${today?'today':'since your last visit'}</h3><div style="font-size:13px;color:var(--mute)">See what changed in Studio.</div></div><div class="row" style="justify-content:center"><button class="btn" id="wnshow">Show</button><button class="btn s" id="wnlater">Later</button></div>`);
 $('#wnlater').onclick=c;$('#wnshow').onclick=()=>{c();openWn(list,0,done)}}
async function showWhatsNew(){const w=G.wn;if(!w||!w.version||!(C.user&&C.me))return;if(String(DB.get('wn_seen',''))===String(w.version)||G.wnBusy)return;
 const busy=()=>{const ov=document.getElementById('ov');return(ov&&ov.classList.contains('show'))||document.getElementById('maint')};if(busy())return setTimeout(showWhatsNew,6000);
 G.wnBusy=1;let list=[];try{const s=await F().getDocs(F().query(F().collection(db(),'wnlog'),F().orderBy('at','desc'),F().limit(12)));const ts=DB.get('wn_ts',0),joined=C.me.createdAt?X.ms(C.me.createdAt):0;list=s.docs.map(d=>{const x=d.data();return Object.assign({},x,{atMs:x.at?X.ms(x.at):0})}).filter(x=>x.atMs>ts&&x.atMs>joined)}catch{}
 G.wnBusy=0;if(!list.length)list=[Object.assign({},w,{atMs:Date.now()})];if(busy())return setTimeout(showWhatsNew,6000);
 const newest=Math.max(...list.map(x=>x.atMs||0));wnSummary(list,()=>{DB.set('wn_seen',w.version);DB.set('wn_ts',newest)})}
// ---------- hidden admin panel ----------
let tapN=0,tapT=0;
function secretTap(){const now=Date.now();if(now-tapT>4000)tapN=0;tapT=now;tapN++;if(tapN>=6){tapN=0;if(G.admin)openAdmin()}}
const ADMCSS=`.adm{padding:2px 0}.adm-hd{display:flex;align-items:center;gap:12px;padding:4px 2px 12px}.adm-sh{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px;background:linear-gradient(135deg,var(--gold),#b8941f);box-shadow:0 4px 12px rgba(0,0,0,.25)}.adm-hd h3{margin:0;font-family:'Playfair Display',serif;font-size:20px}.adm-sub{font-size:12px;color:var(--mute);margin-top:2px}.adm-st{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}.adm-chip{font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;border:1px solid var(--line);color:var(--mute);background:var(--soft)}.adm-chip.ok{color:#2e9e5b;border-color:#2e9e5b66}.adm-chip.bad{color:#e5484d;border-color:#e5484d66}.adm-sec{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);margin:12px 4px 6px}.adm-row{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:11px 12px;margin:0 0 6px;border-radius:14px;border:1px solid var(--line);background:var(--soft);color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s,border-color .2s}.adm-row:active{transform:scale(.98);border-color:var(--gold)}.adm-ic{flex:none;width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:19px;background:var(--card);border:1px solid var(--line)}.adm-tx{flex:1;min-width:0;display:flex;flex-direction:column}.adm-tx b{font-size:14px}.adm-tx small{font-size:12px;color:var(--mute);margin-top:1px}.adm-ch{flex:none;color:var(--mute);font-size:20px}.adm-bd{flex:none;min-width:22px;height:22px;border-radius:11px;background:#e5484d;color:#fff;font-size:11px;font-weight:700;line-height:22px;text-align:center;padding:0 6px}`;
(function(){const st=document.createElement('style');st.textContent=ADMCSS;document.head.appendChild(st)})();
function openAdmin(){const cfg=G.cfg||{},mOn=!!cfg.maintenance,pl=G.poll;
 const row=(id,ic,t,sub,extra)=>`<button class="adm-row" id="${id}"><span class="adm-ic">${ic}</span><span class="adm-tx"><b>${t}</b><small>${sub}</small></span>${extra||''}<span class="adm-ch">›</span></button>`;
 const c=X.modal(`<div class="adm"><div class="adm-hd"><div class="adm-sh">🛡️</div><div><h3>Admin console</h3><div class="adm-sub">Signed in as ${esc((C.me&&C.me.handle)||'admin')}</div></div></div>
 <div class="adm-st"><span class="adm-chip ${mOn?'bad':'ok'}">${mOn?'● Maintenance on':'● App live'}</span><span class="adm-chip ${pl?'ok':''}">${pl?'Poll running':'No live poll'}</span></div>
 <div class="adm-st" id="adst" style="cursor:pointer"><span class="adm-chip" id="adtot">👥 … users</span><span class="adm-chip" id="adon">🟢 … online</span></div>
 <div class="adm-sec">Community</div>
 ${row('ad1','🗳️','Polls','Ask users yes / no questions')}
 ${row('ad2','📣','Announcements','Send a message to every mailbox')}
 ${row('ad5','🆕','What’s new popup','Tell users about new features')}
 <div class="adm-sec">Safety</div>
 ${row('ad4','🚩','Reports and suspensions','Review reported posts and users','<span class="adm-bd" id="adbd" style="display:none"></span>')}
 <div class="adm-sec">System</div>
 ${row('ad3','🛠️','Maintenance mode',mOn?'Currently ON for everyone else':'Currently OFF')}
 <div class="row" style="margin-top:10px"><button class="btn s" id="adx">Close</button></div></div>`);
 $('#adx').onclick=c;$('#ad1').onclick=()=>{c();adminPolls()};$('#ad2').onclick=()=>{c();adminAnn()};$('#ad3').onclick=()=>{c();adminMaint()};$('#ad4').onclick=()=>{c();adminReports()};$('#ad5').onclick=()=>{c();adminWhatsNew()};
 const stats=async()=>{const t=$('#adtot'),o=$('#adon');if(!t||!o)return;t.textContent='👥 … users';o.textContent='🟢 … online';
  try{const n=await F().getCountFromServer(F().collection(db(),'users'));if($('#adtot'))$('#adtot').textContent='👥 '+n.data().count+' users'}catch(e){if($('#adtot'))$('#adtot').textContent='👥 —'}
  try{const n=await F().getCountFromServer(F().query(F().collection(db(),'presence'),F().where('at','>=',F().Timestamp.fromMillis(Date.now()-5*60000))));if($('#adon'))$('#adon').textContent='🟢 '+n.data().count+' online'}catch(e){if($('#adon'))$('#adon').textContent='🟢 — online'}};
 $('#adst').onclick=stats;stats();
 (async()=>{try{const rs=await F().getDocs(F().query(F().collection(db(),'reports'),F().limit(300)));const n=new Set(rs.docs.map(d=>d.data().postId)).size;const b=$('#adbd');if(b&&n){b.textContent=n>99?'99+':n;b.style.display='block'}}catch(e){}})()}
function adminPolls(){let kind='suggestion';const list=(G.polls||[]);
 const c=X.modal(`<h3>🗳️ Polls</h3><textarea id="apq" maxlength="200" placeholder="Ask a yes / no question, e.g. Should we add voice notes?" style="min-height:70px"></textarea><div class="chips" id="apk" style="margin-top:8px"></div><div class="row"><button class="btn" id="apgo">Publish poll</button><button class="btn s" id="apx">Back</button></div>
 <b style="font-size:13px">Recent polls</b><div style="max-height:30vh;overflow:auto">${list.length?list.map(p=>`<div class="item" style="align-items:center"><div style="min-width:0"><div style="font-size:13px;word-break:break-word">${esc(p.q)}</div><div style="font-size:12px;color:var(--mute)">${p.active?'🟢 Live':'⚪ Closed'} · 👍 ${p.yes||0} · 👎 ${p.no||0}</div></div><div class="row" style="margin:0">${p.active?`<button class="btn s" data-pc="${p.id}">Close</button>`:''}<button class="btn d" data-pd="${p.id}">🗑️</button></div></div>`).join(''):'<div class="empty">No polls yet</div>'}</div>`);
 const dk=()=>{$('#apk').innerHTML=[['suggestion','💡 Suggestion'],['update','🆕 Update'],['vote','🗳️ Vote']].map(([k,l])=>`<span class="chip ${kind==k?'on':''}" data-k="${k}" style="cursor:pointer">${l}</span>`).join('');$('#apk').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{kind=b.dataset.k;dk()})};dk();
 $('#apx').onclick=()=>{c();openAdmin()};
 $('#apgo').onclick=async()=>{const q=$('#apq').value.trim();if(!q)return toast('Type the question');$('#apgo').disabled=true;try{for(const p of list.filter(x=>x.active))await F().updateDoc(F().doc(db(),'polls',p.id),{active:false});await F().addDoc(F().collection(db(),'polls'),{q:q.slice(0,200),kind,yes:0,no:0,active:true,at:F().serverTimestamp()});c();toast('Poll is live ✅')}catch(e){$('#apgo').disabled=false;toast(X.msg(e))}};
 document.querySelectorAll('[data-pc]').forEach(b=>b.onclick=async()=>{try{await F().updateDoc(F().doc(db(),'polls',b.dataset.pc),{active:false});c();adminPolls()}catch(e){toast(X.msg(e))}});
 document.querySelectorAll('[data-pd]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete this poll?'))return;try{await F().deleteDoc(F().doc(db(),'polls',b.dataset.pd));c();setTimeout(adminPolls,200)}catch(e){toast(X.msg(e))}})}
function adminWhatsNew(d){const w=d||G.wn||{};let bg=w.bg||null;const c=X.modal(`<h3>🆕 What’s new popup</h3><p style="font-size:13px;color:var(--mute);margin:0 0 6px">Everyone sees this once the next time they open the app. Put one feature on each line.</p><input id="wnt" maxlength="60" placeholder="Title" value="${esc(w.title||'What’s new in Studio')}"><textarea id="wni" style="min-height:130px;margin-top:8px" placeholder="Groups with join codes&#10;Photo posts&#10;Save and share posts">${esc((w.items||[]).join('\n'))}</textarea><button class="btn s" id="wnclr" style="padding:5px 12px;margin-top:6px">🧹 Clear text</button><div style="font-size:13px;font-weight:700;margin-top:10px">Popup background</div><div id="wnsw" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0"></div><div class="row" style="justify-content:flex-start;margin:0"><button class="btn s" id="wnph" style="padding:6px 12px">📷 Photo</button><button class="btn s" id="wnrm" style="padding:6px 12px">No background</button></div><div id="wnpv" style="margin-top:8px;border-radius:16px;padding:16px;text-align:center;font-weight:700;border:1px solid var(--line)">Background preview</div><label style="display:flex;gap:10px;align-items:center;margin-top:8px"><input type="checkbox" id="wnm" ${w.mail===false?'':'checked'} style="width:20px;height:20px;flex:none"><span>Also send it to everyone’s mailbox</span></label><div class="row"><button class="btn" id="wns">Publish</button><button class="btn s" id="wnpr">👁️ Preview</button><button class="btn s" id="wnx">Back</button></div>`);
 const drawBg=()=>{const st=wnStyle(bg),pv=$('#wnpv');pv.style.cssText='margin-top:8px;border-radius:16px;padding:16px;text-align:center;font-weight:700;border:1px solid var(--line);'+st.css+st.color;$('#wnsw').innerHTML=X.COVERS.map((v,i)=>`<span class="sws" data-wb="${i}" style="background:linear-gradient(135deg,${v[1]});${bg&&bg.kind=='grad'&&bg.id==i?'outline:2px solid var(--gold)':''}"></span>`).join('');document.querySelectorAll('[data-wb]').forEach(s=>s.onclick=()=>{bg={kind:'grad',id:+s.dataset.wb};drawBg()})};drawBg();
 $('#wnph').onclick=()=>pickPhoto(720,.72,110000,d=>{bg={kind:'img',src:d};drawBg()});$('#wnrm').onclick=()=>{bg=null;drawBg()};
 $('#wnclr').onclick=()=>{$('#wni').value='';$('#wnt').value='';$('#wni').focus()};
 $('#wnpr').onclick=()=>{const t=$('#wnt').value.trim()||'What’s new in Studio',items=$('#wni').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,12).map(x=>x.slice(0,120));if(!items.length)return toast('Add at least one line');const mail=$('#wnm').checked;c();wnModal({title:t,items,bg},()=>adminWhatsNew({title:t,items,bg,mail}))};
 $('#wnx').onclick=()=>{c();openAdmin()};$('#wns').onclick=async()=>{const t=$('#wnt').value.trim()||'What’s new in Studio',items=$('#wni').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,12).map(x=>x.slice(0,120));if(!items.length)return toast('Add at least one line');$('#wns').disabled=true;
  try{await F().setDoc(F().doc(db(),'config','whatsnew'),Object.assign({version:String(Date.now()),title:t.slice(0,60),items},bg?{bg}:{}));try{await F().addDoc(F().collection(db(),'wnlog'),Object.assign({title:t.slice(0,60),items,at:F().serverTimestamp()},bg?{bg}:{}))}catch(e3){}if($('#wnm').checked)await F().addDoc(F().collection(db(),'announcements'),{title:t.slice(0,60),body:items.map(x=>'• '+x).join('\n').slice(0,300),at:F().serverTimestamp()});c();toast('Published 🎉')}catch(e){$('#wns').disabled=false;toast(X.msg(e))}}}
function adminAnn(){const c=X.modal(`<h3>📣 Announcement</h3><p style="font-size:13px;color:var(--mute);margin:0 0 6px">Appears in everyone's mailbox as a message from the Studio team.</p><input id="anv" maxlength="60" placeholder="Title"><textarea id="anb" maxlength="300" placeholder="Message" style="min-height:90px;margin-top:8px"></textarea><div class="row"><button class="btn" id="ans">Send to everyone</button><button class="btn s" id="anx">Back</button></div><div style="font-size:13px;font-weight:700;margin-top:12px">Old messages in mailboxes</div><div id="anl" style="max-height:26vh;overflow:auto"></div>`);
 const drawAnl=()=>{const e=$('#anl');if(!e)return;e.innerHTML=(G.ann||[]).length?(G.ann||[]).map(a=>`<div class="item" style="align-items:center"><div style="min-width:0;font-size:13px;word-break:break-word"><b>${esc(a.title||'')}</b><div style="color:var(--mute);font-size:11px">${X.ago(X.ms(a.at))}</div></div><button class="btn d" data-andel="${a.id}" style="padding:4px 10px">Delete</button></div>`).join(''):'<div class="empty">No messages</div>';e.querySelectorAll('[data-andel]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await F().deleteDoc(F().doc(db(),'announcements',b.dataset.andel));toast('Deleted');setTimeout(drawAnl,400)}catch(er){b.disabled=false;toast(X.msg(er))}})};drawAnl();
 $('#anx').onclick=()=>{c();openAdmin()};$('#ans').onclick=async()=>{const t=$('#anv').value.trim(),b=$('#anb').value.trim();if(!t||!b)return toast('Add a title and a message');$('#ans').disabled=true;try{await F().addDoc(F().collection(db(),'announcements'),{title:t,body:b,at:F().serverTimestamp()});c();toast('Sent 📣')}catch(e){$('#ans').disabled=false;toast(X.msg(e))}}}
function adminMaint(){const cfg=G.cfg||{};const c=X.modal(`<h3>🛠️ Maintenance mode</h3><p style="font-size:13px;color:var(--mute);margin:0 0 6px">When ON, everyone except admins sees a "taking a break" screen. You can still use the app. If you get locked out, open the site with <b>?staff</b> at the end of the address.</p><textarea id="mmm" maxlength="200" placeholder="Message shown to users" style="min-height:70px">${esc(cfg.message||'We are making things better. Please check back soon.')}</textarea><label style="display:flex;gap:10px;align-items:center;margin-top:10px"><input type="checkbox" id="mmo" ${cfg.maintenance?'checked':''} style="width:20px;height:20px;flex:none"><b>Maintenance is ON</b></label><div class="row"><button class="btn" id="mms">Save</button><button class="btn s" id="mmx">Back</button></div>`);
 $('#mmx').onclick=()=>{c();openAdmin()};$('#mms').onclick=async()=>{try{await F().setDoc(F().doc(db(),'config','site'),{maintenance:!!$('#mmo').checked,message:$('#mmm').value.trim().slice(0,200)});c();toast('Saved ✅')}catch(e){toast(X.msg(e))}}}
async function adminReports(){const c=X.modal(`<h3>🚩 Reports</h3><div id="arb"><div class="empty">Loading…</div></div><div class="row"><button class="btn s" id="arx">Back</button></div>`);$('#arx').onclick=()=>{c();openAdmin()};
 try{const rs=await F().getDocs(F().query(F().collection(db(),'reports'),F().limit(300)));const byPost={};rs.docs.forEach(d=>{const x=d.data();(byPost[x.postId]=byPost[x.postId]||[]).push(d.ref)});
  const ids=Object.keys(byPost);const posts={};await Promise.all(ids.map(async id=>{try{const s=await F().getDoc(F().doc(db(),'posts',id));if(s.exists())posts[id]={id,...s.data()}}catch{}}));
  const byUser={};ids.forEach(id=>{const p=posts[id];if(!p)return;const u=byUser[p.uid]=byUser[p.uid]||{uid:p.uid,name:p.name,handle:p.handle,n:0,posts:[]};u.n+=byPost[id].length;u.posts.push(p)});
  const bans=await F().getDocs(F().query(F().collection(db(),'bans'),F().limit(100)));const banned=new Set(bans.docs.map(d=>d.id));
  const users=Object.values(byUser).sort((a,b)=>b.n-a.n);const box=$('#arb');
  box.innerHTML=(users.length?users.map(u=>`<div class="card" style="padding:12px;margin-bottom:8px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b>${esc(u.name||'User')}</b> <span style="color:var(--mute);font-size:12px">@${esc(u.handle||'')}</span><div style="font-size:12px;color:var(--danger)">🚩 ${u.n} report${u.n>1?'s':''} · ${u.posts.length} post${u.posts.length>1?'s':''}</div></div>${banned.has(u.uid)?`<button class="btn s" data-unban="${u.uid}">Unsuspend</button>`:`<button class="btn d" data-ban="${u.uid}">Suspend</button>`}</div>${u.posts.map(p=>`<div style="font-size:13px;border-top:1px dashed var(--line);margin-top:8px;padding-top:6px;word-break:break-word">“${esc(String(p.text||'(photo)').slice(0,120))}” <span style="color:var(--mute)">· ${byPost[p.id].length}🚩</span><div class="row" style="margin-top:4px"><button class="btn s" data-dp="${p.id}" style="padding:4px 10px">Delete post</button><button class="btn s" data-ok="${p.id}" style="padding:4px 10px">Dismiss</button></div></div>`).join('')}</div>`).join(''):'<div class="empty"><b>✅</b>No reports</div>')+(banned.size?`<div style="font-size:12px;color:var(--mute);margin-top:6px">Suspended now: ${banned.size}</div>`:'');
  const done=async fn=>{try{await fn();c();adminReports()}catch(e){toast(X.msg(e))}};
  box.querySelectorAll('[data-ban]').forEach(b=>b.onclick=()=>done(()=>F().setDoc(F().doc(db(),'bans',b.dataset.ban),{by:me(),at:F().serverTimestamp()})));
  box.querySelectorAll('[data-unban]').forEach(b=>b.onclick=()=>done(()=>F().deleteDoc(F().doc(db(),'bans',b.dataset.unban))));
  box.querySelectorAll('[data-dp]').forEach(b=>b.onclick=()=>done(async()=>{await F().deleteDoc(F().doc(db(),'posts',b.dataset.dp));for(const r of byPost[b.dataset.dp])await F().deleteDoc(r)}));
  box.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>done(async()=>{for(const r of byPost[b.dataset.ok])await F().deleteDoc(r)}))}
 catch(e){const b=$('#arb');if(b)b.innerHTML=`<div class="empty">${esc(X.msg(e))}</div>`}}
// ---------- my profile card (More tab) ----------
function coverPhoto(){pickPhoto(720,.74,86000,async d=>{const old=C.me.cover||{};const cv={kind:'img',id:old.id||6,src:d,stickers:old.stickers||[]};
 try{await F().updateDoc(F().doc(db(),'users',me()),{cover:cv});C.me.cover=cv;C.users[me()]=C.me;toast('Cover updated ✨');if(tab=='more')render()}catch(e){toast(X.msg(e))}})}
function myCard(){const u=C.me,i=lvl(u.xp||0),nl=Math.max(0,Math.ceil(((u.nameChangedAt?X.ms(u.nameChangedAt):0)+12*DAY-Date.now())/DAY)),hl=Math.max(0,Math.ceil(((u.handleChangedAt?X.ms(u.handleChangedAt):0)+30*DAY-Date.now())/DAY));
 return `<div class="card" style="padding:0;overflow:hidden"><div style="position:relative">${X.coverHtml(u.cover,170).replace('border-radius:16px','border-radius:0')}<button class="btn s" id="mpcov" style="position:absolute;right:10px;top:10px;padding:8px 12px;background:#000a;color:#fff;border:0">🖼️ Cover</button></div>
 <div style="padding:0 16px 16px"><div style="display:flex;align-items:flex-end;justify-content:space-between;margin-top:-44px"><div style="position:relative"><div id="mpav" style="cursor:zoom-in">${fxAv(me(),u,84)}</div><button id="mpcam" style="z-index:5;position:absolute;right:-2px;bottom:-2px;width:32px;height:32px;border-radius:50%;border:2px solid var(--card);background:var(--gold);color:#fff;font-size:15px;cursor:pointer;padding:0">📷</button></div><button class="btn s" id="mped">✏️ Edit</button></div>
 <h3 style="margin:10px 0 0;font-family:'Playfair Display',serif">${esc(u.name)}</h3><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px"><span style="color:var(--mute)">@${esc(u.handle)}</span><span class="chip" id="mplv" style="user-select:none">${LEVELS[i][1]} Lv ${i+1} ${LEVELS[i][2]}</span><span class="chip">⚡ ${u.xp||0} XP</span></div>
 ${(()=>{const j=joined(u);return (j.txt?`<div style="font-size:12px;color:var(--mute);margin-top:6px">📅 ${esc(j.txt)}</div>`:'')+(j.years>=1?`<div style="margin-top:6px"><span class="anv">🎂 ${j.years} year${j.years>1?'s':''} with Studio</span></div>`:'')})()}<p style="margin:10px 0 0;font-size:14px">${u.bio?esc(u.bio):'<span style="color:var(--mute)">No bio yet. Tap Edit to add one.</span>'}</p>
 <p style="margin:10px 0 0;font-size:12px;color:var(--mute)">Photo: change any time · Name: once every 12 days${nl?` (locked ${nl} more)`:''} · Username: once every 30 days${hl?` (locked ${hl} more)`:''}</p></div></div>`}
function bindMy(){const q=id=>document.getElementById(id);if(!q('mpcov'))return;q('mpcov').onclick=coverPhoto;if(q('mplv'))q('mplv').onclick=secretTap;q('mpcam').onclick=X.changePhoto;q('mped').onclick=X.editProfile;
 q('mpav').onclick=()=>{const u=C.me;if(!u.avatar)return X.changePhoto();const c=X.modal(`<img src="${esc(u.avatar)}" alt="" style="width:100%;border-radius:18px;display:block"><div class="row"><button class="btn s" id="mpz">Close</button></div>`);$('#mpz').onclick=c}}
const _vm=V.more;V.more=function(){const b=_vm();return(C.user&&C.me)?myCard()+b:b};
// ---------- wiring ----------
const _vf=V.friends;V.friends=function(){const base=_vf();if(!(C.user&&C.me)||C.chat)return base;
 if(G.gid&&cur())return barHtml()+chatHtml();return barHtml()+segHtml()+(G.sub=='gr'?listHtml():base)};
const _vfeed=V.feed;V.feed=function(){const base=_vfeed();return(C.user&&C.me)?barHtml()+base:base};
const _b=bind;bind=function(){_b();if(!ensure())return;if(tab=='more'){bindMy();return}
 if(tab=='cards'){const cp=$('#cpost');if(cp)cp.onclick=postCard;return}
 if(tab=='sunday'){bindPoll();return}
 if(tab=='feed'){const pp=$('#ppic');if(pp)pp.onclick=C.pickPostPic;paintPostPic()}if(tab!='feed'&&tab!='friends')return;bindBar();
 if(tab=='friends'&&!C.chat){if(G.gid&&cur()){bindChat();return}
  document.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{G.sub=b.dataset.sub;render()});
  if(G.sub=='gr'){const n=$('#gnew');if(n)n.onclick=newGroup;const jn=$('#gjoin');if(jn)jn.onclick=joinModal;drawGList()}}};
})();
