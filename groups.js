/* Studio add-on: Groups + Sparks (needs cloud.js) */
(function(){
if(!window.C||!C.X||!C.ok)return;
const X=C.X,F=()=>X.F(),db=()=>C.db,me=()=>C.user.uid;
const COV=X.COVERS,DAY=864e5;
const G={sub:'fr',groups:[],gid:null,msgs:[],sparks:[],u:null,unG:null,unS:null,unM:null};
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
// ---------- lifecycle ----------
function reset(){[G.unG,G.unS,G.unM].forEach(f=>{try{f&&f()}catch{}});G.unG=G.unS=G.unM=null;G.groups=[];G.sparks=[];G.gid=null;G.msgs=[];G.u=null;SV.open=false}
function start(){G.u=C.user;
 G.unG=F().onSnapshot(F().query(F().collection(db(),'groups'),F().where('members','array-contains',me())),s=>{G.groups=s.docs.map(d=>({id:d.id,...d.data()}));G.groups.sort((a,b)=>X.ms(b.at)-X.ms(a.at));X.need(G.groups.flatMap(g=>g.members||[]));
  if(G.gid&&!cur()){closeG(true);toast('You are no longer in that group')}else{const sc=document.querySelector('[data-sub="gr"]');if(sc)sc.textContent='💬 Groups ('+G.groups.length+')';if(G.gid&&tab=='friends'&&!document.getElementById('gml')&&!C.chat)render();else{drawGList();drawGHead();drawGMsgs()}}},e=>toast(X.msg(e)));
 G.unS=F().onSnapshot(F().query(F().collection(db(),'sparks'),F().where('at','>',F().Timestamp.fromMillis(Date.now()-DAY)),F().orderBy('at','desc'),F().limit(100)),s=>{G.sparks=s.docs.map(d=>({id:d.id,...d.data()}));X.need(G.sparks.map(x=>x.uid));drawBar();if(SV.open)drawSpark()},e=>toast(X.msg(e)));
 C.unsubs.push(()=>reset());cleanOld()}
async function cleanOld(){try{const s=await F().getDocs(F().query(F().collection(db(),'sparks'),F().where('uid','==',me())));for(const d of s.docs){if(Date.now()-X.ms(d.data().at)>DAY+36e5)await F().deleteDoc(d.ref)}}catch{}}
function ensure(){const on=!!(C.user&&C.me);if(!on){if(G.u)reset();return false}if(G.u!==C.user){reset();start()}return true}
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
 X.modal('<div id="spc"></div>',()=>{SV.open=false});drawSpark()}
function drawSpark(){const box=document.getElementById('spc');if(!box){SV.open=false;return}
 const l=byUser()[SV.uid]||[];if(!l.length){window._dc&&window._dc();return}if(SV.i>=l.length)SV.i=l.length-1;if(SV.i<0)SV.i=0;const sp=l[SV.i],mine=sp.uid==me(),liked=(sp.likedBy||[]).includes(me());
 if(!mine&&!(sp.viewers||[]).includes(me())&&!SV.seen[sp.id]){SV.seen[sp.id]=1;F().updateDoc(F().doc(db(),'sparks',sp.id),{viewers:F().arrayUnion(me())}).catch(()=>{})}
 if(SV.list){const ids=[...new Set([...(sp.viewers||[]),...(sp.likedBy||[])])].filter(u=>u!=sp.uid);
  box.innerHTML=`<h3>👁 Seen by ${(sp.viewers||[]).length} · ❤️ ${(sp.likedBy||[]).length}</h3><div style="max-height:50vh;overflow:auto">${ids.length?ids.map(u=>`<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center;cursor:pointer" data-vp="${u}">${X.av(u,uname(u),38)}<b>${esc(uname(u))}</b></div><span>${(sp.likedBy||[]).includes(u)?'❤️':''}</span></div>`).join(''):'<div class="empty">Nobody yet</div>'}</div><div class="row"><button class="btn s" id="spb">Back</button></div>`;
  users(ids).then(()=>{if(SV.list&&document.getElementById('spc')){box.querySelectorAll('[data-vp]').forEach(e=>{const u=e.dataset.vp;e.innerHTML=X.av(u,uname(u),38)+`<b>${esc(uname(u))}</b>`})}});
  $('#spb').onclick=()=>{SV.list=false;drawSpark()};box.querySelectorAll('[data-vp]').forEach(e=>e.onclick=()=>{window._dc&&window._dc();X.viewProfile(e.dataset.vp)});return}
 const body=sp.kind=='img'&&sp.img?`<div style="height:54vh;border-radius:18px;background:#111 url(${esc(sp.img)}) center/contain no-repeat;position:relative">${sp.text?`<div style="position:absolute;left:0;right:0;bottom:0;padding:12px;color:#fff;background:linear-gradient(transparent,#000a);border-radius:0 0 18px 18px">${esc(sp.text)}</div>`:''}</div>`:
 `<div style="height:54vh;border-radius:18px;display:flex;align-items:center;justify-content:center;text-align:center;padding:22px;color:#fff;font:700 22px 'Playfair Display',serif;text-shadow:0 1px 6px #0006;word-break:break-word;background:linear-gradient(160deg,${(COV[sp.bg]||COV[6])[1]})">${esc(sp.text||'')}</div>`;
 box.innerHTML=`<div style="display:flex;gap:4px;margin-bottom:8px">${l.map((x,k)=>`<div style="flex:1;height:4px;border-radius:3px;background:${k<=SV.i?'var(--gold)':'var(--line)'}"></div>`).join('')}</div>
 <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;cursor:pointer" id="sph">${X.av(sp.uid,uname(sp.uid,sp.name),36)}<div><b>${esc(mine?'You':uname(sp.uid,sp.name))}</b><div style="font-size:11px;color:var(--mute)">${X.ago(X.ms(sp.at))}</div></div></div>
 <div id="spbody" style="cursor:pointer">${body}</div>
 <div class="row" style="justify-content:space-between">${mine?`<button class="btn s" id="spseen">👁 ${(sp.viewers||[]).length} · ❤️ ${(sp.likedBy||[]).length}</button><button class="btn d" id="spdel">${SV.del?'Tap again to delete':'🗑️ Delete'}</button>`:`<button class="btn ${liked?'':'s'}" id="splike">${liked?'❤️ Liked':'🤍 Like'} · ${(sp.likedBy||[]).length}</button>`}<button class="btn s" id="spx">Close</button></div>`;
 $('#spx').onclick=()=>window._dc&&window._dc();
 $('#sph').onclick=()=>{window._dc&&window._dc();X.viewProfile(sp.uid)};
 $('#spbody').onclick=e=>{const r=e.currentTarget.getBoundingClientRect();if(e.clientX-r.left<r.width/2){if(SV.i>0){SV.i--;SV.del=false;drawSpark()}}else if(SV.i<l.length-1){SV.i++;SV.del=false;drawSpark()}else window._dc&&window._dc()};
 const lk=$('#splike');if(lk)lk.onclick=()=>F().updateDoc(F().doc(db(),'sparks',sp.id),{likedBy:liked?F().arrayRemove(me()):F().arrayUnion(me())}).catch(e=>toast(X.msg(e)));
 const sn=$('#spseen');if(sn)sn.onclick=()=>{SV.list=true;drawSpark()};
 const dl=$('#spdel');if(dl)dl.onclick=async()=>{if(!SV.del){SV.del=true;drawSpark();setTimeout(()=>{SV.del=false;if(SV.open&&!SV.list)drawSpark()},3000);return}try{await F().deleteDoc(F().doc(db(),'sparks',sp.id));toast('Spark deleted')}catch(e){toast(X.msg(e))}}}
// ---------- groups: list ----------
function segHtml(){const on=(k)=>G.sub==k?'background:var(--gold);color:#fff':'';return `<div class="chips"><span class="chip" data-sub="fr" style="${on('fr')}">👥 Friends</span><span class="chip" data-sub="gr" style="${on('gr')}">💬 Groups (${G.groups.length})</span></div>`}
function listHtml(){return `<div class="card"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1">💬 Your groups</b><button class="btn" id="gnew">＋ New group</button></div><div id="glist" style="margin-top:6px"></div></div>`}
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
  try{const ref=F().doc(F().collection(db(),'groups'));const doc0={name:name.slice(0,40),icon,theme,owner:me(),members:[me()],mrole:{[me()]:{rank:'owner',title:'Founder',canAdd:true,canEdit:true}},at:F().serverTimestamp()};if(wall)doc0.wall=wall;await F().setDoc(ref,doc0);
   let fail=0;for(const u of picks){try{await addMember(ref.id,u)}catch{fail++}}
   c();toast(fail?`Group created. ${fail} friend(s) could not be added`:'Group created ✨');award(10,'Started a group 💬');openG(ref.id)}
  catch(e){$('#gok').disabled=false;$('#gok').textContent='Create';toast(X.msg(e))}}}
