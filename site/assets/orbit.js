'use strict';

const roulette = (() => {
  const assistants = [
    ['Gemini', 'gemini'], ['DeepSeek','deepseek'], ['Grok','grok'], ['Copilot','copilot'],
    ['GigaChat','giga'], ['Perplexity','perplexity'], ['Kimi','kimi'], ['Meta AI','metaai'],
    ['Mistral','mistral'], ['Midjourney','midjourney'], ['Muse','muse'], ['Suno','suno'],
    ['HuggingChat','huggingface'], ['MiniMax','minimax'], ['Poe','poe'], ['Qwen','qwen'],
    ['Claude','claude'], ['Алиса AI','alice'], ['ChatGPT','openai']
  ];
  // US monthly list prices. The order of the final two entries is intentional.
  const plans = [['Go','$8'], ['Pro','$100'], ['Pro','$500'], ['Pro','$200'], ['Plus','$20']];
  const container = document.querySelector('.candidates');
  const reel = document.querySelector('.orbit');
  const wrap = (index,n) => ((index%n)+n)%n;
  const logo = id => {
    const img = document.createElement('img');
    img.src = '../assets/icons/'+id+'.svg';
    img.alt = '';
    img.draggable = false;
    return img;
  };
  let tiles, list, selected;

  function intro() {
    const icons = ['qwen','claude','openai','deepseek','gemini'];
    container.replaceChildren(...icons.map((id,i)=>{
      const item=logo(id);
      item.style.setProperty('--pos',i-2);
      item.style.setProperty('--dist',Math.abs(i-2));
      return item;
    }));
    reel.classList.remove('settled');
  }

  function setList(tariffs=false) {
    list = tariffs ? plans : assistants;
    selected = null;
    reel.classList.remove('settled');
    tiles = list.map(([name,id]) => {
      const tile = document.createElement('div');
      tile.className = 'item';
      if (id === 'alice' || id === 'giga') {
        const mark = document.createElement('span');
        mark.className = 'initial ' + id;
        mark.textContent = id === 'giga' ? 'G' : 'Я';
        tile.append(mark);
      } else {
        tile.append(logo(tariffs ? 'openai' : id));
      }
      const text = document.createElement('b');
      text.textContent = tariffs ? 'ChatGPT '+name : name;
      tile.append(text);
      if (tariffs) {
        const price = document.createElement('strong');
        price.textContent = id;
        tile.append(price);
      }
      return tile;
    });
    container.replaceChildren(...tiles);
    show(0);
  }

  function show(value) {
    const n=list.length;
    const slot=wrap(Math.round(value),n);
    if (slot!==selected) {
      if (selected!==null) winter.tick();
      selected=slot;
    }
    for (let i=0;i<n;i++) {
      const delta=wrap(value-i+n/2,n)-n/2;
      const d=Math.abs(delta), tile=tiles[i];
      if (d>=2.49) { tile.hidden=true; continue }
      tile.hidden=false;
      const travel=Math.sin(delta*.52)/Math.sin(.52)*101;
      tile.style.transform='translate3d(-50%,'+(travel-50)+'%,0) rotateX('+(-delta*23)+'deg) scale('+(1-.092*d)+')';
      tile.style.opacity=Math.max(0,1-Math.pow(d/2.42,1.3));
    }
  }

  // Time, reel position and velocity in rows per second. Cubic Hermite
  // interpolation joins the coasting phases without jumps in speed.
  function spin(tariffs=false) {
    const end = list.length * (tariffs ? 7 : 3) - 1;
    const path = tariffs ? [
      [0,0,0],[.38,3.8,18],[1.45,22.8,15],[3,31.35,1.8],
      [4.5,end-.99,.035],[5.35,end-.97,.026],
      [6.45,end+.045,0],[6.88,end,0]
    ] : [
      [0,0,0],[.44,4.7,21],[2.12,38.8,18],[3.6,52.3,2.1],
      [5.06,end-2.04,.17],[5.55,end-1.95,.24],[6.56,end-1.01,.035],
      [7.6,end-.983,.028],[8.65,end+.044,0],[9.05,end,0]
    ];
    // Add complete revolutions at cruising speed before the slow finish.
    const extra = tariffs ? 35 : 38;
    const [launch,position,velocity]=path[1];
    const coast=extra/velocity;
    const keyframes=[
      ...path.slice(0,2),
      [launch+coast,position+extra,velocity],
      ...path.slice(2).map(([time,row,speed])=>[time+coast,row+extra,speed])
    ];
    // Count only frames the visitor actually saw. A throttled or hidden
    // webview must not jump past the near misses straight to the prize.
    let last = performance.now(), t = 0;
    const pace = tariffs ? 1.28 : 1.29;
    return new Promise(resolve => {
      function next(now) {
        if (!document.hidden) t+=Math.min(.10,Math.max(0,(now-last)/1000))*pace;
        last=now;
        const j=keyframes.findIndex(([time])=>time>t);
        if (j<0) {
          show(end+extra);
          tiles[selected].classList.add('chosen');
          reel.classList.add('settled');
          resolve();
          return;
        }
        const [t0,a,v0]=keyframes[j-1], [t1,b,v1]=keyframes[j];
        const interval=t1-t0, u=(t-t0)/interval;
        show(a+(b-a)*u*u*(3-2*u) + interval*u*(u-1)*((u-1)*v0 + u*v1));
        requestAnimationFrame(next);
      }
      next(last);
    });
  }
  function trophy() {
    reel.classList.remove('settled');
    const img=logo('openai');
    img.className='trophy';
    container.replaceChildren(img);
  }
  intro();
  return {intro,setList,spin,trophy};
})();
