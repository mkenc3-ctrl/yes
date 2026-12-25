// 3D 무대: 커튼·미러볼·조명·마이크·관객 응원봉 — 캔버스 하나를 화면마다 옮겨 씀
import * as T from './vendor/three.module.js';
const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'low-power'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const S=new T.Scene();S.background=new T.Color('#1a0710');S.fog=new T.Fog('#1a0710',11,24);
const C=new T.PerspectiveCamera(42,1,.1,60);
const AMB='#f0bd62',ROSE='#ff5f7e',CREAM='#ffe9cf',col=[AMB,ROSE,CREAM,'#ff9a5c'].map(x=>new T.Color(x));
// 비치는 배경 (미러볼·금속용)
{const e=new T.Scene();e.background=new T.Color('#12040a');for(let i=0;i<26;i++){const m=new T.Mesh(new T.BoxGeometry(1.2,1.2,1.2),new T.MeshBasicMaterial({color:col[i%4].clone().multiplyScalar(i%3?3:9)}));const a=i*2.4,y=Math.cos(i*1.7)*5;m.position.set(Math.cos(a)*7,y,Math.sin(a)*7);e.add(m)}
 const P=new T.PMREMGenerator(R);S.environment=P.fromScene(e,.03).texture;P.dispose()}
S.add(new T.HemisphereLight('#ffc9b0','#30060f',.5));
const std=(c,r,m,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
const add=(g,m,x,y,z,p)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);(p||S).add(q);return q};
// 바닥과 무대
const fl=add(new T.PlaneGeometry(40,30),std('#3a0f1c',.28,.35,{envMapIntensity:.35}),0,-.4,0);fl.rotation.x=-Math.PI/2;
add(new T.CylinderGeometry(3.5,3.7,.4,64),std('#5a1a2b',.35,.3,{envMapIntensity:.4}),0,-.2,-1);
add(new T.TorusGeometry(3.52,.05,10,90).rotateX(Math.PI/2),std(AMB,.2,1),0,0,-1);
// 무대 둘레 전구: 점수만큼 켜짐
const NB=40,bulbs=new T.InstancedMesh(new T.SphereGeometry(.075,12,10),new T.MeshBasicMaterial({toneMapped:false}),NB),M=new T.Matrix4(),D=new T.Object3D();
for(let i=0;i<NB;i++){const a=Math.PI*(.02+.96*i/(NB-1));D.position.set(-Math.cos(a)*3.66,-.18,-1+Math.sin(a)*3.66);D.updateMatrix();bulbs.setMatrixAt(i,D.matrix);bulbs.setColorAt(i,col[0])}S.add(bulbs);
// 커튼: 뒤막과 열리는 앞막
function drape(w,h,n){const g=new T.PlaneGeometry(w,h,n*10,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getX(i)/w+.5)*n*Math.PI*2;p.setZ(i,Math.sin(u)*.16+Math.sin(u*.37)*.1)}g.computeVertexNormals();return g}
const velvet=std('#8e1f3d',.75,.05,{side:T.DoubleSide,envMapIntensity:.5});
add(drape(17,8,22),std('#4d1024',.85,.05,{envMapIntensity:.4}),0,3.4,-5.4);
const cl=add(drape(7,8,10),velvet,0,3.5,2.2),cr=add(drape(7,8,10),velvet,0,3.5,2.2);
const val=add(drape(17,1.5,24),velvet,0,5.3,2.5);
// 미러볼
const ball=new T.Group();S.add(ball);
add(new T.SphereGeometry(.8,30,20),new T.MeshStandardMaterial({color:'#fff4e6',roughness:.08,metalness:1,flatShading:true,envMapIntensity:1.6}),0,0,0,ball);
add(new T.CylinderGeometry(.015,.015,6),std('#888',.4,1),0,3.7,0,ball);
// 미러볼 빛 조각
const ND=190,dots=new T.InstancedMesh(new T.CircleGeometry(.085,10),new T.MeshBasicMaterial({transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}),ND);
for(let i=0;i<ND;i++){const y=1-2*(i+.5)/ND,a=i*2.39996,r=Math.sqrt(1-y*y);D.position.set(Math.cos(a)*r*4.4,y*4.4,Math.sin(a)*r*4.4);D.lookAt(0,0,0);D.updateMatrix();dots.setMatrixAt(i,D.matrix);dots.setColorAt(i,col[i%4])}
D.rotation.set(0,0,0);S.add(dots);
// 빛줄기
const beams=[];for(let i=0;i<5;i++){const g=new T.ConeGeometry(1.05,7.4,28,1,true).translate(0,-3.7,0),m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:col[i%4]},o:{value:.3}},vertexShader:'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float o;varying float v;void main(){gl_FragColor=vec4(c,o*v*v);}'});const b=add(g,m,(i-2)*1.9,6.2,-2.6);beams.push(b)}
const sp=[0,1,2].map(i=>{const l=new T.SpotLight(col[i],110,18,.42,.6,1.6);l.position.set((i-1)*3.2,6.5,3);S.add(l,l.target);return l});
const key=new T.PointLight('#ffd9a8',14,9);key.position.set(0,2.6,2);S.add(key);
// 마이크
const mic=new T.Group();S.add(mic);{const st=std('#d9c7ae',.22,1),bk=std('#2a2024',.4,.6);
 add(new T.CylinderGeometry(.42,.48,.07,40),st,0,.04,0,mic);add(new T.CylinderGeometry(.028,.028,1.75,14),st,0,.92,0,mic);
 const h=new T.Group();mic.h=h;h.position.set(0,1.8,0);h.rotation.x=.55;mic.add(h);add(new T.CylinderGeometry(.085,.055,.55,22),bk,0,0,0,h);add(new T.TorusGeometry(.115,.022,10,30).rotateX(Math.PI/2),std(AMB,.2,1),0,.29,0,h);add(new T.SphereGeometry(.17,22,16),std('#efe5d8',.3,1,{flatShading:true}),0,.42,0,h);mic.position.set(0,0,-.3)}