function addMember(gid,u){return F().updateDoc(F().doc(db(),'groups',gid),{members:F().arrayUnion(u),['mrole.'+u]:{rank:'member',title:'',canAdd:false,canEdit:false}})}
// ---------- groups: chat ----------
function openG(id){closeM();G.gid=id;G.msgs=[];G.pick='';
 G.unM=F().onSnapshot(F().query(F().collection(db(),'groups',id,'messages'),F().orderBy('at','asc'),F().limitToLast(60)),s=>{G.msgs=s.docs.map(d=>({id:d.id,...d.data()}));drawGMsgs()},e=>toast(X.msg(e)));render()}
function closeM(){if(G.unM){try{G.unM()}catch{}G.unM=null}}
function closeG(quiet){closeM();G.gid=null;G.msgs=[];if(!quiet||['friends'].includes(tab))render()}
function chatHtml(){const g=cur();if(!g)return '';
 return `<div class="card" style="padding:12px"><div style="display:flex;gap:10px;align-items:center"><button class="btn s" id="gback">‹</button><div id="ghead" style="display:flex;gap:10px;align-items:center;flex:1;cursor:pointer;min-width:0"></div></div>
 <div class="chat" id="gml" style="margin:10px 0;border-radius:16px;padding:10px;max-height:50vh;min-height:200px;background:${wallCss(g).replace(/"/g,'')}"></div>
 <div id="gpick" style="display:none;margin-bottom:8px"></div>
 <div class="row" style="margin:0 0 8px"><button class="btn s" id="gemo">😊 Emoji</button><button class="btn s" id="gstk">🏷️ Stickers</button><button class="btn s" id="gimg">📷 Photo</button><button class="btn s" id="gwork">📝 Share work</button>${canEdit(g,me())?'<button class="btn s" id="gwall">🖼️ Wallpaper</button>':''}</div>
 ${g.adminOnly&&!isAdmin(g,me())?'<div class="empty" style="padding:10px 0">🔒 Only admins can send messages in this group.</div>':'<div class="row" style="flex-wrap:nowrap;margin:0"><input id="gi" placeholder="Message" maxlength="1000"><button class="btn" id="gsend">Send</button></div>'}</div>`}
