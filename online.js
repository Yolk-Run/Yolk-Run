// Website extras only: live server list and leaderboard. Silent if there is no server.
addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')&&e.target.tagName!=='INPUT')e.preventDefault()});
(()=>{let id;try{id=localStorage.getItem('yr-id')||crypto.randomUUID();localStorage.setItem('yr-id',id)}catch(e){id=Math.random().toString(36).slice(2)+Date.now()}
const post=(url,body)=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).catch(()=>{});
setInterval(()=>{if(!playing)return;
 if(isHost&&/^PUB\d$/.test(room))post('api/rooms',{code:room,players:conns.length+1});
 post('api/score',{id,speed:Math.floor(S.speed),cash:Math.floor(S.cash)})},10000)})();

/* multiplayer through this website's server (replaces direct player-to-player links) */
window.Peer=class{constructor(want){this.h={};this.c={};const id=want||'p-'+Math.random().toString(36).slice(2,12);
 const ws=this.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?id='+id);
 ws.onmessage=e=>{const m=JSON.parse(e.data),c=this.c[m.from];
  if(m.t==='open'){if(window.adminPw)ws.send(JSON.stringify({t:'auth',pw:adminPw}));this.fire('open',id)}else if(m.t==='taken')this.fire('error',{type:'unavailable-id'});
  else if(m.t==='connect'){const n=this.link(m.from,m.meta);this.fire('connection',n);this.post('accept',m.from);setTimeout(()=>n.ready())}
  else if(m.t==='accept'&&c)c.ready();else if(m.t==='data'&&c)c.fire('data',m.d);else if(m.t==='close'&&c)c.end();
  else if(m.t==='gone'){if(c&&c.open)c.end();else this.fire('error',{type:'peer-unavailable'})}};
 ws.onerror=()=>this.fire('error',{type:'network'})}
 on(k,f){this.h[k]=f}fire(k,v){this.h[k]&&this.h[k](v)}
 post(t,to,d,meta){if(this.ws.readyState===1)this.ws.send(JSON.stringify({t,to,d,meta}))}
 link(to,meta){const p=this,c={peer:to,metadata:meta,open:false,h:{},on(k,f){this.h[k]=f},fire(k,v){this.h[k]&&this.h[k](v)},ready(){this.open=true;this.fire('open')},
  send(d){p.post('data',to,d)},end(){if(this.done)return;this.done=1;this.open=false;delete p.c[to];this.fire('close')},close(){p.post('close',to);this.end()}};return this.c[to]=c}
 connect(to,o){const c=this.link(to,o&&o.metadata);this.post('connect',to,null,c.metadata);return c}
 destroy(){this.ws.close()}};
window.checkAdmin=async pw=>{try{const r=await fetch('api/admin',{method:'POST',body:JSON.stringify({pw})}),ok=(await r.json()).ok;if(ok){window.adminPw=pw;if(peer&&peer.ws)peer.ws.send(JSON.stringify({t:'auth',pw}))}return ok}catch(e){return false}};
/* keep a hosted room running when the host switches tabs */
new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)']))).onmessage=()=>{if(!document.hidden||!playing||!isHost)return;update(myId,{...me,pen:S.pen});simulate(.1);conns.forEach(c=>c.open&&c.send({W}))};
document.body.append(Object.assign(document.createElement('script'),{src:'events.js'}));