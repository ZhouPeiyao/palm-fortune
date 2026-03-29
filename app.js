// Load answers from external JSON file
let CARDS=[];
async function loadAnswers(){
  try{
    const response=await fetch('./answers.json');
    const data=await response.json();
    CARDS=data.map(item=>({a:item.a||item.answer||item.text||item.content,t:item.t||item.type||item.category||'MAYBE'}));
    console.log('Loaded '+CARDS.length+' answers from answers.json');
    return true;
  }catch(e){
    console.warn('Failed to load answers.json, using fallback:',e);
    // Fallback answers if JSON load fails
    CARDS=[
{a:'是的，毫无疑问。',t:'YES'},{a:'前景非常好。',t:'YES'},{a:'毋庸置疑。',t:'YES'},
{a:'绝对如此。',t:'YES'},{a:'你可以信赖它。',t:'YES'},{a:'在我看来，是的。',t:'YES'},
{a:'大概率是。',t:'YES'},{a:'前景良好。',t:'YES'},{a:'迹象指向是。',t:'YES'},
{a:'是的。',t:'YES'},{a:'回复模糊，再试一次。',t:'MAYBE'},{a:'稍后再问。',t:'MAYBE'},
{a:'现在最好不要告诉你。',t:'MAYBE'},{a:'现在还无法预测。',t:'MAYBE'},
{a:'集中精神再问一次。',t:'MAYBE'},{a:'别指望了。',t:'NO'},{a:'我的回答是不。',t:'NO'},
{a:'我的消息来源说不。',t:'NO'},{a:'前景不太好。',t:'NO'},{a:'非常值得怀疑。',t:'NO'},
{a:'也许吧，谁知道呢。',t:'MAYBE'},{a:'命运正在重新排列。',t:'MAYBE'},
{a:'星辰尚未给出答案。',t:'MAYBE'},{a:'答案就在你心中。',t:'MAYBE'},
{a:'勇敢去做吧！',t:'YES'},{a:'需要更多耐心。',t:'MAYBE'},{a:'相信你的直觉。',t:'YES'},
{a:'时机未到。',t:'NO'},{a:'一切都会好起来的。',t:'YES'},{a:'换一个方向思考。',t:'MAYBE'}
    ];
    return false;
  }
}

let hl=null,vs=null,lvt=-1,isDivining=false,fistF=0;
const FIST_N=40;
let cSpd=0.3,tSpd=0.3,cAng=0,palmOn=false;
const hpArr=[];

// ===== Starfield =====
function initStarfield(){
  const c=document.getElementById('starfield'),x=c.getContext('2d');
  let w,h,st=[];
  const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};
  rs();addEventListener('resize',rs);
  for(let i=0;i<220;i++)st.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.4+.3,s:Math.random()*.25+.04,t:Math.random()*Math.PI*2,ts:Math.random()*.02+.004});
  let sh=[];
  (function draw(){
    x.clearRect(0,0,w,h);
    let g=x.createRadialGradient(w*.3,h*.35,0,w*.3,h*.35,w*.5);
    g.addColorStop(0,'rgba(80,20,120,.07)');g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(0,0,w,h);
    g=x.createRadialGradient(w*.7,h*.6,0,w*.7,h*.6,w*.4);
    g.addColorStop(0,'rgba(20,40,120,.05)');g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(0,0,w,h);
    st.forEach(s=>{s.t+=s.ts;const a=.35+Math.sin(s.t)*.45;x.beginPath();x.arc(s.x,s.y,s.r,0,Math.PI*2);x.fillStyle='rgba(255,255,255,'+a+')';x.fill();if(s.r>1){x.beginPath();x.arc(s.x,s.y,s.r*3,0,Math.PI*2);x.fillStyle='rgba(200,200,255,'+(a*.08)+')';x.fill()}s.y+=s.s;if(s.y>h+5){s.y=-5;s.x=Math.random()*w}});
    sh=sh.filter(s=>s.l>0);sh.forEach(s=>{const dx=Math.cos(s.a)*s.ln,dy=Math.sin(s.a)*s.ln;const gr=x.createLinearGradient(s.x,s.y,s.x-dx,s.y-dy);gr.addColorStop(0,'rgba(255,255,255,'+s.l+')');gr.addColorStop(1,'rgba(255,255,255,0)');x.beginPath();x.moveTo(s.x,s.y);x.lineTo(s.x-dx,s.y-dy);x.strokeStyle=gr;x.lineWidth=1.5;x.stroke();s.x+=Math.cos(s.a)*s.sp;s.y+=Math.sin(s.a)*s.sp;s.l-=.008});
    if(Math.random()<.003)sh.push({x:Math.random()*w,y:0,ln:Math.random()*80+40,sp:Math.random()*6+3,a:Math.PI/4+Math.random()*.3,l:1});
    requestAnimationFrame(draw);
  })();
}