function drawGHead(){const e=document.getElementById('ghead'),g=cur();if(!e||!g)return;e.innerHTML=`${gicon(g,40)}<div style="min-width:0"><b>${esc(g.name)}</b><div style="color:var(--mute);font-size:11px">${(g.members||[]).length} members · tap for info</div></div>`;
 const bg=document.getElementById('gml');if(bg)bg.style.background=wallCss(g)}
function drawGMsgs(){const e=document.getElementById('gml'),g=cur();if(!e||!g)return;const m=me(),adm=isAdmin(g,m);
 e.innerHTML=G.msgs.length?G.msgs.map(x=>{const mine=x.from==m,r=rl(g,x.from);let body;
  if(x.deleted)body='<div class="b bot" style="max-width:100%;opacity:.7;font-style:italic">🚫 Message deleted</div>';
  else if(x.kind=='sticker')body=`<div style="font-size:56px;line-height:1.1">${esc(x.text)}</div>`;
  else{const inner=(x.kind=='img'&&x.img?`<img src="${esc(x.img)}" alt="photo" data-zoom="${x.id}" style="max-width:100%;border-radius:12px;display:block;cursor:zoom-in">`:'')+(x.kind=='work'?`<div style="font-size:11px;font-weight:700;opacity:.8">📝 Shared work</div>`:'')+(x.text?`<div>${esc(x.text)}${x.edited?' <small style="opacity:.65">(edited)</small>':''}</div>`:'');
   body=`<div class="b ${mine?'me':'bot'}" style="max-width:100%${x.kind=='work'?';border-left:4px solid var(--gold)':''}">${inner}</div>`}
  const tools=!x.deleted&&(mine||adm)?`<div style="font-size:13px;text-align:${mine?'right':'left'}">${mine&&x.kind=='text'?`<span data-gedit="${x.id}" style="cursor:pointer;padding:4px">✏️</span>`:''}<span data-gdel="${x.id}" style="cursor:pointer;padding:4px">🗑️</span></div>`:'';
  return `<div style="align-self:${mine?'flex-end':'flex-start'};max-width:84%">${mine?'':`<div style="font-size:12px;margin:0 0 2px 4px;cursor:pointer" data-gvp="${x.from}"><b>${esc(uname(x.from))}</b>${r.title?` <span class="chip" style="padding:1px 7px;font-size:10px">${esc(r.title)}</span>`:''}${x.from==g.owner?' 👑':r.rank=='admin'?' 🛡️':''}</div>`}${body}${tools}</div>`}).join(''):'<div class="empty">Say hi 👋</div>';
 e.scrollTop=e.scrollHeight;
 e.querySelectorAll('[data-gvp]').forEach(b=>b.onclick=()=>X.viewProfile(b.dataset.gvp));
 e.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{const x=G.msgs.find(k=>k.id==b.dataset.zoom);if(!x)return;const c=X.modal(`<img src="${esc(x.img)}" alt="photo" style="width:100%;border-radius:16px;display:block"><div class="row"><button class="btn s" id="gzx">Close</button></div>`);$('#gzx').onclick=c});
 e.querySelectorAll('[data-gedit]').forEach(b=>b.onclick=async()=>{const x=G.msgs.find(k=>k.id==b.dataset.gedit);const v=await dialog({title:'Edit message',input:1,value:x.text,ok:'Save',cancel:1});if(v===null||!v.trim()||v.trim()==x.text)return;try{await F().updateDoc(F().doc(db(),'groups',G.gid,'messages',x.id),{text:v.trim().slice(0,1000),edited:true})}catch(er){toast(X.msg(er))}});
 e.querySelectorAll('[data-gdel]').forEach(b=>b.onclick=async()=>{const x=G.msgs.find(k=>k.id==b.dataset.gdel);if(!await dialog({title:'Delete message?',text:'It will show as deleted for everyone in the group.',ok:'Delete',cancel:1}))return;const u={text:'',deleted:true};if(x.img)u.img=F().deleteField();try{await F().updateDoc(F().doc(db(),'groups',G.gid,'messages',x.id),u)}catch(er){toast(X.msg(er))}})}
