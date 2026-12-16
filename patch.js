(function(){
let last='';
function syncHeader(){
try{
if(!window.C||!C.user||!C.me)return;
const key=C.user.uid+':'+(C.me.xp||0)+':'+(C.me.name||'')+':'+(C.me.avatar?1:0);
if(key===last)return;
last=key;
if((C.me.xp||0)>xp){xp=C.me.xp;DB.set('xp',xp)}
if(C.me.name)profile.name=C.me.name;
if(C.me.avatar)profile.avatar=C.me.avatar;
DB.set('profile',profile);
renderHdr();
}catch(e){}
}
setInterval(syncHeader,1500);

const LOGO='<img src="icon-192.png" alt="" style="width:30px;height:30px;border-radius:8px;display:block;margin:0 auto">';
function fixMail(){
const d=document.getElementById('dlg');
if(!d||d.textContent.indexOf('Mailbox')<0)return;
d.querySelectorAll('div,span').forEach(e=>{
if(e.children.length)return;
const t=e.textContent;
if(t.trim()==='🆕')e.innerHTML=LOGO;
else if(t.indexOf('🆕')>=0)e.textContent=t.replace('🆕','').trim();
});
}
const dlg=document.getElementById('dlg');
if(dlg)new MutationObserver(fixMail).observe(dlg,{childList:true,subtree:true});
})();