// ===== Hand Particles =====
function initHandParticles(){
  const c=document.getElementById('handPcv'),x=c.getContext('2d');
  let w,h;const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};rs();addEventListener('resize',rs);
  (function draw(){
    x.clearRect(0,0,w,h);
    for(let i=hpArr.length-1;i>=0;i--){
      const p=hpArr[i];p.x+=p.vx;p.y+=p.vy;p.life-=p.dc;
      if(p.life<=0){hpArr.splice(i,1);continue}
      x.beginPath();x.arc(p.x,p.y,p.r*p.life,0,Math.PI*2);
      x.fillStyle='rgba('+p.cr+','+p.cg+','+p.cb+','+(p.life*.55)+')';x.fill();
      x.beginPath();x.arc(p.x,p.y,p.r*p.life*2.5,0,Math.PI*2);
      x.fillStyle='rgba('+p.cr+','+p.cg+','+p.cb+','+(p.life*.08)+')';x.fill();
    }
    requestAnimationFrame(draw);
  })();
}
function emitHP(lm){
  const tips=[4,8,12,16,20],w=innerWidth,h=innerHeight;
  for(let idx=0;idx<21;idx++){
    const p=lm[idx],sx=w-p.x*w,sy=p.y*h;
    const cnt=tips.includes(idx)?3:1;
    for(let i=0;i<cnt;i++){
      const isTip=tips.includes(idx);
      hpArr.push({x:sx+(Math.random()-.5)*8,y:sy+(Math.random()-.5)*8,vx:(Math.random()-.5)*.7,vy:(Math.random()-.5)*.7-(isTip?.4:0),r:isTip?Math.random()*2.2+1.3:Math.random()*1.5+.7,life:1,dc:Math.random()*.03+.02,cr:255,cg:200+~~(Math.random()*55),cb:50+~~(Math.random()*100)});
    }
  }
  while(hpArr.length>550)hpArr.shift();
}

