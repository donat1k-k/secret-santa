'use strict';

(() => {
  const english = document.documentElement.classList.contains('english');
  const card = document.querySelector('.card');
  const box = document.querySelector('.box');
  const scene = document.querySelector('.scene');
  const title = scene.querySelector('h1');
  const primary = scene.querySelector('.primary');
  const label = primary.querySelector('span');
  const replay = scene.querySelector('.replay');
  const telegram = scene.querySelector('.telegram');
  const message = scene.querySelector('.message');
  const art = scene.querySelector('.art');
  const status = document.querySelector('.live');
  const initial = {title:title.innerHTML, description:message.innerHTML, action:label.textContent};
  const intro = 'intro';
  let cleanupBox=()=>{};
  let locked = false;
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  function focus(element) { element.focus({preventScroll:true}) }
  function burst(element) {
    const {x,y,width,height}=element.getBoundingClientRect();
    winter.burst(x+width/2+scrollX,y+height/2+scrollY,115);
  }
  const depart='cubic-bezier(.58,0,.92,.6)';
  async function motion(element,frames,duration,easing='cubic-bezier(.22,.72,.24,1)') {
    if (!element.animate) return;
    const fx=element.animate(frames,{duration,easing,fill:'forwards'});
    await fx.finished.catch(()=>{});
    fx.cancel();
  }
  // Keep the orbit visible while the title and controls change underneath.
  function carryOrbit() {
    const rect=art.getBoundingClientRect();
    const overlay=document.createElement('div');
    overlay.className='orbit-transition';
    overlay.dataset.phase=card.dataset.phase;
    overlay.setAttribute('aria-hidden','true');
    overlay.inert=true;
    overlay.style.cssText='left:'+rect.left+'px;top:'+rect.top+'px;width:'+rect.width+'px;height:'+rect.height+'px';
    overlay.append(art.cloneNode(true));
    document.body.append(overlay);
    art.style.visibility='hidden';
    motion(overlay,[
      {opacity:1,transform:'none'},
      {opacity:1,transform:'none',offset:.27},
      {opacity:.78,transform:'scale(.96)',offset:.58},
      {opacity:0,transform:'scale(.81)'}
    ],455,'ease-in-out').finally(()=>overlay.remove());
  }
  async function change(phase, content) {
    if (!card.classList.contains('opening')) {
      const startReel=phase==='spinning'||phase==='tariffs';
      // The large trophy sits where the tariff subtitle will appear.
      // Fade it with the outgoing scene, keeping only the initial orbit.
      if (phase==='spinning') carryOrbit();
      await motion(scene,[{opacity:1},{opacity:0,transform:'translateY(-10px)'}],startReel?275:210,depart);
      art.style.visibility='';
    }
    cleanupBox();
    card.classList.remove('opening');
    card.dataset.phase=phase;
    content();
    await motion(scene,[{opacity:0,transform:'translateY(13px) scale(.98)'},{opacity:1,transform:'none'}],english ? 950 : 350);
  }
  function setBusy(busy) {
    locked=busy;
    primary.setAttribute('aria-disabled',String(busy));
    replay.disabled=busy;
  }
  async function unwrap() {
    if (!box.animate) { box.hidden=true; return }
    if (english) return openEnglishGift(card,box,status,burst);
    status.textContent='Открываем подарок';
    card.classList.add('opening');
    const rect=box.getBoundingClientRect();
    const viewport=card.getBoundingClientRect();
    const {width:w,height:h}=viewport;
    const edge=Math.min(w*.51,h*.31,315);
    const x=w*.53-rect.left-rect.width/2;
    const y=viewport.y+h*(h>w ? .47 : .61)-rect.top-rect.height/2;
    const travel='translate('+x+'px,'+y+'px) scale('+(edge/rect.width)+')';
    const effects=[];
    function animate(part,frames,duration,delay=0,easing='cubic-bezier(.36,0,.2,1)') {
      const fx=(part ? box.querySelector(part) : box).animate(frames,{duration,delay,easing,fill:'forwards'});
      effects.push(fx);
      return fx.finished.catch(()=>{});
    }
    cleanupBox=()=>{
      box.hidden=true;
      effects.forEach(effect=>effect.cancel());
      cleanupBox=()=>{};
    };
    const arrival=610;
    animate(null,[{transform:'none'},{transform:travel}],arrival);
    animate('.cap',[
      {transform:'none'},
      {transform:'translateY(-2%) rotateZ(2deg)',offset:.18},
      {transform:'translateY(-.1%) rotateZ(-2deg)',offset:.31},
      {transform:'translate3d(3%,-31%,25px) rotateZ(6deg) rotateX(-11deg)',offset:.55},
      {transform:'translate3d(45%,-66%,20px) rotateZ(22deg) rotateX(-24deg)',opacity:1,offset:.81},
      {transform:'translate3d(78%,-74%,-20px) rotateZ(43deg) rotateX(-45deg)',opacity:0}
    ],1050,arrival-180,'cubic-bezier(.34,0,.5,1)');
    animate('.underside',[{opacity:0},{opacity:1}],235,arrival+220);
    animate('.interior',[{opacity:0},{opacity:1}],85,arrival+115);
    animate('.rays',[
      {opacity:0,transform:'scale(.42)'},
      {opacity:1,transform:'scale(1.7)',offset:.48},
      {opacity:.55,transform:'scale(1.2)'}
    ],980,arrival+150);
    animate('.ticket',[
      {transform:'translateY(2%) rotateX(68deg) scale(.8)',opacity:0},
      {transform:'translateY(-39%) rotateX(14deg) scale(.94)',opacity:1,offset:.24},
      {transform:'translateY(-155%) rotateZ(-8deg) scale(1.22)',opacity:1,offset:.7},
      {transform:'translateY(-166%) rotateZ(-3deg) scale(1.48)',opacity:1}
    ],880,arrival+420);
    await pause(arrival+390);
    burst(box);
    winter.chime();
    await pause(685);
    burst(box.querySelector('.ticket'));
    await pause(435);
    await animate(null,[
      {opacity:1,transform:travel},
      {opacity:0,transform:travel+' translateY(-6%) scale(1.15)'}
    ],265);
  }
  async function reveal() {
    await change('final',()=>{
      if (english) {
        art.hidden=true;
        scene.querySelector('.year').hidden=true;
        title.innerHTML='Подготовка<br>к IELTS и SAT';
        message.hidden=false;
        message.innerHTML='С Новым годом! Желаю тебе высоких баллов. Напиши мне в Telegram, и я пришлю доступ к курсам.';
      } else {
        roulette.trophy();
        title.textContent='ChatGPT Plus';
        message.innerHTML='С Новым годом! Напиши мне в Telegram, и я подключу тебе подписку.';
      }
      primary.hidden=true;
      telegram.hidden=false;
      replay.hidden=false;
      status.textContent='Твой подарок — '+title.innerText.replace(/\s+/g,' ')+'. '+message.textContent;
      focus(telegram);
    });
  }
  async function runReel(tariffs) {
    await change(tariffs?'tariffs':'spinning',()=>{
      title.textContent=tariffs ? 'Тариф ChatGPT' : 'Какая нейросеть?';
      message.hidden=!tariffs;
      message.textContent=tariffs?'Цены в США за месяц':'';
      status.textContent=tariffs?'Санта выбирает тариф ChatGPT':'Санта выбирает нейросеть';
      primary.hidden=true;
      roulette.setList(tariffs);
      focus(title);
    });
    await roulette.spin(tariffs);
    burst(art);
    winter.chime();
    await pause(1050);
  }
  async function firstSpin() {
    await runReel(false);
    await change('selected',()=>{
      roulette.trophy();
      primary.hidden=message.hidden=false;
      title.textContent='ChatGPT';
      message.textContent='Какой тариф выбрал для тебя Санта?';
      label.textContent='Узнать тариф';
      status.textContent='Тебе выпал ChatGPT! '+message.textContent;
      focus(primary);
    });
  }
  async function secondSpin() {
    await runReel(true);
    await reveal();
  }
  async function act(openBox=false) {
    if (locked || primary.hidden) return;
    setBusy(true);
    try {
      if (card.dataset.phase===intro) {
        if (english || openBox) await unwrap();
        else {
          motion(box,[{opacity:1},{opacity:0,transform:'translateY(-15%) scale(.82)'}],275,depart);
          cleanupBox=()=>{box.hidden=true;cleanupBox=()=>{}};
        }
      }
      if (english) await reveal();
      else if (card.dataset.phase===intro) await firstSpin();
      else if (card.dataset.phase==='selected') await secondSpin();
    } finally { setBusy(false) }
  }
  primary.addEventListener('click',()=>act());
  telegram.addEventListener('click',()=>{
    winter.chime();
    burst(telegram);
    motion(telegram.querySelector('svg'),[
      {transform:'none'}, {transform:'translate(70%,-80%) rotate(9deg)',opacity:0,offset:.46},
      {transform:'translate(-50%,50%)',opacity:0,offset:.5}, {transform:'none',opacity:1}
    ],720);
  });
  box.addEventListener('click',()=>act(true));
  art.addEventListener('click',()=>{ if (card.dataset.phase===intro) act() });
  replay.addEventListener('click',async ()=>{
    if (locked) return;
    setBusy(true);
    await change(intro,()=>{
      telegram.hidden=replay.hidden=true;
      title.innerHTML=initial.title;
      message.hidden=english;
      message.innerHTML=initial.description;
      label.textContent=initial.action;
      status.textContent='';
      box.hidden=art.hidden=primary.hidden=false;
      if (!english && !winter.reduced.matches) motion(box,[{opacity:0,transform:'translateY(-10%)'},{opacity:1,transform:'none'}],540);
      if (english) scene.querySelector('.year').hidden=false;
      else roulette.intro();
      focus(primary);
    });
    setBusy(false);
  });
})();
