(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const preloader=document.querySelector('.preloader');
  const introLogo=preloader?.querySelector('.preloader-logo');
  let introFinished=false;
  const finishIntro=()=>{if(introFinished)return;introFinished=true;preloader?.classList.add('done');document.querySelector('.nav')?.classList.add('visible')};
  const introFallback=window.setTimeout(finishIntro,4200);
  if(introLogo){
    const startIntro=()=>{if(introFinished)return;if(reduceMotion){finishIntro();return}introLogo.addEventListener('animationend',finishIntro,{once:true});introLogo.classList.add('play')};
    introLogo.addEventListener('load',startIntro,{once:true});
    introLogo.addEventListener('error',finishIntro,{once:true});
    if(introLogo.complete){if(introLogo.naturalWidth)startIntro();else finishIntro()}
  }else finishIntro();
  const cars = [
    {name:'CCGT1',type:'A TRIBUTE MADE REAL',description:'A road-legal, track-ready endurance machine. The racing life it was always meant to live.',image:'https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net/drupal/styles/1920x1400/azure/2026-08/000023.jpeg',alt:'Koenigsegg CCGT1',url:'https://www.koenigsegg.com/model/CCGT1'},
    {name:'CC850',type:'THE DRIVER’S DREAM',description:'A timeless silhouette meets a transmission that gives the driver every choice.',image:'https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net/drupal/styles/autox720/azure/2022-08/ac80a1f0b4c3bbf2_org.jpg',alt:'Koenigsegg CC850',url:'https://www.koenigsegg.com/model/cc850'},
    {name:'GEMERA',type:'THE MEGA GT',description:'Four seats. A world-first powertrain. A new way to share the megacar experience.',image:'https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net/drupal/styles/1920x1400/azure/2025-10/KenoZache_IMG_9853.jpg',alt:'Koenigsegg Gemera',url:'https://www.koenigsegg.com/model/gemera'},
    {name:'JESKO ABSOLUT',type:'THE FASTEST KOENIGSEGG EVER',description:'A pursuit of ultimate speed, shaped by an obsession with aerodynamic efficiency.',image:'https://koenigsegg-cdn-g7eehhd6f0ewcaff.z02.azurefd.net/drupal/styles/1000x1600/azure/2024-03/Pre-series%20Jesko%202.jpg',alt:'Koenigsegg Jesko Absolut',url:'https://www.koenigsegg.com/model/jesko-absolut'}
  ];
  const img = document.querySelector('#car-image'), title = document.querySelector('#car-name'), type = document.querySelector('#car-type'), desc = document.querySelector('#car-description'), counter = document.querySelector('#current-number'), infoLink = document.querySelector('.car-info .text-link'), dots = document.querySelector('.car-dots');
  let active = 0;
  cars.forEach((car,index) => {const b=document.createElement('button');b.className='car-dot'+(!index?' active':'');b.setAttribute('role','tab');b.setAttribute('aria-label',`Show ${car.name}`);b.setAttribute('aria-selected',String(!index));b.addEventListener('click',()=>show(index));dots.append(b)});
  function show(index){active=(index+cars.length)%cars.length;const car=cars[active];img.classList.add('changing');setTimeout(()=>{img.src=car.image;img.alt=car.alt;title.textContent=car.name;type.textContent=car.type;desc.textContent=car.description;infoLink.href=car.url;infoLink.innerHTML=`Explore the ${car.name} <span>↗</span>`;counter.textContent=String(active+1).padStart(2,'0');img.classList.remove('changing')},reduceMotion?0:230);[...dots.children].forEach((dot,i)=>{dot.classList.toggle('active',i===active);dot.setAttribute('aria-selected',String(i===active))})}
  document.querySelector('.car-arrow.prev').addEventListener('click',()=>show(active-1));document.querySelector('.car-arrow.next').addEventListener('click',()=>show(active+1));
  const staggerHeadings=document.querySelectorAll('.hero h1,.intro h2,.section-heading h2,.engineering-copy h2,.manifesto-copy h2,.heritage-title,.footer-top h2');
  function splitWords(element){
    const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);const nodes=[];
    while(walker.nextNode())if(walker.currentNode.textContent.trim())nodes.push(walker.currentNode);
    nodes.forEach(node=>{const fragment=document.createDocumentFragment();node.textContent.split(/(\s+)/).forEach(part=>{if(!part)return;if(/^\s+$/.test(part)){fragment.append(document.createTextNode(part));return}const word=document.createElement('span');word.className='stagger-word';word.textContent=part;word.setAttribute('aria-hidden','true');fragment.append(word)});node.parentNode.replaceChild(fragment,node)});
    element.setAttribute('aria-label',element.textContent.replace(/\s+/g,' ').trim());
  }
  staggerHeadings.forEach(splitWords);
  const reveals=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target)}}),{threshold:.14});reveals.forEach(el=>observer.observe(el))}else reveals.forEach(el=>el.classList.add('in-view'));
  if(!reduceMotion&&window.gsap&&window.ScrollTrigger){gsap.registerPlugin(ScrollTrigger);staggerHeadings.forEach((heading,index)=>{const words=heading.querySelectorAll('.stagger-word');if(heading.matches('.hero h1'))gsap.fromTo(words,{yPercent:115,opacity:0},{yPercent:0,opacity:1,duration:.9,stagger:.09,ease:'power3.out',delay:.55});else gsap.fromTo(words,{yPercent:115,opacity:0},{yPercent:0,opacity:1,duration:.8,stagger:.065,ease:'power3.out',scrollTrigger:{trigger:heading,start:'top 86%',once:true}})});document.querySelectorAll('.parallax').forEach(el=>gsap.fromTo(el,{yPercent:-8,scale:1.12},{yPercent:8,scale:1.12,ease:'none',scrollTrigger:{trigger:el.closest('section'),start:'top bottom',end:'bottom top',scrub:1.2}}))}
  if(!reduceMotion&&window.Lenis){const lenis=new Lenis({duration:1.15,smoothWheel:true});if(window.gsap&&window.ScrollTrigger){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}else{const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}}
  document.querySelector('.mobile-menu').addEventListener('click',()=>{const nav=document.querySelector('.nav nav');const open=nav.dataset.open==='true';nav.dataset.open=String(!open);nav.style.cssText=open?'':'display:flex;position:absolute;top:76px;left:0;right:0;padding:27px 7%;background:#0c0d0e;flex-direction:column;gap:24px;margin:0'});
})();