// ===== Magic Circle =====
function initMC(){
  const o=document.getElementById('mc'),n=document.getElementById('mci');
  let svgO='<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">';
  svgO+='<circle cx="200" cy="200" r="190" fill="none" stroke="rgba(255,215,0,.28)" stroke-width="1.5"/>';
  svgO+='<circle cx="200" cy="200" r="185" fill="none" stroke="rgba(255,215,0,.1)" stroke-width=".5" stroke-dasharray="6 3"/>';
  svgO+='<circle cx="200" cy="200" r="170" fill="none" stroke="rgba(255,215,0,.16)" stroke-width="1"/>';
  for(let i=0;i<24;i++){const a=i*15*Math.PI/180,x=200+178*Math.cos(a),y=200+178*Math.sin(a);svgO+='<text x="'+x+'" y="'+y+'" fill="rgba(255,215,0,.2)" font-size="8" text-anchor="middle" dominant-baseline="middle" transform="rotate('+(i*15+90)+','+x+','+y+')">✦</text>'}
  let pts12='';for(let i=0;i<12;i++){const a=(i*30-90)*Math.PI/180,r=i%2===0?160:100;pts12+=(200+r*Math.cos(a))+','+(200+r*Math.sin(a))+' '}
  svgO+='<polygon points="'+pts12+'" fill="none" stroke="rgba(255,215,0,.16)" stroke-width="1"/>';
  for(let off of[-90,30]){let pts='';for(let i=0;i<3;i++){const a=(i*120+off)*Math.PI/180;pts+=(200+140*Math.cos(a))+','+(200+140*Math.sin(a))+' '}svgO+='<polygon points="'+pts+'" fill="none" stroke="rgba(255,215,0,.12)" stroke-width="1"/>'}
  svgO+='<circle cx="200" cy="200" r="95" fill="none" stroke="rgba(255,215,0,.16)" stroke-width="1"/>';
  svgO+='<circle cx="200" cy="200" r="88" fill="none" stroke="rgba(255,215,0,.07)" stroke-width=".5" stroke-dasharray="4 4"/>';
  svgO+='<circle cx="200" cy="200" r="25" fill="none" stroke="rgba(255,215,0,.28)" stroke-width="1.5"/>';
  svgO+='<circle cx="200" cy="200" r="8" fill="rgba(255,215,0,.1)" stroke="rgba(255,215,0,.22)" stroke-width="1"/>';
  for(let i=0;i<8;i++){const a=i*45*Math.PI/180;svgO+='<line x1="'+(200+28*Math.cos(a))+'" y1="'+(200+28*Math.sin(a))+'" x2="'+(200+42*Math.cos(a))+'" y2="'+(200+42*Math.sin(a))+'" stroke="rgba(255,215,0,.18)" stroke-width="1"/>'}
  for(let i=0;i<4;i++){const a=(i*90+45)*Math.PI/180;const cx=200+125*Math.cos(a),cy=200+125*Math.sin(a);svgO+='<circle cx="'+cx+'" cy="'+cy+'" r="12" fill="none" stroke="rgba(255,215,0,.16)" stroke-width="1"/><circle cx="'+(cx+4)+'" cy="'+cy+'" r="12" fill="rgba(5,2,8,.85)" stroke="none"/>'}
  svgO+='</svg>';o.innerHTML=svgO;
  let svgI='<svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="180" fill="none" stroke="rgba(255,200,80,.07)" stroke-width="1" stroke-dasharray="10 5"/>';
  let pts6='';for(let i=0;i<6;i++){const a=(i*60-90)*Math.PI/180;pts6+=(200+170*Math.cos(a))+','+(200+170*Math.sin(a))+' '}
  svgI+='<polygon points="'+pts6+'" fill="none" stroke="rgba(255,200,80,.05)" stroke-width="1"/>';
  for(let i=0;i<12;i++){const a=i*30*Math.PI/180;svgI+='<line x1="'+(200+50*Math.cos(a))+'" y1="'+(200+50*Math.sin(a))+'" x2="'+(200+170*Math.cos(a))+'" y2="'+(200+170*Math.sin(a))+'" stroke="rgba(255,200,80,.04)" stroke-width=".5"/>'}
  svgI+='</svg>';n.innerHTML=svgI;
}// Carousel
function initCarousel(){
  const ct=document.getElementById('ci');
  for(let i=0;i<12;i++){const el=document.createElement("div");el.className="cc";el.innerHTML='<div class="card-deco"><svg viewBox="0 0 66 100"><circle cx="33" cy="42" r="16" fill="none" stroke="rgba(255,195,0,.35)" stroke-width=".6"/><circle cx="33" cy="42" r="12" fill="none" stroke="rgba(255,195,0,.2)" stroke-width=".4" stroke-dasharray="2 2"/><circle cx="33" cy="42" r="4" fill="rgba(255,195,0,.1)"/><polygon points="33,26 35,31 40,31 36,34 37.5,39 33,36 28.5,39 30,34 26,31 31,31" fill="none" stroke="rgba(255,195,0,.15)" stroke-width=".4"/><rect x="6" y="6" width="54" height="88" rx="2" fill="none" stroke="rgba(255,195,0,.08)" stroke-width=".3"/></svg></div><div class="ce">✦</div><div class="cl">ANSWERS</div>';ct.appendChild(el)};
  (function upd(){
    cSpd+=(tSpd-cSpd)*.04;cAng+=cSpd;if(cAng>=360)cAng-=360;
    const cs=document.querySelectorAll('.cc'),tot=cs.length,rx=Math.min(innerWidth*.38,300),rz=110;
    cs.forEach((el,i)=>{
      const th=(cAng+i*(360/tot))*Math.PI/180;
      const x=Math.sin(th)*rx,z=Math.cos(th)*rz;
      const sc=.5+.5*((z+rz)/(2*rz)),op=.25+.75*((z+rz)/(2*rz));
      el.style.transform='translate(calc(-50% + '+x+'px),-50%) translateZ('+z+'px) scale('+sc+')';
      el.style.opacity=op;el.style.zIndex=Math.round(z+200);
      el.style.boxShadow=palmOn?'0 0 '+(20*sc)+'px rgba(255,180,30,'+(0.2*op)+'),0 0 '+(8*sc)+'px rgba(180,20,40,'+(0.1*op)+')':'0 0 8px rgba(255,195,0,.05)';
    });
    requestAnimationFrame(upd);
  })();
}

