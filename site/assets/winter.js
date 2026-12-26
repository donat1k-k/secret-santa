'use strict';

const winter = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.querySelector('#snow');
  const ctx = canvas.getContext('2d');
  const warm = document.documentElement.classList.contains('english');
  const sky = document.querySelector('.stars');
  const sound = document.querySelector('.sound');
  const snowSwitch = document.querySelector('.snow-switch');
  const random = Math.random;
  let width, height, flakes, last, frame;
  let snowing = true;
  let gust = 0;
  let sparks = [];
  let audio;
  const Audio = window.AudioContext || window.webkitAudioContext;

  // Audio is opt-in. The page never needs to request microphone access.
  if (Audio) {
    sound.hidden = false;
    sound.onclick = async () => {
      try {
        audio ??= new Audio();
        const on = sound.getAttribute('aria-pressed') !== 'true';
        if (on) await audio.resume();
        sound.setAttribute('aria-pressed', String(on));
        sound.title = on ? 'Выключить звук' : 'Включить звук';
        if (on) chime();
        else await audio.suspend();
      } catch {
        sound.hidden = true;
      }
    };
  }
  function note(hz, offset, volume, duration) {
    if (!audio || sound.getAttribute('aria-pressed') !== 'true') return;
    const when = audio.currentTime + offset;
    const bell = audio.createOscillator(), envelope = audio.createGain();
    bell.frequency.value = hz;
    envelope.gain.setValueAtTime(.0001, when);
    envelope.gain.exponentialRampToValueAtTime(volume, when + .009);
    envelope.gain.exponentialRampToValueAtTime(.0001, when + duration);
    bell.connect(envelope).connect(audio.destination);
    bell.start(when);
    bell.stop(when + duration + .01);
  }
  function chime() {
    [784,988,1175,1568].forEach((hz,i) => {
      note(hz, i * .12, .07, 1.6);
      note(hz * 2.01, i * .12, .017, .8);
    });
  }

  function placeStars() {
    const points = width > height ?
      [[15,29,25],[28,50,12],[7,37,11],[33,11,15],[75,20,28],[89,10,14],[94,41,20],[81,56,10],[68,80,22],[38,85,11],[26,33,12],[77,39,9]] :
      [[4,23,12],[19,12,10],[88,15,20],[94,31,10],[3,36,9],[8,60,15],[90,62,11],[69,69,18],[46,72,8],[21,66,8]];
    sky.replaceChildren(...points.map(([x,y,d]) => {
      const spark = document.createElement('i');
      spark.style.cssText = 'left:'+x+'%;top:'+y+'%;--size:'+d+'px;--delay:-'+random()*6+'s';
      return spark;
    }));
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(2,window.devicePixelRatio || 1);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    flakes = Array.from({length:Math.min(460,Math.max(135,width*height/2450))}, (_,i) => {
      const z = random()**1.5;
      return {
        x:random()*width, y:random()*height, r:.65+z*2.15, crystal:i%17===0,
        speed:32+z*79, phase:random()*Math.PI*2, light:.48+.48*random()
      };
    });
    placeStars();
    draw(performance.now(), 0);
  }
  // The largest flakes get six branches, like the ornament on the paper card.
  const crystal = new Path2D();
  for (let i=0;i<6;i++) {
    const a=i*Math.PI/3, x=Math.cos(a), y=Math.sin(a);
    crystal.moveTo(0,0);
    crystal.lineTo(6*x,6*y);
    crystal.moveTo(4.8*x-1.6*y,4.8*y+1.6*x);
    crystal.lineTo(3.1*x,3.1*y);
    crystal.lineTo(4.8*x+1.6*y,4.8*y-1.6*x);
  }
  function draw(time, dt) {
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle = ctx.strokeStyle = warm ? '#ffe9d5' : '#f5faff';
    const calm = reduced.matches;
    gust *= Math.exp(-3.3*dt);
    if (snowing) for (const f of flakes) {
      f.x += dt*((calm?6:14)*Math.sin(time*.0013+f.phase)+9+gust*64);
      f.y += dt*f.speed*((calm ? .82 : 1)+gust*.78);
      if (f.y>height+9) { f.y=-9; f.x=random()*width }
      if (f.x>width+9) f.x=-9;
      if (f.x< -9) f.x=width+9;
      const centre = Math.abs(f.x/width-.5)<(width>height?.22:.38) && f.y/height<.72;
      ctx.globalAlpha = f.light*(centre ? .34 : .96);
      if (f.crystal) {
        ctx.save();
        ctx.translate(f.x,f.y);
        ctx.rotate(f.phase+time*(calm ? .00017 : .00052));
        const scale=.54+.22*f.r;
        ctx.scale(scale,scale);
        ctx.lineWidth=1.2;
        ctx.stroke(crystal);
        ctx.restore();
        continue;
      }
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2); ctx.fill();
    }
    for (const s of sparks) {
      s.x += s.vx*dt;
      s.y += s.vy*dt;
      s.vy += 190*dt;
      s.life -= dt;
      ctx.globalAlpha = Math.min(1,Math.max(0,s.life*1.6));
      ctx.fillStyle = s.color;
      const r = s.size * ctx.globalAlpha;
      ctx.beginPath(); ctx.arc(s.x,s.y,r*.45,0,Math.PI*2); ctx.fill();
      if (s.star) {
        ctx.fillRect(s.x-r,s.y-.65,r*2,1.3);
        ctx.fillRect(s.x-.65,s.y-r*1.35,1.3,r*2.7);
      }
    }
    if (sparks.length) sparks = sparks.filter(s=>s.life>0);
    ctx.globalAlpha=1;
  }
  function burst(x,y,n=70) {
    if (!snowing) return;
    if (n>28) gust = reduced.matches ? .37 : 1;
    if (reduced.matches) n = Math.ceil(n*.68);
    for (let i=0;i<n;i++) {
      const angle = random()*Math.PI*2, speed = 42+random()*Math.min(360,width*.62);
      sparks.push({
        x, y, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed-85, life:.6+random()*1.25,
        color:i%3===0 ? (warm?'#ffcd72':'#acd7ff'):'#fff9ea', star:i%6===0, size:1+random()*4
      });
    }
    if (sparks.length>350) sparks = sparks.slice(-350);
  }
  function animate(time) {
    const elapsed = time-last;
    if (elapsed>=15) {
      draw(time,Math.min(.08,elapsed/1000));
      last=time;
    }
    frame = requestAnimationFrame(animate);
  }
  function toggleAnimation() {
    cancelAnimationFrame(frame);
    sparks=[];
    last=performance.now();
    draw(last,0);
    if (snowing && !document.hidden) frame=requestAnimationFrame(animate);
  }
  snowSwitch.hidden=false;
  snowSwitch.addEventListener('click',()=>{
    snowing=!snowing;
    snowSwitch.setAttribute('aria-pressed',String(snowing));
    snowSwitch.title=snowing?'Остановить снег':'Включить снег';
    document.documentElement.classList.toggle('still',!snowing);
    toggleAnimation();
    note(snowing?1046:784,0,.03,.35);
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest('button,a');
    if (!button || button.getAttribute('aria-disabled')==='true' || button.disabled) return;
    const rect=button.getBoundingClientRect();
    burst(rect.left+rect.width/2+scrollX,rect.top+rect.height/2+scrollY,button.classList.contains('ts-button')?65:23);
    button.animate?.([
      {transform:'scale(1)',filter:'brightness(1)'},
      {transform:'scale(.94)',filter:'brightness(1.34)',offset:.28},
      {transform:'scale(1)',filter:'brightness(1)'}
    ],{duration:320,easing:'ease-out'});
  },true);
  resize();
  toggleAnimation();
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange',toggleAnimation);
  reduced.addEventListener('change',toggleAnimation);
  document.querySelector('.card').addEventListener('pointerdown', e => {
    if (e.target.closest('button,a,.art')) return;
    burst(e.pageX,e.pageY,21);
    note(988 + Math.floor(e.clientX/width*5)*110, 0, .04, .5);
  });
  return {reduced, burst, chime, tick: () => note(1200,0,.026,.067)};
})();
