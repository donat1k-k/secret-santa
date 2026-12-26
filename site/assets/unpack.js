'use strict';

// Each new parcel rises behind the lip of its parent. All distances after
// the initial approach are relative to the stage, including on rotation.
async function openEnglishGift(card, box, status, burst) {
  const stage=document.createElement('div');
  stage.className='unpacking';
  stage.setAttribute('aria-hidden','true');
  const template=box.querySelector('.present');
  const certificate=template.querySelector('.ticket').cloneNode(true);
  const effects=[];
  function play(el,frames,duration,delay=0,easing='cubic-bezier(.42,0,.24,1)') {
    const effect=el.animate(frames,{duration,delay,easing,fill:'both'});
    effects.push(effect);
    if (document.hidden) effect.pause();
    return effect.finished.catch(()=>{});
  }
  function visibility() {
    for (const fx of effects) {
      if (document.hidden && fx.playState==='running') fx.pause();
      else if (!document.hidden && fx.playState==='paused') fx.play();
    }
  }
  function parcel() {
    const shell=document.createElement('div');
    shell.className='parcel-layer';
    const gift=template.cloneNode(true);
    gift.querySelector('.ticket').remove();
    shell.append(gift);
    stage.append(shell);
    return gift;
  }
  function lift(gift,side) {
    const tilt=winter.reduced.matches ? .55 : 1;
    play(gift.querySelector('.cap'),[
      {transform:'none'},
      {transform:'translateY(-2%) rotateZ('+side*2+'deg)',offset:.18},
      {transform:'translateY(0%) rotateZ('+side*-1.5+'deg)',offset:.29},
      {transform:'translate3d(0,-29%,18px) rotateZ('+side*6+'deg) rotateX(-9deg)',offset:.58},
      {transform:'translate3d('+side*24*tilt+'%,-48%,12px) rotateZ('+side*18+'deg) rotateX(-19deg)',opacity:1,offset:.77},
      {transform:'translate3d('+side*49*tilt+'%,-63%,0px) rotateZ('+side*38+'deg) rotateX(-38deg)',opacity:0}
    ],2440,0,'cubic-bezier(.36,0,.59,1)');
    play(gift.querySelector('.underside'),[{opacity:0},{opacity:1}],410,930);
    play(gift.querySelector('.interior'),[{opacity:0},{opacity:1}],155,825);
    play(gift.querySelector('.rays'),[
      {opacity:0,transform:'scale(.42)'},
      {opacity:1,transform:'scale(1.7)',offset:.48},
      {opacity:.55,transform:'scale(1.28)'}
    ],2080,830);
  }
  // The cut follows the V-shaped edge of the printed carton.
  function emerge(element,size) {
    const wrap=element.parentElement;
    const rim='polygon(-80% -130%,180% -130%,180% 47%,50% '+(50+6.6*size)+'%,-80% 47%)';
    wrap.style.clipPath=rim;
    return ()=>{wrap.style.clipPath='none'};
  }
  const hold=ms=>play(stage,[{opacity:1},{opacity:1}],ms);
  const sizes=[1,.84,.69];
  const start=box.getBoundingClientRect();
  card.classList.add('opening');
  box.style.visibility='hidden';
  card.append(stage);
  document.addEventListener('visibilitychange',visibility);
  try {
    let gift=parcel();
    const rect=stage.getBoundingClientRect();
    const dx=start.left-rect.left+(start.width-rect.width)/2;
    const dy=start.top-rect.top+(start.height-rect.height)/2;
    status.textContent='Открываем подарок';
    await play(gift,[
      {transform:'translate('+dx+'px,'+dy+'px) scale('+start.width/rect.width+')'},
      {transform:'translate(0,0) scale(1)'}
    ],1200);
    for (let i=0;i<sizes.length;i++) {
      const size=sizes[i];
      stage.dataset.layer=String(i+1);
      lift(gift,i===1?-1:1);
      await hold(1720);
      winter.chime();
      burst(gift);
      if (i===sizes.length-1) break;
      const next=parcel();
      const release=emerge(next,size);
      await play(next,[
        {transform:'translateY(23%) scale(.31)'},
        {transform:'translateY(-32%) scale('+.48*size+')'}
      ],1370);
      release();
      status.textContent='Внутри ещё одна коробка!';
      play(gift,[
        {opacity:1,transform:'translateY(0) scale('+size+')'},
        {opacity:0,transform:'translateY(21%) scale('+size*.68+')'}
      ],940);
      await play(next,[
        {transform:'translateY(-32%) scale('+.48*size+')'},
        {transform:'translateY(0) scale('+sizes[i+1]+')'}
      ],1230);
      gift=next;
      await hold(420);
    }
    const sleeve=document.createElement('div');
    sleeve.className='parcel-layer';
    sleeve.append(certificate);
    stage.append(sleeve);
    const release=emerge(certificate,sizes.at(-1));
    await play(certificate,[
      {transform:'translate(-50%,-24%) rotateX(58deg) scale(.24)'},
      {transform:'translate(-50%,-94%) rotateX(0deg) scale(.47)'}
    ],1140);
    release();
    await play(certificate,[
      {transform:'translate(-50%,-94%) scale(.47)'},
      {transform:'translate(-50%,-132%) scale(1)'}
    ],1160);
    stage.dataset.layer='certificate';
    status.textContent='Твой подарок — подготовка к IELTS и SAT';
    burst(certificate);
    await hold(5200);
    await play(stage,[{opacity:1},{opacity:0}],820,0,'ease-in');
  } finally {
    document.removeEventListener('visibilitychange',visibility);
    for (const fx of effects) fx.cancel();
    stage.remove();
    box.hidden=true;
    box.style.visibility='';
  }
}
