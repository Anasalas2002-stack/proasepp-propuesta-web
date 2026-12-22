(function(){
  var d=document,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.add('js');
  /* nav */
  var nav=d.querySelector('.nav'),ult=0;
  addEventListener('scroll',function(){
    var y=scrollY;nav.classList.toggle('solida',y>30);
    nav.classList.toggle('oculta',y>ult&&y>500&&!nav.classList.contains('abierta'));ult=y;
  },{passive:true});
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    var tmr,dentro=false,mostrar=function(){nav.classList.add('visible');clearTimeout(tmr);tmr=setTimeout(function(){if(!dentro&&!nav.contains(d.activeElement))nav.classList.remove('visible')},2200)};
    addEventListener('mousemove',mostrar,{passive:true});
    nav.addEventListener('mouseenter',function(){dentro=true;mostrar()});
    nav.addEventListener('mouseleave',function(){dentro=false;mostrar()});
    nav.addEventListener('focusin',mostrar);
  }
  var mb=d.querySelector('.menu-btn');
  if(mb)mb.addEventListener('click',function(){var a=nav.classList.toggle('abierta');mb.setAttribute('aria-expanded',a);d.body.style.overflow=a?'hidden':''});

  /* filtros de casos */
  var fb=d.querySelectorAll('.filtros button');
  fb.forEach(function(b){b.addEventListener('click',function(){
    fb.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    var f=b.dataset.f;
    d.querySelectorAll('.ods-bloque').forEach(function(s){s.hidden=f!=='todos'&&s.id!==f});
    if(window.ScrollTrigger)ScrollTrigger.refresh();
  })});
  if(location.hash&&fb.length){var h=location.hash.slice(1),bt=d.querySelector('.filtros [data-f="'+h+'"]');if(bt)bt.click()}

  /* formulario: abre el correo con el mensaje armado */
  var fm=d.querySelector('form[data-correo]');
  if(fm)fm.addEventListener('submit',function(e){e.preventDefault();var f=new FormData(fm);
    var cuerpo='Nombre: '+f.get('nombre')+'\nOrganización: '+f.get('org')+'\nTipo: '+f.get('tipo')+'\nTeléfono: '+f.get('tel')+'\n\n'+f.get('mensaje');
    location.href='mailto:'+fm.dataset.correo+'?subject='+encodeURIComponent('Contacto web: '+f.get('tipo'))+'&body='+encodeURIComponent(cuerpo)});

  if(!window.gsap||reduce){d.querySelectorAll('[data-r]').forEach(function(e){e.style.opacity=1;e.style.transform='none'});return}
  gsap.registerPlugin(ScrollTrigger);

  /* titular del hero: sube por palabras */
  var hs=d.querySelectorAll('.hero h1 .l span');
  if(hs.length)gsap.from(hs,{yPercent:110,duration:1.1,ease:'power4.out',stagger:.08,delay:.15});
  var ht=d.querySelectorAll('.hero-top > *, .hero .franja i');
  if(ht.length)gsap.from(ht,{opacity:0,y:16,duration:.8,stagger:.04,delay:.6,ease:'power2.out'});

  d.querySelectorAll('[data-r]').forEach(function(el){
    gsap.to(el,{opacity:1,y:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%'}});
  });
  /* fotos: leve desplazamiento */
  d.querySelectorAll('[data-par] img').forEach(function(im){
    gsap.fromTo(im,{yPercent:-6,scale:1.12},{yPercent:6,scale:1.12,ease:'none',scrollTrigger:{trigger:im.parentNode,start:'top bottom',end:'bottom top',scrub:true}});
  });

  /* secuencia oscura: pasos de Obras por Impuestos en horizontal */
  var pin=d.querySelector('.oxi-pin'),pista=d.querySelector('.oxi-pista');
  if(pin&&pista&&innerWidth>1000){
    var pasos=pista.querySelectorAll('.paso'),fr=d.querySelectorAll('.oxi-pie .franja i');
    var dx=function(){return Math.max(0,pista.scrollWidth-innerWidth)};
    var tl=gsap.timeline({scrollTrigger:{trigger:pin,start:'top top',end:function(){return '+='+(dx()+innerHeight*.9)},pin:true,scrub:.6,invalidateOnRefresh:true,
      onUpdate:function(s){var n=Math.round(s.progress*fr.length);fr.forEach(function(f,i){f.classList.toggle('on',i<n)})}}});
    tl.to(pista,{x:function(){return -dx()},ease:'none',duration:1},0);
    var k=1/pasos.length;pasos.forEach(function(p,i){tl.to(p,{'--p':1,ease:'none',duration:k},i*k)});
  }
})();