async function sendG(kind,text,img){const o={from:me(),kind,text:text||'',at:F().serverTimestamp()};if(img)o.img=img;try{await F().addDoc(F().collection(db(),'groups',G.gid,'messages'),o)}catch(e){toast(X.msg(e))}}
function togglePick(kind){const p=$('#gpick');if(!p)return;if(G.pick==kind){G.pick='';p.style.display='none';return}G.pick=kind;p.style.display='block';
 const list=kind=='emo'?EMO:STK,sz=kind=='emo'?26:34;p.innerHTML=`<div style="display:flex;gap:6px;flex-wrap:wrap;max-height:24vh;overflow:auto;background:var(--soft);border-radius:14px;padding:8px">${list.map(e=>`<span data-pk="${e}" style="font-size:${sz}px;cursor:pointer;padding:2px 4px">${e}</span>`).join('')}</div>`;
 p.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{if(kind=='emo'){const i=$('#gi');if(!i)return;i.value=(i.value+b.dataset.pk).slice(0,1000);i.focus()}else{sendG('sticker',b.dataset.pk);togglePick('stk')}})}
function shareWork(){const list=(typeof ideas!=='undefined'?ideas:[]).slice(0,30);
 const c=X.modal(`<h3>📝 Share a work</h3><p style="font-size:13px;color:var(--mute);margin:0 0 6px">Pick one of your Vault ideas to share with the group.</p><div style="max-height:46vh;overflow:auto">${list.length?list.map((x,i)=>`<div class="item" style="cursor:pointer" data-wk="${i}"><div style="word-break:break-word">${esc(String(x.text).slice(0,160))}</div><span>➤</span></div>`).join(''):'<div class="empty">Your Vault is empty. Save an idea first.</div>'}</div><div class="row"><button class="btn s" id="wkx">Cancel</button></div>`);
 $('#wkx').onclick=c;document.querySelectorAll('[data-wk]').forEach(b=>b.onclick=()=>{const x=list[+b.dataset.wk];c();sendG('work',String(x.text).slice(0,1000));award(5,'Shared a work 📝')})}