// Gesture detection
function isPalmOpen(l){
  let o=0;const w=l[0];
  if(Math.hypot(l[4].x-w.x,l[4].y-w.y)>Math.hypot(l[2].x-w.x,l[2].y-w.y)*1.15)o++;
  const t=[8,12,16,20],p=[6,10,14,18];
  for(let i=0;i<4;i++){if(Math.hypot(l[t[i]].x-w.x,l[t[i]].y-w.y)>Math.hypot(l[p[i]].x-w.x,l[p[i]].y-w.y)*1.05)o++}
  return o>=4&&Math.hypot(l[8].x-l[20].x,l[8].y-l[20].y)>.12;
}
function isFist(l){
  let c=0;const w=l[0];
  const t=[8,12,16,20],p=[6,10,14,18];
  for(let i=0;i<4;i++){if(Math.hypot(l[t[i]].x-w.x,l[t[i]].y-w.y)<Math.hypot(l[p[i]].x-w.x,l[p[i]].y-w.y)*1.05)c++}
  if(Math.hypot(l[4].x-w.x,l[4].y-w.y)<Math.hypot(l[2].x-w.x,l[2].y-w.y)*1.3)c++;
  return c>=4;
}
// HandLandmarker init
async function initHL(){
  document.getElementById("dot").textContent="加载识别模型...";
  for(const dg of["GPU","CPU"]){
    try{
      const v=await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm");
      hl=await HandLandmarker.createFromOptions(v,{baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",delegate:dg},runningMode:"VIDEO",numHands:1,minHandDetectionConfidence:.5,minHandPresenceConfidence:.5,minTrackingConfidence:.5});
      document.getElementById("dot").textContent="感知就绪";document.getElementById("dot").classList.add("ok");
      return true;
    }catch(e){console.warn(dg,"failed",e)}
  }
  document.getElementById("dot").textContent="模型加载失败";return false;
}

// Load MediaPipe modules dynamically
async function loadMediaPipe(){
  try{
    const vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs');
    window.FilesetResolver=vision.FilesetResolver;
    window.HandLandmarker=vision.HandLandmarker;
    return true;
  }catch(e){
    console.error('Failed to load MediaPipe:',e);
    return false;
  }
}

function updateFistProgress(p){
  document.getElementById("fc").style.strokeDashoffset=565*(1-p);
}

function genSeed(lm){
  let h=0;lm.forEach(p=>{h=((h<<5)-h+Math.round(p.x*10000))|0;h=((h<<5)-h+Math.round(p.y*10000))|0;if(p.z!==undefined)h=((h<<5)-h+Math.round(p.z*10000))|0});return Math.abs(h)||1;
}
function sRng(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647}}

// True random card pick - equal probability for every card
function pickRandomCard(){
  if(!CARDS||CARDS.length===0) return {a:'命运沉默了。',t:'MAYBE'};
  // Use crypto API for high-quality randomness, fallback to Math.random
  let idx;
  if(window.crypto&&window.crypto.getRandomValues){
    const arr=new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    idx=arr[0]%CARDS.length;
  }else{
    idx=Math.floor(Math.random()*CARDS.length);
  }
  return CARDS[idx];
}

// Particle burst - optimized with fixed canvas size
const burstCanvas = document.getElementById("particleBurst");
const burstCtx = burstCanvas ? burstCanvas.getContext("2d") : null;
let burstParticles = [];
let isBurstAnimating = false;

function initBurstCanvas(){
  if(!burstCanvas) return;
  burstCanvas.width = window.innerWidth;
  burstCanvas.height = window.innerHeight;
}
// Initialize once and only update on resize
initBurstCanvas();
window.addEventListener('resize', initBurstCanvas);

function triggerBurst(){
  if(!burstCtx || isBurstAnimating) return;
  isBurstAnimating = true;
  // Don't reset canvas width/height - it causes performance hit
  burstParticles = [];
  const cx = burstCanvas.width / 2, cy = burstCanvas.height / 2;
  // Reduce particle count from 80 to 50 for better performance
  for(let i = 0; i < 50; i++){
    const a = Math.random() * Math.PI * 2, sp = Math.random() * 5 + 2;
    burstParticles.push({
      x: cx, y: cy,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      r: Math.random() * 2 + 1, life: 1,
      color: "hsl(" + (38 + Math.random() * 15) + ",90%," + (55 + Math.random() * 25) + "%)"
    });
  }
  
  function anim(){
    burstCtx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
    let aliveCount = 0;
    for(let i = burstParticles.length - 1; i >= 0; i--){
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.03;
      p.vx *= 0.99;
      p.life -= 0.02;
      if(p.life <= 0){
        burstParticles.splice(i, 1);
        continue;
      }
      aliveCount++;
      burstCtx.beginPath();
      burstCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      burstCtx.fillStyle = p.color;
      burstCtx.globalAlpha = p.life;
      burstCtx.fill();
    }
    burstCtx.globalAlpha = 1;
    if(aliveCount > 0){
      requestAnimationFrame(anim);
    } else {
      isBurstAnimating = false;
    }
  }
  anim();
}
// Divination: fly card out, flip to show answer
function triggerDiv(lm){
  isDivining=true;
  const fl=document.getElementById('flash');fl.classList.add('on');setTimeout(()=>fl.classList.remove('on'),600);
  tSpd=15;
  document.getElementById('fring').classList.remove('show');
  document.getElementById('hint').innerHTML='<span class="sub">✦ 答案正在浮现... ✦</span>';
  setTimeout(()=>{
    tSpd=0.1;
    const card=pickRandomCard();
    const tc={YES:'#4ade80',NO:'#f87171',MAYBE:'#fbbf24'}[card.t];
    const tl={YES:'✦ 是 ✦',NO:'✦ 否 ✦',MAYBE:'✦ 未知 ✦'}[card.t];
    const fly=document.createElement('div');fly.id='flyCard';
    fly.innerHTML='<div class="fly-inner">'
      +'<div class="fly-back"><div class="fly-back-deco">✦</div><div class="fly-back-label">BOOK OF<br>ANSWERS</div></div>'
      +'<div class="fly-front"><div class="fly-type" style="color:'+tc+'">'+tl+'</div><div class="fly-answer">'+card.a+'</div><div class="fly-label">— Book of Answers —</div></div>'
      +'</div>';
    document.body.appendChild(fly);
    requestAnimationFrame(()=>{requestAnimationFrame(()=>{fly.classList.add('to-center')})});
    setTimeout(()=>{fly.classList.add('flipped');triggerBurst();
      const fl2=document.getElementById('flash');fl2.classList.add('on');setTimeout(()=>fl2.classList.remove('on'),600);
    },1200);
    setTimeout(()=>{
      const btn=document.createElement('button');btn.className='br fly-retry';btn.id='btnRetry';btn.textContent='✦ 再问一次 ✦';
      btn.onclick=()=>{fly.remove();btn.remove();resetGame()};
      document.body.appendChild(btn);
    },2400);
  },1500);
}

function resetGame(){
  isDivining=false;fistF=0;palmOn=false;tSpd=.3;lvt=-1;
  const old=document.getElementById('flyCard');if(old)old.remove();
  const ob=document.getElementById('btnRetry');if(ob)ob.remove();
  document.querySelectorAll('.fly-retry').forEach(e=>e.remove());
  document.getElementById('hint').innerHTML='展开你的手掌 · 揭示答案之书<span class="sub">伸出手掌，感应答案之力</span>';
}

// Main detection loop + init
async function startAll(){
  const video=document.getElementById("videoEl");
  try{vs=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:"user"}});video.srcObject=vs;await video.play()}catch(e){document.getElementById("dot").textContent="无法访问摄像头";return}
  if(!hl&&!await initHL())return;
  lvt=-1;
  const dot=document.getElementById("dot"),hint=document.getElementById("hint");
  (function det(){
    if(isDivining){requestAnimationFrame(det);return}
    const now=performance.now();
    if(video.readyState>=2&&video.currentTime!==lvt){
      lvt=video.currentTime;
      let r;try{r=hl.detectForVideo(video,now)}catch(e){requestAnimationFrame(det);return}
      if(r.landmarks&&r.landmarks.length>0){
        const lm=r.landmarks[0];
        dot.className="dot hd";
        emitHP(lm);
        if(isPalmOpen(lm)){
          palmOn=true;fistF=Math.max(0,fistF-3);tSpd=2.5;
          hint.innerHTML='展开你的手掌 · 揭示答案之书<span class="sub">✨ 感应到你的掌纹...握拳以揭示答案</span>';
          document.getElementById('fring').classList.remove('show');
        }else if(isFist(lm)){
          palmOn=false;fistF++;tSpd=4+fistF*.1;
          updateFistProgress(Math.min(fistF/FIST_N,1));
          document.getElementById('fring').classList.add('show');
          hint.innerHTML='展开你的手掌 · 揭示答案之书<span class="sub">🔮 答案正在凝聚...</span>';
          if(fistF>=FIST_N){triggerDiv(lm)}
        }else{
          palmOn=false;fistF=Math.max(0,fistF-2);tSpd=1.2;
          document.getElementById('fring').classList.remove('show');
          hint.innerHTML='展开你的手掌 · 揭示答案之书<span class="sub">感应到你的手...请张开手掌</span>';
        }
      }else{
        palmOn=false;fistF=Math.max(0,fistF-2);
        dot.className='dot ok';tSpd=.3;
        document.getElementById('fring').classList.remove('show');
        hint.innerHTML='展开你的手掌 · 揭示答案之书<span class="sub">伸出手掌，感应答案之力</span>';
      }
      updateFistProgress(Math.min(fistF/FIST_N,1));
    }
    requestAnimationFrame(det);
  })();
}

// Boot
window.addEventListener("load",async ()=>{
  try{
    // Load MediaPipe modules first
    const mediaPipeLoaded=await loadMediaPipe();
    if(!mediaPipeLoaded){
      document.getElementById("dot").textContent="MediaPipe加载失败";
      console.error('MediaPipe failed to load');
      return;
    }

    // Load answers
    await loadAnswers();

    // Hide loading overlay ASAP
    const lov=document.getElementById("lov");
    if(lov){setTimeout(()=>{lov.classList.add("fade");setTimeout(()=>{lov.style.display="none"},800)},500)}
    initStarfield();initHandParticles();initMC();initCarousel();
    // Start camera + model async in background
    startAll().catch(e=>console.warn('startAll error:',e));
  }catch(e){
    console.error('Boot error:',e);
    document.getElementById("dot").textContent="初始化失败";
  }
});
