/* 貫穿整份簡報的 three.js 場景（three r128）：中央 AI 核心、環繞的書本／紙飛機／App 方塊、粒子網路。
   window.World.go({t,idx,sec}) 換頁換鏡頭；World.spin(true/false) 碼錶進行中加速；World.burst() 爆出粒子 */
(function(){
const cv=document.getElementById('gl');
let R;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(e){window.World={go(){},spin(){},burst(){},resize(){}};cv.style.display='none';return;}
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.1;
const sc=new THREE.Scene();sc.fog=new THREE.Fog(0xf3f8fd,26,60);
const cam=new THREE.PerspectiveCamera(38,16/9,.1,200);
sc.add(new THREE.HemisphereLight(0xffffff,0xd8e6f5,.85));
const sun=new THREE.DirectionalLight(0xfff3dd,1.0);sun.position.set(-8,14,12);sc.add(sun);
const rim=new THREE.DirectionalLight(0xa9c8ff,.55);rim.position.set(10,-4,-8);sc.add(rim);
const C=c=>new THREE.Color(c).convertSRGBToLinear();
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.5,metalness:.05},o));
const PAL=['#3B82C4','#5AA9E6','#7C5CD6','#F0A23B','#1E3A6E','#4FB9A8'];
// 章節配色：0 開場、1–6 各段
const SEC=['#3B82C4','#5AA9E6','#F0A23B','#7C5CD6','#4FB9A8','#E0703C','#3B82C4'];

const world=new THREE.Group();sc.add(world);
// ---- AI 核心 ----
const core=new THREE.Group();world.add(core);
const coreMat=M('#3B82C4',{flatShading:true,roughness:.32,metalness:.15,emissive:C('#3B82C4'),emissiveIntensity:.18});
const inner=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7,1),coreMat);core.add(inner);
const shell=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.55,1)),new THREE.LineBasicMaterial({color:C('#F0A23B'),transparent:true,opacity:.85}));core.add(shell);
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(140,200,255,.85)');g.addColorStop(.4,'rgba(140,200,255,.25)');g.addColorStop(1,'rgba(140,200,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c);})();
const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,fog:false}));glow.scale.set(9,9,1);core.add(glow);
// 軌道環＋環上小球
const rings=[];[[3.6,.35,0],[4.4,-.5,1.1],[5.3,.9,2.2]].forEach(([r,tx,tz],i)=>{const g=new THREE.Group();g.rotation.set(Math.PI/2+tx,0,tz);core.add(g);
 g.add(new THREE.Mesh(new THREE.TorusGeometry(r,.025,8,128),new THREE.MeshBasicMaterial({color:C(i===1?'#F0A23B':'#5AA9E6'),transparent:true,opacity:.55})));
 const b=new THREE.Mesh(new THREE.SphereGeometry(.16,16,16),M(PAL[i+1],{emissive:C(PAL[i+1]),emissiveIntensity:.5}));g.add(b);rings.push({g,b,r,s:.5+i*.22});});

// ---- 環繞物件：書本、紙飛機、App 方塊 ----
function book(c){const g=new THREE.Group(),m=M(c);g.add(new THREE.Mesh(new THREE.BoxGeometry(1.3,.08,.95),m)).position.y=.1;const b=new THREE.Mesh(new THREE.BoxGeometry(1.3,.08,.95),m);b.position.y=-.1;g.add(b);
 g.add(new THREE.Mesh(new THREE.BoxGeometry(1.24,.13,.9),M('#fffaf0',{roughness:.9})));const sp=new THREE.Mesh(new THREE.BoxGeometry(.06,.28,.95),m);sp.position.x=-.65;g.add(sp);return g;}
function plane(c){const s=new THREE.Shape();s.moveTo(0,.9);s.lineTo(.55,-.5);s.lineTo(0,-.25);s.lineTo(-.55,-.5);s.closePath();
 const m=new THREE.Mesh(new THREE.ShapeGeometry(s),M(c,{side:THREE.DoubleSide,flatShading:true}));m.rotation.x=-Math.PI/2;const g=new THREE.Group();g.add(m);
 const k=new THREE.Mesh(new THREE.ShapeGeometry((()=>{const q=new THREE.Shape();q.moveTo(0,.9);q.lineTo(.12,-.25);q.lineTo(-.12,-.25);q.closePath();return q;})()),M('#ffffff',{side:THREE.DoubleSide}));k.rotation.set(0,0,0);k.position.y=-.05;k.rotation.x=0;g.add(k);return g;}
