/* Hero «Del papel al territorio»: la franja del logo se levanta y se vuelve territorio. */
(function(){
  var cont=document.querySelector('.hero-3d');
  if(!cont||!window.THREE)return;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COL=[0x021f5b,0x034794,0x0a71a9,0xb1450f,0xf07408,0xdda80a,0xfce10e,0xb2ca40,0x62903a,0x239e65,0x166e48];
  var ALT=[1.4,2.3,1.1,1.9,2.7,1.5,2.1,1.05,2.5,1.65,1.25];
  /* destino de cada bloque en el «territorio» (x,z) */
  var DEST=[[-3.9,-1.4],[-5.4,1.35],[-2.4,1.4],[-.1,-1.5],[1.35,-1.75],[.55,1.5],[2.2,1.3],[2.55,-1.2],[5.05,-1.55],[5.15,1.4],[-2.2,-1.95]];
  if(THREE.ColorManagement)THREE.ColorManagement.legacyMode=false;
  var renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputEncoding=THREE.sRGBEncoding;
  cont.appendChild(renderer.domElement);
  var scene=new THREE.Scene();
  var cam=new THREE.PerspectiveCamera(22,1,.1,300);
  scene.add(new THREE.HemisphereLight(0xffffff,0xcfc8b8,.75));
  var sol=new THREE.DirectionalLight(0xffffff,.9);
  sol.position.set(-6,12,9);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);
  sol.shadow.camera.left=-12;sol.shadow.camera.right=12;sol.shadow.camera.top=12;sol.shadow.camera.bottom=-12;sol.shadow.radius=6;
  scene.add(sol);
  var piso=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.ShadowMaterial({opacity:.13}));
  piso.rotation.x=-Math.PI/2;piso.receiveShadow=true;scene.add(piso);

  var grupo=new THREE.Group();scene.add(grupo);
  var papel=new THREE.Mesh(new THREE.BoxGeometry(14.2,.06,6.6),new THREE.MeshStandardMaterial({color:0xfffdf8,roughness:.9}));
  papel.position.y=.03;papel.receiveShadow=true;papel.castShadow=true;grupo.add(papel);
  var anchoTotal=12,x=-anchoTotal/2,bloques=[];
  COL.forEach(function(c,i){
    var w=i===0?2:1;
    var m=new THREE.Mesh(new THREE.BoxGeometry(w*.94,1,1),new THREE.MeshStandardMaterial({color:c,roughness:.62,metalness:0}));
    m.castShadow=true;m.receiveShadow=true;
    m.position.x=x+w/2;m.position.z=0;
    m.userData={alt:ALT[i],w:w,x0:x+w/2,x1:DEST[i][0],z1:DEST[i][1]};x+=w;
    grupo.add(m);bloques.push(m);
  });
  /* camino: una línea que une los bloques sobre el suelo */
  var vias=[],matVia=new THREE.MeshBasicMaterial({color:0x0a1f4f,transparent:true,opacity:0});
  [[0,.2,13.4,.12],[-1.15,0,.12,6],[3.8,0,.12,6]].forEach(function(v,i){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),matVia);m.rotation.x=-Math.PI/2;
    m.position.set(v[0],.065,v[1]);m.userData={l:v[2],a:v[3],i:i};vias.push(m);grupo.add(m);});

  var ex=0,ey=0,tx=0,ty=0;
  addEventListener('pointermove',function(e){tx=(e.clientX/innerWidth-.5);ty=(e.clientY/innerHeight-.5)},{passive:true});

  function tam(){
    var w=cont.clientWidth,h=cont.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    /* que la franja ocupe ~62% del ancho (o lo que permita la altura) */
    var vis=17/(w<700?1.05:.66);
    dist=vis/2/Math.tan(cam.fov*Math.PI/360)/cam.aspect;
    var porAlto=7.4/2/Math.tan(cam.fov*Math.PI/360);
    dist=Math.max(dist,porAlto*1.15);
  }
  var dist=30;tam();addEventListener('resize',tam);

  function ease(t){t=Math.min(Math.max(t,0),1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
  var t0=performance.now(),visible=true;
  new IntersectionObserver(function(e){visible=e[0].isIntersecting}).observe(cont);

  function cuadro(now){
    requestAnimationFrame(cuadro);
    if(!visible)return;
    var t=reduce?99:(now-t0)/1000;
    /* 0–1.2 s: franja plana vista de frente (como en el logo). 1–3.4 s: gira y se levanta. */
    var g=ease((t-.9)/2.2);
    var elev=.05+g*.6, az=g*-.5;
    ex+=(tx-ex)*.05;ey+=(ty-ey)*.05;
    var a=az+ex*.18, e=elev-ey*.08;
    cam.position.set(Math.sin(a)*dist*Math.cos(e),Math.sin(e)*dist+.9,Math.cos(a)*dist*Math.cos(e));
    cam.lookAt(0,.15+g*.2,0);
    bloques.forEach(function(b,i){
      var k=ease((t-1.1-i*.09)/1.5);
      var respira=reduce?0:Math.sin(t*.9+i*.8)*.07*k;
      var h=.04+(b.userData.alt-.04)*k+respira;
      b.scale.y=h;b.position.y=.06+h/2;
      var m=ease((t-1.0-i*.06)/1.6);b.position.x=b.userData.x0+(b.userData.x1-b.userData.x0)*m;b.position.z=b.userData.z1*m;
    });
    var r=ease((t-2.5)/1.2);matVia.opacity=r>0?.9:0;
    vias.forEach(function(v){var q=ease((t-2.5-v.userData.i*.25)/1.1);var hz=v.userData.l>v.userData.a;
      v.scale.set(hz?Math.max(q,.001)*v.userData.l:v.userData.l,hz?v.userData.a:Math.max(q,.001)*v.userData.a,1);});
    renderer.render(scene,cam);
  }
  requestAnimationFrame(cuadro);
})();
