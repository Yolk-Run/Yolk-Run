// Yolk Run web server + database. Needs Node 22.13 or newer, no packages. Run: node server.js
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(process.env.DB_FILE||path.join(__dirname,'yolkrun.db'));
db.exec(`CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY,players INTEGER,seen INTEGER);
CREATE TABLE IF NOT EXISTS scores(id TEXT PRIMARY KEY,speed INTEGER,cash INTEGER,seen INTEGER)`);
const PUB=__dirname,TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const num=(v,max)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
const json=(res,code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
const hits=new Map();setInterval(()=>hits.clear(),60000);
const PASS=process.env.ADMIN_PASSWORD||'';
const server=http.createServer((req,res)=>{const url=req.url.split('?')[0];
 if(req.method==='GET'&&url==='/api/rooms')return json(res,200,db.prepare('SELECT code,players FROM rooms WHERE seen>? ORDER BY code').all(Date.now()-25000));
 if(req.method==='GET'&&url==='/api/leaderboard')return json(res,200,db.prepare('SELECT substr(id,1,4) AS tag,speed,cash FROM scores ORDER BY speed DESC LIMIT 10').all());
 if(req.method==='POST'&&(url==='/api/rooms'||url==='/api/score'||url==='/api/admin')){
  const ip=req.socket.remoteAddress,n=(hits.get(ip)||0)+1;hits.set(ip,n);if(n>300)return json(res,429,{});
  let body='';req.on('data',c=>{body+=c;if(body.length>500)req.destroy()});
  return req.on('end',()=>{try{const d=JSON.parse(body);
   if(url==='/api/admin'){const ok=!!PASS&&d.pw===PASS&&n<30;return json(res,200,{ok})}
   if(url==='/api/rooms'){if(!/^PUB[1-8]$/.test(d.code))throw 0;db.prepare('INSERT OR REPLACE INTO rooms VALUES(?,?,?)').run(d.code,num(d.players,6),Date.now())}
   else{if(!/^[\w-]{8,40}$/.test(d.id))throw 0;db.prepare('INSERT OR REPLACE INTO scores VALUES(?,?,?,?)').run(d.id,num(d.speed,1e6),num(d.cash,1e15),Date.now())}
   json(res,200,{ok:true})}catch(e){json(res,400,{})}})}
 const file={'/':'index.html','/index.html':'index.html','/game.html':'game.html','/online.js':'online.js','/events.js':'events.js'}[url];
 if(!file){res.writeHead(404);return res.end('Not found')}
 fs.readFile(path.join(PUB,file),(err,data)=>{if(err){res.writeHead(500);return res.end()}res.writeHead(200,{'Content-Type':TYPES[path.extname(file)]});res.end(data)});
});
// multiplayer relay: passes messages between players over WebSocket
const crypto=require('node:crypto'),peers=new Map();
function send(s,obj){if(s.destroyed)return;const d=Buffer.from(JSON.stringify(obj)),n=d.length,h=n<126?Buffer.from([129,n]):n<65536?Buffer.from([129,126,n>>8,n&255]):null;if(h)s.write(Buffer.concat([h,d]))}
server.on('upgrade',(req,s)=>{const q=new URL(req.url,'http://x'),id=q.searchParams.get('id')||'';
 s.on('error',()=>s.destroy());if(q.pathname!=='/ws'||!/^[\w-]{1,60}$/.test(id))return s.destroy();
 const acc=crypto.createHash('sha1').update(req.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
 s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\n\r\n');
 if(peers.has(id)){send(s,{t:'taken'});return s.end()}peers.set(id,s);s.links=new Set();send(s,{t:'open'});
 let buf=Buffer.alloc(0),count=0;const timer=setInterval(()=>count=0,1000);
 s.on('data',c=>{buf=Buffer.concat([buf,c]);while(buf.length>=6){let n=buf[1]&127,o=2;if(n===126){if(buf.length<8)return;n=buf.readUInt16BE(2);o=4}
   if(n===127||!(buf[1]&128))return s.destroy();if(buf.length<o+4+n)return;const op=buf[0]&15,key=buf.subarray(o,o+4),d=Buffer.from(buf.subarray(o+4,o+4+n));for(let i=0;i<n;i++)d[i]^=key[i%4];buf=buf.subarray(o+4+n);
   if(op===8)return s.end();if(op!==1||++count>60)continue;let m;try{m=JSON.parse(d)}catch(e){continue}
   if(m.t==='auth'){s.admin=!!PASS&&m.pw===PASS;continue}
   const to=peers.get(m.to);if(!to){send(s,{t:'gone',from:m.to});continue}
   if(m.d&&m.d.g&&!s.admin)continue;s.links.add(m.to);send(to,{t:m.t,from:id,d:m.d,meta:m.meta})}});
 s.on('close',()=>{clearInterval(timer);if(peers.get(id)!==s)return;peers.delete(id);for(const x of s.links){const to=peers.get(x);if(to)send(to,{t:'close',from:id})}})});
server.listen(process.env.PORT||3000,()=>console.log('Yolk Run: http://localhost:'+(process.env.PORT||3000)));