function tile(c){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.BoxGeometry(1,1,.22),M(c,{roughness:.35})));
 const sc2=new THREE.Mesh(new THREE.BoxGeometry(.72,.5,.02),M('#ffffff',{emissive:C('#ffffff'),emissiveIntensity:.25}));sc2.position.set(0,.08,.12);g.add(sc2);
 const bt=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.03,16),M('#ffffff'));bt.rotation.x=Math.PI/2;bt.position.set(0,-.32,.12);g.add(bt);return g;}
const things=[];const MK=[book,plane,tile];
for(let i=0;i<27;i++){const o=MK[i%3](PAL[(i*5)%PAL.length]);const s=.75+((i*37)%10)/14;o.scale.setScalar(s);world.add(o);
 things.push({o,r:6.5+(i%5)*1.8,h:Math.sin(i*2.3)*4.2,a:i*2.39,sp:(.05+(i%4)*.025)*(i%2?1:-1),spin:.3+(i%3)*.25,kind:i%3});}

// ---- 粒子網路 ----
const NP=170,pos=new Float32Array(NP*3),pts=[];
for(let i=0;i<NP;i++){const u=Math.random()*2-1,th=Math.random()*Math.PI*2,r=9+Math.random()*13,q=Math.sqrt(1-u*u);const v=new THREE.Vector3(q*Math.cos(th)*r,u*r*.6,q*Math.sin(th)*r);pts.push(v);pos.set([v.x,v.y,v.z],i*3);}
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
const net=new THREE.Group();world.add(net);
net.add(new THREE.Points(pg,new THREE.PointsMaterial({color:C('#3B82C4'),size:.13,transparent:true,opacity:.8})));
const lp=[];for(let i=0;i<NP;i++)for(let j=i+1;j<NP;j++)if(pts[i].distanceTo(pts[j])<3.6)lp.push(pts[i].x,pts[i].y,pts[i].z,pts[j].x,pts[j].y,pts[j].z);
const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));
net.add(new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:C('#5AA9E6'),transparent:true,opacity:.22})));

// ---- 爆破粒子（碼錶停止時） ----
const NB=260,bp=new Float32Array(NB*3),bv=[];const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(bp,3));
const bcol=new Float32Array(NB*3);for(let i=0;i<NB;i++){const c=C(PAL[i%4]);bcol.set([c.r,c.g,c.b],i*3);bv.push(new THREE.Vector3());}
bg.setAttribute('color',new THREE.BufferAttribute(bcol,3));
const burstPts=new THREE.Points(bg,new THREE.PointsMaterial({size:.32,vertexColors:true,transparent:true,opacity:0,depthWrite:false}));core.add(burstPts);
let bt0=-9;

// ---- 鏡頭：版型決定構圖，頁序決定繞行角度 ----
// cam=[距離, 仰角], shift=[核心在畫面中的水平位移, 垂直], op=畫布不透明度, sz=核心大小
const VIEW={
 cover:{d:15,el:.12,shift:[0,.22],op:1,sz:.95},
 closing:{d:15,el:.12,shift:[0,.22],op:1,sz:.95},
 punch:{d:14,el:.18,shift:[.3,.02],op:1,sz:1.2},
 race:{d:17,el:.1,shift:[0,.04],op:.75,sz:1.35},
 divider:{d:20,el:.25,shift:[-.3,-.3],op:.85,sz:.9},
 qrpage:{d:24,el:.3,shift:[.38,-.36],op:.35,sz:.7},
 vs:{d:22,el:.2,shift:[0,.42],op:.5,sz:.75},
 content:{d:26,el:.3,shift:[.38,-.34],op:.6,sz:.8}};