function bindChat(){const g=cur();if(!g)return;$('#gback').onclick=()=>closeG();$('#ghead').onclick=openInfo;drawGHead();drawGMsgs();
 const send=()=>{const i=$('#gi'),t=i.value.trim();if(!t)return;i.value='';sendG('text',t)};if($('#gsend')){$('#gsend').onclick=send;$('#gi').onkeydown=e=>e.key=='Enter'&&send()}
 const wl=$('#gwall');if(wl)wl.onclick=()=>pickPhoto(720,.72,110000,async d=>{try{await F().updateDoc(F().doc(db(),'groups',g.id),{wall:d});toast('Wallpaper updated ✨')}catch(e){toast(X.msg(e))}});
 $('#gemo').onclick=()=>togglePick('emo');$('#gstk').onclick=()=>togglePick('stk');$('#gwork').onclick=shareWork;
 $('#gimg').onclick=()=>pickPhoto(720,.72,125000,d=>sendG('img','',d))}
// ---------- groups: info + manage ----------
async function openInfo(){const g=cur();if(!g)return;await users(g.members);const m=me(),adm=isAdmin(g,m);
 const rows=(g.members||[]).slice().sort((a,b)=>(a==g.owner?-1:b==g.owner?1:0)||(isAdmin(g,b)-isAdmin(g,a))).map(u=>{const r=rl(g,u);return `<div class="item" style="align-items:center"><div style="display:flex;gap:10px;align-items:center;cursor:pointer;min-width:0;flex:1" data-mp="${u}">${X.av(u,uname(u),40)}<div style="min-width:0"><b>${esc(uname(u))}${u==m?' (you)':''}</b><div style="font-size:12px;color:var(--mute)">${u==g.owner?'👑 Owner':r.rank=='admin'?'🛡️ Admin':'Member'}${r.title?' · '+esc(r.title):''}${r.canAdd&&u!=g.owner&&r.rank!='admin'?' · can add':''}${r.canEdit&&u!=g.owner&&r.rank!='admin'?' · can edit':''}</div></div></div>${adm&&u!=g.owner&&u!=m&&(g.owner==m||rl(g,u).rank!='admin')?`<button class="btn s" data-mg="${u}">⚙️</button>`:''}</div>`}).join('');
 const c=X.modal(`<div style="text-align:center">${gicon(g,72)}<h3 style="margin:8px 0 0">${esc(g.name)}</h3><div style="font-size:12px;color:var(--mute)">${(g.members||[]).length} members</div>${g.desc?`<p style="font-size:13px;margin:8px 0 0">${esc(g.desc)}</p>`:''}</div>
 <div class="row" style="justify-content:center">${canAdd(g,m)?'<button class="btn" id="gadd">＋ Add people</button>':''}${canEdit(g,m)?'<button class="btn s" id="ged">🎨 Edit group</button>':''}</div>
 <div style="max-height:40vh;overflow:auto;margin-top:6px">${rows}</div>
 <div class="row">${g.owner==m?'<button class="btn d" id="gdl">Delete group</button>':'<button class="btn d" id="glv">Leave group</button>'}<button class="btn s" id="gcx">Close</button></div>`);
 $('#gcx').onclick=c;document.querySelectorAll('[data-mp]').forEach(b=>b.onclick=()=>{c();X.viewProfile(b.dataset.mp)});
 document.querySelectorAll('[data-mg]').forEach(b=>b.onclick=()=>{c();manage(b.dataset.mg)});
 const a=$('#gadd');if(a)a.onclick=()=>{c();addPeople()};const ed=$('#ged');if(ed)ed.onclick=()=>{c();editGroup()};
 const lv=$('#glv');if(lv)lv.onclick=async()=>{c();if(!await dialog({title:'Leave this group?',ok:'Leave',cancel:1}))return;try{await F().updateDoc(F().doc(db(),'groups',g.id),{members:F().arrayRemove(m),['mrole.'+m]:F().deleteField()});closeG(true);render();toast('You left the group')}catch(e){toast(X.msg(e))}};
 const dl=$('#gdl');if(dl)dl.onclick=async()=>{c();if(!await dialog({title:'Delete this group?',text:'The group and its messages will be removed for everyone.',ok:'Delete',cancel:1}))return;try{await wipe(g.id);await F().deleteDoc(F().doc(db(),'groups',g.id));toast('Group deleted')}catch(e){toast(X.msg(e))}}}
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
  try{await F().updateDoc(F().doc(db(),'groups',g.id),{members:F().arrayRemove(u),['mrole.'+u]:F().deleteField()});toast('Removed');openInfo()}catch(e){toast(X.msg(e));openInfo()}},60)}}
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
  try{await F().updateDoc(F().doc(db(),'groups',g.id),u);c();toast('Group updated ✨')}catch(e){toast(X.msg(e))}}}
