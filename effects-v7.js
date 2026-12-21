(() => {
'use strict';
function start(){
 // Movimento lateral igual à referência: 15 px em ciclos de cinco segundos.
 const whatsapp=document.querySelector('.whatsapp-float');let waAnimation;
 function stopWA(){if(waAnimation)waAnimation.cancel()}
 function startWA(){stopWA();if(!whatsapp||!whatsapp.animate||document.hidden||whatsapp.matches(':hover,:focus'))return;waAnimation=whatsapp.animate([{transform:'translate(0,0)'},{transform:'translate(-15px,0)'},{transform:'translate(0,0)'}],{duration:5000,iterations:Infinity,easing:'ease-in-out'})}
 if(whatsapp){whatsapp.addEventListener('mouseenter',stopWA);whatsapp.addEventListener('mouseleave',startWA);whatsapp.addEventListener('focus',stopWA);whatsapp.addEventListener('blur',startWA);document.addEventListener('visibilitychange',()=>document.hidden?stopWA():startWA());startWA()}
 if(!('IntersectionObserver' in window))return;
 // Repete somente após o elemento sair totalmente da tela.
 function watch(elements,enter,threshold){const running=new Map();const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>=threshold&&!running.has(e.target)){running.set(e.target,enter(e.target))}else if(!e.isIntersecting&&running.has(e.target)){const cancel=running.get(e.target);if(cancel)cancel();running.delete(e.target)}}),{threshold:[0,threshold]});elements.forEach(e=>observer.observe(e))}
 const candidates=[...document.querySelectorAll('.hero-card,.section-heading,.service-grid article,.process>div,.process li,.about>div,.contact-intro,.contact fieldset,.property-filters,.property-empty,.property-card')];
 const blocks=candidates.filter(el=>!candidates.some(parent=>parent!==el&&parent.contains(el)));
 watch(blocks,el=>{if(!el.animate||el.contains(document.activeElement))return()=>{};const a=el.animate([{opacity:0,transform:'translateY(38px)'},{opacity:1,transform:'translateY(0)'}],{duration:1000,easing:'cubic-bezier(.16,1,.3,1)'});return()=>a.cancel()},.12);
 // Letra a letra, preservando palavras, cores, quebras e texto acessível.
 const headings=[...document.querySelectorAll('main h1,main h2')].filter(el=>!el.closest('dialog'));
 headings.forEach(heading=>{
  const accessible=document.createElement('span');accessible.className='asc-sr';accessible.innerHTML=heading.innerHTML;
  const visual=document.createElement('span');visual.setAttribute('aria-hidden','true');while(heading.firstChild)visual.append(heading.firstChild);heading.append(accessible,visual);
  const walker=document.createTreeWalker(visual,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{const fragment=document.createDocumentFragment();node.textContent.split(/(\s+)/).forEach(word=>{if(!word)return;if(/^\s+$/.test(word)){fragment.append(document.createTextNode(word));return}const wrapper=document.createElement('span');wrapper.className='asc-word';Array.from(word).forEach(char=>{const span=document.createElement('span');span.className='asc-char';span.textContent=char;wrapper.append(span)});fragment.append(wrapper)});node.replaceWith(fragment)});
  // Até o primeiro disparo, o título fica legível caso a observação atrase.
  heading.classList.add('asc-writing','asc-complete');
 });
 watch(headings,heading=>{
  const chars=[...heading.querySelectorAll('.asc-char')];heading.classList.remove('asc-complete');chars.forEach(c=>c.classList.remove('asc-written'));
  const duration=Math.min(3200,Math.max(1800,chars.length*75));let elapsed=0,last,frame,shown=0;
  function tick(time){if(last!==undefined&&!document.hidden)elapsed+=Math.min(time-last,64);last=time;const progress=Math.min(1,Math.max(0,(elapsed-300)/duration));const amount=Math.floor(progress*chars.length);while(shown<amount)chars[shown++].classList.add('asc-written');if(progress<1)frame=requestAnimationFrame(tick);else heading.classList.add('asc-complete')}
  frame=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(frame);heading.classList.add('asc-complete');chars.forEach(c=>c.classList.remove('asc-written'))};
 },.35);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