// 트로피
const cup=new T.Group();S.add(cup);{const g=std('#ffc24d',.16,1,{envMapIntensity:1.5,side:T.DoubleSide}),P=[[0,0],[.42,0],[.42,.1],[.14,.2],[.09,.6],[.2,.74],[.5,1.1],[.6,1.7],[.56,1.7],[.45,1.15],[.12,.84],[0,.82]].map(a=>new T.Vector2(...a));
 add(new T.LatheGeometry(P,48),g,0,.3,0,cup);[-1,1].forEach(s=>{const t=add(new T.TorusGeometry(.28,.05,12,30,Math.PI),g,s*.55,1.65,0,cup);t.rotation.z=s>0?-Math.PI/2:Math.PI/2});add(new T.CylinderGeometry(.55,.62,.3,40),std('#2a1016',.3,.4),0,.15,0,cup);cup.position.set(0,0,-.2);cup.visible=false}
// 관객 응원봉: 점수가 오를수록 늘어남
const NF=54,fans=new T.InstancedMesh(new T.CapsuleGeometry(.035,.34,4,8).translate(0,.2,0),new T.MeshBasicMaterial({toneMapped:false}),NF),heads=new T.InstancedMesh(new T.SphereGeometry(.17,14,10),std('#14060b',.9,0),NF),FP=[];
for(let i=0;i<NF;i++){const r=i%3,x=((i*7919%54)/53-.5)*(6.6+r*1.1);FP.push([x,-.1-r*.13,3+r*.55,i*1.7]);fans.setColorAt(i,col[i%4])}S.add(fans,heads);
// 색종이
const NC=260,conf=new T.InstancedMesh(new T.PlaneGeometry(.09,.15),new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false}),NC),CP=[];for(let i=0;i<NC;i++){conf.setColorAt(i,col[i%4]);CP.push({l:0,p:new T.Vector3(),v:new T.Vector3()})}conf.visible=false;conf.frustumCulled=false;S.add(conf);
// 빗줄기 (돈 나갈 때)
const NR=170,rain=new T.InstancedMesh(new T.PlaneGeometry(.016,.42),new T.MeshBasicMaterial({color:'#a9b8cc',transparent:true,opacity:.5,depthWrite:false,fog:false}),NR);rain.visible=false;rain.frustumCulled=false;S.add(rain);
// 네온 간판 (가게 이름)
const sc=document.createElement('canvas');sc.width=1024;sc.height=256;const sx=sc.getContext('2d'),st=new T.CanvasTexture(sc);st.colorSpace=T.SRGBColorSpace;
const sign=add(new T.PlaneGeometry(5.2,1.3),new T.MeshBasicMaterial({map:st,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}),0,3.05,-3.2);
function name(t){t=t||'';sx.clearRect(0,0,1024,256);let f=150;const F=()=>sx.font='800 '+f+'px Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';F();while(sx.measureText(t).width>900&&f>40){f-=6;F()}sx.textAlign='center';sx.textBaseline='middle';sx.lineJoin='round';sx.shadowColor=ROSE;sx.shadowBlur=46;sx.strokeStyle=ROSE;sx.lineWidth=9;sx.strokeText(t,512,132);sx.strokeText(t,512,132);sx.shadowBlur=12;sx.shadowColor=AMB;sx.fillStyle='#fff3d8';sx.fillText(t,512,132);st.needsUpdate=true}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let mode='hero',score=0,show=0,open=1,opT=1,t0=0,last=0,prev=0,raf=0,px=0,host=null,energy=0,gl=0,glT=0;
const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
function burst(){if(still)return;conf.visible=true;energy=1;CP.forEach((q,i)=>{q.l=3+Math.random()*2;const s=i%2?1:-1;q.p.set(s*3.4,.2,1.4);q.v.set(-s*(1+Math.random()*3.4),5+Math.random()*4.6,(Math.random()-.5)*2.6)})}
function size(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return false;const r=Math.min(devicePixelRatio||1,mode==='hero'||mode==='fx'?1.75:1.5);if(cv._w!==w||cv._h!==h||cv._r!==r){cv._w=w;cv._h=h;cv._r=r;R.setPixelRatio(r);R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()}return true}
function frame(now){
  const t=now/1000,dt=Math.min(.05,t-prev);prev=t;const e=t-t0,tall=C.aspect<1;
  show+=(score-show)*Math.min(1,dt*3);open+=(opT-open)*Math.min(1,dt*2.6);energy*=Math.exp(-dt*.5);gl+=(glT-gl)*Math.min(1,dt*4);if(still){show=score;open=opT;gl=glT}const lit=1-gl*.93;
  const p=Math.min(1,show/100),beat=Math.pow(Math.abs(Math.sin(t*Math.PI*1.05)),6);
  cl.position.x=-3.45-open*5.6;cr.position.x=3.45+open*5.6;cl.scale.x=cr.scale.x=1-open*.42;
  const drop=mode==='intro'?ease((e-.7)/1.1):1;ball.position.set(0,4.15+(1-drop)*4,-1.6);ball.rotation.y+=dt*.75*(1-gl);ball.position.y-=gl*.5;dots.position.copy(ball.position);dots.rotation.y=t*.32;dots.material.opacity=(.3+.45*p+energy*.3)*drop*Math.max(.15,open)*lit;
  const k=mode==='intro'&&e<2.3?(e<1.3?0:(Math.sin(e*47)>-.2?1:.12)):1;sign.visible=mode!=='hero';sign.material.opacity=k*(.88+.12*beat)*(gl>.05?(Math.sin(t*31)+Math.sin(t*13)>.9?.5:.16):1);
  const on=Math.round(p*NB);for(let i=0;i<NB;i++){const c=col[0].clone();c.multiplyScalar(i<on?(1.1+.9*Math.pow(.5+.5*Math.sin(t*6-i*.5),3))*(1-gl*.8):.1);bulbs.setColorAt(i,c)}bulbs.instanceColor.needsUpdate=true;
  beams.forEach((b,i)=>{b.rotation.z=Math.sin(t*(.6+i*.13)+i*1.4)*.42;b.rotation.x=.16+Math.sin(t*.5+i)*.16;b.material.uniforms.o.value=(.12+.26*p+energy*.3+beat*.06)*open*lit});
  sp.forEach((l,i)=>{l.target.position.set(Math.sin(t*.8+i*2.1)*2.2,0,-1+Math.cos(t*.6+i)*1.3);l.intensity=((60+110*p+energy*140)*open+16)*(i===1?1-gl*.55:lit)});key.intensity=(3+11*open)*(1-gl*.8);mic.h.rotation.x=.55+gl*1.75;mic.h.position.y=1.8-gl*.06;rain.visible=gl>.05;if(rain.visible){rain.material.opacity=.5*gl;for(let i=0;i<NR;i++){const y=6-((t*7+i*1.37)%7);D.position.set(((i*7919%NR)/NR-.5)*11,y,2.6-(i%7)*.8);D.rotation.set(0,0,.05);D.updateMatrix();rain.setMatrixAt(i,D.matrix)}D.rotation.set(0,0,0);rain.instanceMatrix.needsUpdate=true};
  mic.rotation.y=Math.sin(t*.7)*.3;mic.visible=mode!=='award';cup.visible=mode==='award';cup.rotation.y=t*.9;cup.position.y=.06+Math.sin(t*1.6)*.05;cup.scale.setScalar(1.15);
  const nf=mode==='intro'?NF:Math.round(6+p*(NF-6));fans.count=heads.count=nf;for(let i=0;i<nf;i++){const f=FP[i],j=Math.abs(Math.sin(t*3.3+f[3]))*(.05+.13*p+energy*.12)*(1-gl)-gl*.16;D.position.set(f[0],f[1]+j-.3,f[2]);D.rotation.set(0,0,0);D.updateMatrix();heads.setMatrixAt(i,D.matrix);D.position.set(f[0]+.2,f[1]+j-.12,f[2]);D.rotation.z=Math.sin(t*(3.3-gl*2.6)+f[3]*.3)*.55+gl*.9;D.updateMatrix();fans.setMatrixAt(i,D.matrix)}D.rotation.set(0,0,0);fans.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true;
  if(conf.visible){let live=0;CP.forEach((q,i)=>{if(q.l>0){live++;q.l-=dt;q.v.y-=6.2*dt;q.v.multiplyScalar(Math.exp(-dt*.7));if(q.v.y<-1.5)q.v.y=-1.5;q.p.addScaledVector(q.v,dt);D.position.copy(q.p);D.rotation.set(t*5+i,t*3+i*2,i)}else D.position.set(0,-50,0);D.updateMatrix();conf.setMatrixAt(i,D.matrix)});D.rotation.set(0,0,0);conf.instanceMatrix.needsUpdate=true;conf.visible=live>0}
  let z=tall?11.6:8.1,y=tall?2.6:2.3,ly=tall?1.2:2.15;if(mode==='intro'){z=tall?14.5-ease(e/3)*3.4:11-ease(e/3)*3;ly=2.2}if((mode==='show'||mode==='award')&&tall){z=10.6;ly=-.1;y=2.2}
  C.position.set(Math.sin(t*.28)*.75+px*1.5,y+Math.sin(t*.4)*.12,z);C.lookAt(px*.3,ly,-1);R.render(S,C)}