// ---------- my profile card (More tab) ----------
function coverPhoto(){pickPhoto(720,.74,86000,async d=>{const old=C.me.cover||{};const cv={kind:'img',id:old.id||6,src:d,stickers:old.stickers||[]};
 try{await F().updateDoc(F().doc(db(),'users',me()),{cover:cv});C.me.cover=cv;C.users[me()]=C.me;toast('Cover updated ✨');if(tab=='more')render()}catch(e){toast(X.msg(e))}})}
function myCard(){const u=C.me,i=lvl(u.xp||0),nl=Math.max(0,Math.ceil(((u.nameChangedAt?X.ms(u.nameChangedAt):0)+12*DAY-Date.now())/DAY)),hl=Math.max(0,Math.ceil(((u.handleChangedAt?X.ms(u.handleChangedAt):0)+30*DAY-Date.now())/DAY));
 return `<div class="card" style="padding:0;overflow:hidden"><div style="position:relative">${X.coverHtml(u.cover,170).replace('border-radius:16px','border-radius:0')}<button class="btn s" id="mpcov" style="position:absolute;right:10px;top:10px;padding:8px 12px;background:#000a;color:#fff;border:0">🖼️ Cover</button></div>
 <div style="padding:0 16px 16px"><div style="display:flex;align-items:flex-end;justify-content:space-between;margin-top:-44px"><div style="position:relative"><div id="mpav" style="cursor:zoom-in;width:88px">${X.av(me(),u.name,88)}</div><button id="mpcam" style="position:absolute;right:-2px;bottom:-2px;width:32px;height:32px;border-radius:50%;border:2px solid var(--card);background:var(--gold);color:#fff;font-size:15px;cursor:pointer;padding:0">📷</button></div><button class="btn s" id="mped">✏️ Edit</button></div>
 <h3 style="margin:10px 0 0;font-family:'Playfair Display',serif">${esc(u.name)}</h3><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px"><span style="color:var(--mute)">@${esc(u.handle)}</span><span class="chip">${LEVELS[i][1]} Lv ${i+1} ${LEVELS[i][2]}</span><span class="chip">⚡ ${u.xp||0} XP</span></div>
 <p style="margin:10px 0 0;font-size:14px">${u.bio?esc(u.bio):'<span style="color:var(--mute)">No bio yet. Tap Edit to add one.</span>'}</p>
 <p style="margin:10px 0 0;font-size:12px;color:var(--mute)">Photo: change any time · Name: once every 12 days${nl?` (locked ${nl} more)`:''} · Username: once every 30 days${hl?` (locked ${hl} more)`:''}</p></div></div>`}
function bindMy(){const q=id=>document.getElementById(id);if(!q('mpcov'))return;q('mpcov').onclick=coverPhoto;q('mpcam').onclick=X.changePhoto;q('mped').onclick=X.editProfile;
 q('mpav').onclick=()=>{const u=C.me;if(!u.avatar)return X.changePhoto();const c=X.modal(`<img src="${esc(u.avatar)}" alt="" style="width:100%;border-radius:18px;display:block"><div class="row"><button class="btn s" id="mpz">Close</button></div>`);$('#mpz').onclick=c}}
const _vm=V.more;V.more=function(){const b=_vm();return(C.user&&C.me)?myCard()+b:b};
// ---------- wiring ----------
const _vf=V.friends;V.friends=function(){const base=_vf();if(!(C.user&&C.me)||C.chat)return base;
 if(G.gid&&cur())return barHtml()+chatHtml();return barHtml()+segHtml()+(G.sub=='gr'?listHtml():base)};
const _vfeed=V.feed;V.feed=function(){const base=_vfeed();return(C.user&&C.me)?barHtml()+base:base};
const _b=bind;bind=function(){_b();if(!ensure())return;if(tab=='more'){bindMy();return}if(tab!='feed'&&tab!='friends')return;bindBar();
 if(tab=='friends'&&!C.chat){if(G.gid&&cur()){bindChat();return}
  document.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{G.sub=b.dataset.sub;render()});
  if(G.sub=='gr'){const n=$('#gnew');if(n)n.onclick=newGroup;drawGList()}}};
})();
