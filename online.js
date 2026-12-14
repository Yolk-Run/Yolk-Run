// Website extras only: live server list and leaderboard. Silent if there is no server.
addEventListener('keydown',e=>{if(e.key.startsWith('Arrow')&&e.target.tagName!=='INPUT')e.preventDefault()});
(()=>{let id;try{id=localStorage.getItem('yr-id')||crypto.randomUUID();localStorage.setItem('yr-id',id)}catch(e){id=Math.random().toString(36).slice(2)+Date.now()}
const post=(url,body)=>fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).catch(()=>{});
setInterval(()=>{if(!playing)return;
 if(isHost&&/^PUB\d$/.test(room))post('api/rooms',{code:room,players:conns.length+1});
 post('api/score',{id,speed:Math.floor(S.speed),cash:Math.floor(S.cash)})},10000)})();
