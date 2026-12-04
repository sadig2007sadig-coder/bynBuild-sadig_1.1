import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const lessons=window.LESSONS.units;let index=0,done=new Set(),answered=new Set(),active=false,raf=0,phase=0;
const $=id=>document.getElementById(id);
const arabic=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
let scene,camera,renderer,group,raycaster,mouse,clock,objects=[];
function init3D(){
 const canvas=$('scene');scene=new THREE.Scene();scene.background=new THREE.Color(0xf8f2e5);
 camera=new THREE.PerspectiveCamera(38,1,.1,100);camera.position.set(0,2.8,6.5);camera.lookAt(0,0,0);
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene.add(new THREE.HemisphereLight(0xffffff,0x8c806c,2));const light=new THREE.DirectionalLight(0xffe4b4,3);light.position.set(-3,5,5);scene.add(light);
 group=new THREE.Group();scene.add(group);raycaster=new THREE.Raycaster();mouse=new THREE.Vector2();clock=new THREE.Clock();
 canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect();mouse.x=((e.clientX-r.left)/r.width)*2-1;mouse.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(mouse,camera);const hits=raycaster.intersectObjects(objects,true);if(hits.length){active=!active;phase+=1.2;markDone();}});
 new ResizeObserver(()=>resize()).observe(canvas);resize();render();
}
function resize(){if(!renderer)return;const c=$('scene'),w=c.clientWidth,h=c.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();}
function mat(color,rough=.65){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:.05});}
function addMesh(geo,material,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);group.add(m);objects.push(m);return m;}
function clearModel(){group.clear();objects=[];}
function buildModel(kind){
 clearModel();const ink=mat(0x273a32),gold=mat(0xc49b50),blue=mat(0x5c91a6),rose=mat(0xc27b91),cream=mat(0xe5d6b6);
 const floor=addMesh(new THREE.BoxGeometry(4.4,.08,2.6),cream,0,-.82,0,1,1,1);floor.userData.static=true;
 if(kind==='complex'){
  addMesh(new THREE.SphereGeometry(.43,24,18),blue,-.75,.05,0,1,1,1);addMesh(new THREE.SphereGeometry(.43,24,18),rose,.75,.05,0,1,1,1);
  addMesh(new THREE.CylinderGeometry(.025,.025,2.5,8),ink,0,.05,0,1,1,1).rotation.z=Math.PI/2;
  addMesh(new THREE.CylinderGeometry(.018,.018,1.5,8),gold,0,.05,0).rotation.z=-.72;
 }else if(kind==='count'){
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)addMesh(new THREE.BoxGeometry(.42,.42,.42),[blue,rose,gold][(i+j)%3],(i-1)*.75,.0,(j-1)*.65);
 }else if(kind==='conic'){
  const tor=addMesh(new THREE.TorusGeometry(.8,.025,8,64),gold,0,.15,0);tor.rotation.x=Math.PI/2;
  addMesh(new THREE.ConeGeometry(.7,1.45,48,1,true),blue,0,.25,0,1,1,1);
  addMesh(new THREE.SphereGeometry(.09,16,12),rose,.0,.15,0);
 }else if(kind==='space'){
  const cube=addMesh(new THREE.BoxGeometry(1.55,1.1,1.55),blue,0,.05,0);cube.material=mat(0x9db6b0,.9);cube.material.wireframe=true;
  addMesh(new THREE.CylinderGeometry(.025,.025,2.4,8),rose,-.45,.2,0).rotation.z=.55;
  addMesh(new THREE.CylinderGeometry(.025,.025,2.4,8),gold,.45,.2,0).rotation.x=.55;
 }else if(kind==='prob'){
  for(let i=0;i<6;i++){const a=i*Math.PI/3;addMesh(new THREE.SphereGeometry(.22,18,14),[gold,blue,rose][i%3],Math.cos(a)*.8,.0,Math.sin(a)*.55);}
  addMesh(new THREE.CylinderGeometry(.04,.04,.7,16),ink,0,.25,0);
 }else if(kind==='deriv'){
  const pts=[];for(let i=0;i<=50;i++){let x=-1.7+i*3.4/50;pts.push(new THREE.Vector3(x,.22*Math.pow(x,2)-.3,0));}
  const curve=new THREE.CatmullRomCurve3(pts);const line=new THREE.Mesh(new THREE.TubeGeometry(curve,80,.035,8,false),rose);group.add(line);objects.push(line);
  addMesh(new THREE.SphereGeometry(.11,18,14),gold,.2,-.28,0);
  addMesh(new THREE.BoxGeometry(2.7,.025,.025),ink,0,-.65,0);
 }else{
  const pts=[];for(let i=0;i<=50;i++){let x=-1.6+i*3.2/50;pts.push(new THREE.Vector3(x,.17*x*x-.65,0));}
  const curve=new THREE.CatmullRomCurve3(pts);const line=new THREE.Mesh(new THREE.TubeGeometry(curve,80,.035,8,false),blue);group.add(line);objects.push(line);
  addMesh(new THREE.BoxGeometry(2.7,.025,.025),ink,0,-.68,0);
  for(let i=0;i<4;i++)addMesh(new THREE.CylinderGeometry(.025,.025,.3,8),gold,-1.1+i*.72,-.48,0);
 }
 group.rotation.y=-.12;
}
function render(){raf=requestAnimationFrame(render);const t=clock.getElapsedTime();group.rotation.y=-.12+Math.sin(t*.55)*.08+(active?Math.sin(t*3)*.16:0);group.children.forEach(o=>{if(o.userData.static)return;if(o.geometry?.type==='SphereGeometry'||o.geometry?.type==='BoxGeometry')o.position.y+=Math.sin(t*1.5+o.position.x)*.0015;});renderer.render(scene,camera);}
function markDone(){done.add(index);updateProgress();}
function updateProgress(){$('progressText').textContent=`التقدم: ${arabic(done.size)} / ${arabic(lessons.length)}`;$('stamp').classList.toggle('done',done.has(index));}
function renderLesson(){
 const l=lessons[index];$('unitCount').textContent=`الوحدة ${arabic(index+1)} من ${arabic(lessons.length)}`;$('pageNo').textContent=arabic(index+1).padStart(2,'٠');$('unitKicker').textContent=`الوحدة ${['الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة'][index]}`;
 $('lessonTitle').textContent=l.title;$('concept').textContent=l.concept;$('principle').textContent=l.principle;
 $('vocab').innerHTML=l.terms.map(([a,b])=>`<div class="term"><b>${a}</b><span>${b}</span></div>`).join('');
 $('quizQuestion').textContent=l.quiz;$('choices').innerHTML='';$('feedback').textContent='';$('flap').classList.remove('open');$('whyText').textContent='اختر إجابتك أولاً لفتح هذا الغطاء.';
 $('stamp').classList.toggle('done',done.has(index));l.choices.forEach((c,i)=>{const b=document.createElement('button');b.className='choice';b.textContent=c;b.onclick=()=>answer(i,b);$('choices').appendChild(b);});
 $('modelCaption').textContent=`مجسّم: ${l.title}`;$('modelNote').textContent='المس النموذج لمشاهدة حركة توضيحية، ثم أكمل سؤال التوقع.';buildModel(l.model);updateProgress();$('prevBtn').disabled=index===0;$('nextBtn').disabled=index===lessons.length-1;
}
function answer(i,btn){if(answered.has(index))return;answered.add(index);const l=lessons[index],buttons=[...$('choices').children];buttons.forEach((b,j)=>{b.disabled=true;if(j===l.answer)b.classList.add('correct');});if(i!==l.answer)btn.classList.add('wrong');$('feedback').textContent=i===l.answer?'إجابة صحيحة — أحسنت!':'ليست هذه الإجابة الصحيحة. راجع التفسير في الغطاء.';
 $('whyText').textContent=l.why;$('flap').classList.add('open');markDone();}
