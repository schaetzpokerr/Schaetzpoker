/* Verbindet die Handys ueber Firebase Realtime Database.
   Bietet dem Spiel dieselben Funktionen wie der Raum in Claude: join, presence, peers, onPeers, connected, leave. */
(()=>{
const url=String(window.SP_DATENBANK||'').trim().replace(/\/+$/,''),ok=/^https:\/\/[a-z0-9.-]+\.(firebaseio\.com|firebasedatabase\.app)$/i.test(url)||/^http:\/\/localhost:\d+/.test(url);
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>b.toString(36).padStart(2,'0')).join('').slice(0,16);
window.SPWEB={db:ok,
  link:c=>location.origin+location.pathname.replace(/index\.html$/,'')+'#'+c,
  qr:t=>{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:0,scalable:true})}};
window.claude={use:async n=>n==='room'&&ok?lobby():null};
let db=null,on=false;const OFF=Date.now;
function base(){
  if(db)return db;
  firebase.initializeApp({databaseURL:url});db=firebase.database();
  db.ref('.info/connected').on('value',s=>{on=!!s.val();rooms.forEach(r=>r.re())});return db;
}
const rooms=new Set();
function room(name){
  const peer=id(),ref=base().ref('rooms/'+name),mine=ref.child(peer),P=new Map(),L=new Set();let me={},own=null,tx=0,fr=0,gone=false,dirty=false;
  const self=()=>{own={peer,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:me,updatedAt:OFF()}};self();
  const all=()=>[own,...P.values()];
  const fire=()=>{if(!fr)fr=setTimeout(()=>{fr=0;const c={peers:all(),joined:[],left:[],updated:[]};L.forEach(l=>l.f(c))},16)};
  const push=()=>{if(tx||gone)return;tx=setTimeout(()=>{tx=0;if(gone||!dirty)return;if(!on)return;dirty=false;
    mine.set({d:JSON.stringify(me),t:firebase.database.ServerValue.TIMESTAMP}).catch(()=>{dirty=true})},40)};
  const got=s=>{if(s.key===peer)return;let p=null;try{p=JSON.parse(s.val().d)}catch(e){}if(!p||typeof p!=='object')return;P.set(s.key,{peer:s.key,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:p,updatedAt:OFF()});fire()};
  const err=e=>{L.forEach(l=>l.e&&l.e({code:'not_granted',message:String(e)}))};
  ref.on('child_added',got,err);ref.on('child_changed',got);ref.on('child_removed',s=>{P.delete(s.key);fire()});
  const me_={name,
    re(){if(on&&!gone){mine.onDisconnect().remove().catch(()=>{});dirty=true;push()}fire()},
    emit:async()=>{},on:()=>()=>{},
    async presence(o){me={...me};for(const k in o){if(o[k]===null)delete me[k];else me[k]=JSON.parse(JSON.stringify(o[k]))}
      if(JSON.stringify(me).length>8000)throw {code:'invalid_argument',message:'zu gross'};self();dirty=true;push();fire()},
    peers:all,onPeers(f,e){const l={f,e};L.add(l);fire();return()=>L.delete(l)},connected:()=>on,onConnection:()=>()=>{},
    async leave(){gone=true;rooms.delete(me_);clearTimeout(tx);ref.off();mine.onDisconnect().cancel().catch(()=>{});await mine.remove().catch(()=>{})}};
  rooms.add(me_);if(on)me_.re();return me_;
}
function lobby(){
  base();const none=()=>()=>{};
  return {name:'lobby',presence:async()=>{},peers:()=>[],onPeers:none,connected:()=>on,emit:async()=>{},on:none,leave:async()=>{},
    join:async n=>room(n),
    free:async n=>!(await Promise.race([db.ref('rooms/'+n).once('value'),new Promise((_,x)=>setTimeout(()=>x({code:'upstream_error'}),8000))])).exists()};
}
})();