function loop(now){raf=requestAnimationFrame(loop);if(!host||!cv.isConnected||document.hidden)return;if(mode==='hero'){if(now-last<31)return;const r=host.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||document.querySelector('dialog[open]'))return}last=now;if(size())frame(now)}
addEventListener('pointermove',e=>{px=(e.clientX/innerWidth-.5)});
export const stage={
  gloom(v){glT=v?1:0;if(v){energy=0;CP.forEach(q=>q.l=0)}},
  mount(el,m,sv,nm){if(m!=='fx')glT=0;const ch=mode!==m;host=el;el.prepend(cv);mode=m;if(ch){t0=performance.now()/1000;prev=t0}score=Math.max(0,Math.min(100,sv||0));if(nm!==undefined&&nm!==stage.nm){stage.nm=nm;name(nm)}
    if(ch&&(m==='intro'||m==='award')){open=0;opT=m==='award'?1:0}else if(m==='hero'||m==='show'||m==='fx'){opT=1;if(ch)open=1}
    if(still){if(size())frame(performance.now())}else if(!raf)raf=requestAnimationFrame(loop)},
  score(v){score=Math.max(0,Math.min(100,v));if(still&&host&&size())frame(performance.now())},
  open(){opT=1;t0=performance.now()/1000},burst,info:()=>({mode,score,show,calls:R.info.render.calls,tri:R.info.render.triangles})};