function move(d){index=Math.max(0,Math.min(lessons.length-1,index+d));active=false;renderLesson();const book=document.querySelector('.book');book.animate([{transform:'rotateX(7deg) rotateZ(-1deg) rotateY(0)'},{transform:'rotateX(7deg) rotateZ(-1deg) rotateY(12deg)'},{transform:'rotateX(7deg) rotateZ(-1deg) rotateY(0)'}],{duration:600,easing:'ease-in-out'});}
$('prevBtn').onclick=()=>move(-1);$('nextBtn').onclick=()=>move(1);
$('demoBtn').onclick=()=>{active=!active;$('demoBtn').textContent=active?'Ⅱ إيقاف العرض':'▶ شاهد العرض';if(active){markDone();camera.position.set(0,1.55,4.3);setTimeout(()=>{camera.position.set(0,2.8,6.5);camera.lookAt(0,0,0);},1800);}else{camera.position.set(0,2.8,6.5);camera.lookAt(0,0,0);}};
const toc=$('toc'),shade=$('shade');function toggleToc(v){toc.classList.toggle('open',v);shade.classList.toggle('show',v)}
$('tocBtn').onclick=()=>toggleToc(true);$('closeToc').onclick=()=>toggleToc(false);shade.onclick=()=>toggleToc(false);
$('tocItems').innerHTML=lessons.map((l,i)=>`<button class="toc-item ${i===0?'active':''}" data-i="${i}"><span>${arabic(i+1)}. ${l.title}</span><small>ص ${l.pages}</small></button>`).join('');
$('tocItems').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;index=+b.dataset.i;renderLesson();[...$('tocItems').children].forEach(x=>x.classList.toggle('active',x===b));toggleToc(false);});
$('bookTitle').textContent=window.LESSONS.title;init3D();renderLesson();