let tgt=Object.assign({},VIEW.cover,{ang:0,col:C(SEC[0])}),cur={d:40,el:.6,shift:[0,0],op:0,sz:.3,ang:-1.2},spinT=0,spinK=0;
const curCol=C(SEC[0]);
window.World={
 go(o){const v=VIEW[o.t]||VIEW.content;tgt=Object.assign({},v,{ang:o.idx*.42,col:C(SEC[Math.min(SEC.length-1,o.sec||0)])});},
 spin(on){spinT=on?1:0;},
 burst(){bt0=performance.now()/1000;for(let i=0;i<NB;i++){const u=Math.random()*2-1,th=Math.random()*Math.PI*2,q=Math.sqrt(1-u*u),s=5+Math.random()*9;bv[i].set(q*Math.cos(th)*s,u*s,q*Math.sin(th)*s);bp.set([0,0,0],i*3);}},
 resize:size};
function size(){const k=(window.deckScale||1)*(window.devicePixelRatio||1);R.setPixelRatio(Math.max(.5,Math.min(k,1.5)));R.setSize(1920,1080,false);cam.aspect=16/9;cam.updateProjectionMatrix();}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,clk=new THREE.Clock();
function frame(){requestAnimationFrame(frame);if(document.hidden)return;
 const dt=Math.min(.05,clk.getDelta()),t=still?2:performance.now()/1000,k=still?1:1-Math.exp(-dt*2.2);
 ['d','el','op','sz','ang'].forEach(q=>cur[q]+=(tgt[q]-cur[q])*k);[0,1].forEach(q=>cur.shift[q]+=(tgt.shift[q]-cur.shift[q])*k);
 curCol.lerp(tgt.col,k*.8);coreMat.color.copy(curCol);coreMat.emissive.copy(curCol);
 cv.style.opacity=cur.op.toFixed(3);
 spinK+=(spinT-spinK)*Math.min(1,dt*3);
 const a=cur.ang+t*.035;cam.position.set(Math.sin(a)*cur.d,Math.sin(cur.el)*cur.d+Math.sin(t*.3)*.4,Math.cos(a)*cur.d);cam.lookAt(0,0,0);
 cam.setViewOffset(1920,1080,-cur.shift[0]*1920,cur.shift[1]*1080,1920,1080);
 core.scale.setScalar(cur.sz*(1+spinK*.12*Math.sin(t*10)));
 inner.rotation.set(t*.25+spinK*t*2.2,t*.35+spinK*t*3,0);shell.rotation.set(-t*.18,-t*.22-spinK*t*1.5,t*.1);
 glow.material.opacity=.75+.25*Math.sin(t*2)+spinK*.3;
 rings.forEach((r,i)=>{const u=t*r.s*(1+spinK*4)+i*2;r.b.position.set(Math.cos(u)*r.r,Math.sin(u)*r.r,0);r.g.rotation.z+=dt*.05*(i%2?1:-1);});
 things.forEach((h,i)=>{const A=h.a+t*h.sp*(1+spinK*3);h.o.position.set(Math.cos(A)*h.r,h.h+Math.sin(t*.6+i)*.45,Math.sin(A)*h.r);
  if(h.kind===1){h.o.rotation.set(Math.sin(t+i)*.2,-A+(h.sp>0?Math.PI:0),Math.sin(t*.8+i)*.3);}else h.o.rotation.set(t*h.spin*.6+i,t*h.spin+i,Math.sin(t*.5+i)*.4);});
 net.rotation.y=t*.02;net.rotation.x=Math.sin(t*.05)*.1;
 const bt=t-bt0;if(bt<2.6){burstPts.material.opacity=Math.max(0,1-bt/2.6);for(let i=0;i<NB;i++){const v=bv[i];bp[i*3]=v.x*bt*(1-bt*.18);bp[i*3+1]=v.y*bt*(1-bt*.18)-bt*bt*.9;bp[i*3+2]=v.z*bt*(1-bt*.18);}bg.attributes.position.needsUpdate=true;}else burstPts.material.opacity=0;
 R.render(sc,cam);}
size();frame();
})();
