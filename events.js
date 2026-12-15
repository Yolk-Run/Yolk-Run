/* six new events. Remove the old ones, then add glow effects */
(()=>{
const LIST=[['meteor','☄️ Meteor Strike','Meteor',12,0x2a0d1f,0xff7a2a],['storm','⚡ Thunder God','Shocked',8,0x0b1026,0x8fd0ff],['blackhole','🕳️ Black Hole','Void',25,0x05010c,0xb45cff],
 ['aurora','🌌 Aurora Blessing','Aurora',20,0x031a2b,0x4dffc0],['blood','🩸 Blood Moon','Blood',15,0x16000a,0xff2448],['galaxy','💫 Galaxy Rift','Galaxy',30,0x070a30,0xff8ae0]];
EV.length=0;for(const k in T)delete T[k];for(const[k,n,tr,m,,c]of LIST){EV.push([k,n+' x'+m]);T[k]=[tr,m,c];TC[tr]=c}
[stars,bow,ufo,wyrm,hole,titan,wave,...aurora,...ships].forEach(o=>o.visible=false);
const rnd=(a,b)=>a+Math.random()*(b-a);
const dot=new THREE.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return c})());
const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false};
const pool=[...Array(320)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,...add}));s.visible=false;scene.add(s);return{s,t:0}});let pi=0;
function glow(c,x,y,z,size,life,vx=0,vy=0,vz=0){const p=pool[pi=(pi+1)%pool.length];p.s.material.color.setHex(c);p.s.position.set(x,y,z);Object.assign(p,{t:life,life,size,vx,vy,vz});p.s.visible=true}
const rings=[...Array(10)].map(()=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,.06,6,40),new THREE.MeshBasicMaterial({...add}));m.rotation.x=Math.PI/2;m.visible=false;scene.add(m);return{m,t:0}});let ri=0;
function ring(c,x,z){const r=rings[ri=(ri+1)%rings.length];r.m.material.color.setHex(c);r.m.position.set(x,.3,z);r.t=1;r.m.visible=true}
function boom(c,x,y,z){ring(c,x,z);glow(0xffffff,x,y,z,14,.25);for(let i=0;i<30;i++)glow(c,x,y,z,rnd(.6,2),rnd(.5,1.1),rnd(-14,14),rnd(2,18),rnd(-14,14));shake=quiet?0:.45}
const dome=new THREE.Mesh(new THREE.SphereGeometry(200,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,uniforms:{c:{value:new THREE.Color()},a:{value:0}},
 vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 c;uniform float a;varying float h;void main(){gl_FragColor=vec4(mix(c*3.,c*.4,smoothstep(0.,.6,h)),a);}'}));scene.add(dome);
const veil=document.body.appendChild(document.createElement('div'));veil.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity 1s';
const orb=new THREE.Mesh(new THREE.SphereGeometry(8,24,16),new THREE.MeshBasicMaterial({color:0,fog:false}));scene.add(orb);
const ribbons=[0x4dffc0,0x4dc3ff,0xc06cff].map((c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(170,16,48,1),new THREE.MeshBasicMaterial({color:c,opacity:.28,side:THREE.DoubleSide,...add}));scene.add(m);return m});
let wait={},seen=new Set();const every=(k,s,dt)=>(wait[k]=(wait[k]||0)-dt)<0&&(wait[k]=s,true);
const FX={
 meteor(t,dt,x,z){if(every('m',.45,dt)){const tx=x+rnd(-18,18),tz=z+rnd(4,34);for(let i=0;i<14;i++)glow(i<3?0xfff2b0:0xff5a14,tx+i*1.1,3+i*2.2,tz,5-i*.3,.5,-22,-44,0);setTimeout(()=>boom(0xff7a2a,tx,1,tz),450)}},
 storm(t,dt,x,z){for(let i=0;i<3;i++)glow(0x7fb8ff,x+rnd(-22,22),rnd(8,20),z+rnd(-8,30),.5,.4,0,-40,0);
  if(every('s',1.4,dt)){let bx=x+rnd(-16,16);const bz=z+rnd(8,30);for(let y=34;y>0;y-=.9){bx+=rnd(-.8,.8);glow(0xbfe4ff,bx,y,bz,1.8,.3)}boom(0x8fd0ff,bx,1,bz);$('zap').style.opacity=quiet?0:.35;setTimeout(()=>$('zap').style.opacity=0,90)}},
 blackhole(t,dt,x,z){orb.position.set(x,20,z+48);for(let i=0;i<5;i++){const a=t*2+i*1.256+rnd(0,.3),r=rnd(12,24);glow(i%2?0xb45cff:0xff6ad5,x+Math.cos(a)*r,20+Math.sin(a)*r*.45,z+48+Math.sin(a)*4,rnd(1,3),1,-Math.cos(a)*r,-Math.sin(a)*r*.45,0)}if(every('b',1.1,dt))ring(0xb45cff,x,z+10)},
 aurora(t,dt,x,z){ribbons.forEach((m,i)=>{m.position.set(x,28+i*8,z+90+i*9);const P=m.geometry.attributes.position;for(let v=0;v<P.count;v++)P.setZ(v,Math.sin(P.getX(v)*.07+t*1.3+i*2)*9);P.needsUpdate=true});glow(0x7dffd8,x+rnd(-18,18),0,z+rnd(-5,30),rnd(.5,1.4),2,0,rnd(3,8),0);if(every('a',.7,dt)){const px=x+rnd(-18,18),pz=z+rnd(6,30);for(let y=0;y<26;y+=1.6)glow(0x4dffc0,px,y,pz,3,.9)}},
 blood(t,dt,x,z){if(every('moon',.1,dt)){glow(0xff1838,x-18,34,z+90,30,.25);glow(0xffd0c0,x-18,34,z+90,13,.25)}glow(0xff2448,x+rnd(-20,20),.2,z+rnd(-6,34),rnd(.5,3),1.8,rnd(-1,1),rnd(2,6),0)},
 galaxy(t,dt,x,z){for(let i=0;i<6;i++){const u=Math.random(),a=i%3*2.09+u*5+t*.6,r=3+u*30;glow([0xff8ae0,0x7ab8ff,0xfff0a0][i%3],x+Math.cos(a)*r,26+Math.sin(a)*r*.25,z+45+Math.sin(a)*r*.5,2.6-u*1.8,.9)}if(every('g',.9,dt))glow(0xffffff,x+30,rnd(18,30),z+rnd(20,50),3,1.2,-55,-9,0)}};
const tint=new THREE.Color();
skyFx=function(now,dt){const t=now/1000,on=LIST.filter(e=>W.ev[e[0]]>0);
 for(const e of on)if(!seen.has(e[0])){const b=$('banner');b.classList.remove('go');b.textContent=e[1];void b.offsetWidth;b.classList.add('go');boom(e[5],me.x,2,me.z+10);eventScene(e[0],e[1])}
 seen=new Set(on.map(e=>e[0]));const last=on[on.length-1],u=dome.material.uniforms;
 if(last){tint.setHex(last[4]);u.c.value.lerp(tint,dt*2);veil.style.background='radial-gradient(transparent 55%,#'+last[5].toString(16).padStart(6,'0')+'77)'}
 u.a.value+=((last?.93:0)-u.a.value)*dt*2;dome.visible=u.a.value>.02;dome.position.copy(cam.position);veil.style.opacity=last?1:0;hemi.intensity=.75-u.a.value*.25;
 orb.visible=!!(W.ev.blackhole>0);ribbons.forEach(m=>m.visible=W.ev.aurora>0);for(const e of on)FX[e[0]](t,dt,me.x,me.z);
 for(const p of pool){if(p.t<=0)continue;p.t-=dt;p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;const k=Math.max(0,p.t/p.life),s=p.size*(.3+.7*k);p.s.scale.set(s,s,1);p.s.material.opacity=k;p.s.visible=p.t>0}
 for(const r of rings){if(r.t<=0)continue;r.t-=dt*1.2;const s=1+(1-r.t)*14;r.m.scale.set(s,s,s);r.m.material.opacity=Math.max(0,r.t);r.m.visible=r.t>0}
 if(shake>0){shake-=dt;cam.position.y+=(Math.random()-.5)*shake}};
bossFx=function(){};
eventScene=function(k,name){const x=me.x,z=me.z,far=k==='blood'?[x-18,30,z+90]:[x,20,z+48];play([shot(2.4,name,[x+9,2.5,z-9],[x-6,6,z-15],far),shot(1.8,'Grab an egg for the '+T[k][0]+' trait!',[x-8,12,z-18],[x,8,z-13],[x,2,z+8])])};
})();
