// Yolk Run web server + database. Needs Node 22.13 or newer, no packages. Run: node server.js
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(process.env.DB_FILE||path.join(__dirname,'yolkrun.db'));
db.exec(`CREATE TABLE IF NOT EXISTS rooms(code TEXT PRIMARY KEY,players INTEGER,seen INTEGER);
CREATE TABLE IF NOT EXISTS scores(id TEXT PRIMARY KEY,speed INTEGER,cash INTEGER,seen INTEGER)`);
const PUB=__dirname,TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const num=(v,max)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
const json=(res,code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
const hits=new Map();setInterval(()=>hits.clear(),60000);
http.createServer((req,res)=>{const url=req.url.split('?')[0];
 if(req.method==='GET'&&url==='/api/rooms')return json(res,200,db.prepare('SELECT code,players FROM rooms WHERE seen>? ORDER BY code').all(Date.now()-25000));
 if(req.method==='GET'&&url==='/api/leaderboard')return json(res,200,db.prepare('SELECT substr(id,1,4) AS tag,speed,cash FROM scores ORDER BY speed DESC LIMIT 10').all());
 if(req.method==='POST'&&(url==='/api/rooms'||url==='/api/score')){
  const ip=req.socket.remoteAddress,n=(hits.get(ip)||0)+1;hits.set(ip,n);if(n>300)return json(res,429,{});
  let body='';req.on('data',c=>{body+=c;if(body.length>500)req.destroy()});
  return req.on('end',()=>{try{const d=JSON.parse(body);
   if(url==='/api/rooms'){if(!/^PUB[1-8]$/.test(d.code))throw 0;db.prepare('INSERT OR REPLACE INTO rooms VALUES(?,?,?)').run(d.code,num(d.players,6),Date.now())}
   else{if(!/^[\w-]{8,40}$/.test(d.id))throw 0;db.prepare('INSERT OR REPLACE INTO scores VALUES(?,?,?,?)').run(d.id,num(d.speed,1e6),num(d.cash,1e15),Date.now())}
   json(res,200,{ok:true})}catch(e){json(res,400,{})}})}
 const file={'/':'index.html','/index.html':'index.html','/game.html':'game.html','/online.js':'online.js'}[url];
 if(!file){res.writeHead(404);return res.end('Not found')}
 fs.readFile(path.join(PUB,file),(err,data)=>{if(err){res.writeHead(500);return res.end()}res.writeHead(200,{'Content-Type':TYPES[path.extname(file)]});res.end(data)});
}).listen(process.env.PORT||3000,()=>console.log('Yolk Run: http://localhost:'+(process.env.PORT||3000)));