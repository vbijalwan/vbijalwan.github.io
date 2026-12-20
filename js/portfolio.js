/* Original research portfolio enhancements. All processing runs locally. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('gaitCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d'), slider = $('gaitSlider'), play = $('gaitPlay'), speed = $('gaitSpeed'), phaseLabel = $('gaitPhase');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let phase=0, running=false, raf=0, last=0;
    const W=740,H=440, tau=2*Math.PI;
    function line(a,b,color,width=5) {ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
    function joint(p,color,r=6){ctx.fillStyle=color;ctx.beginPath();ctx.arc(...p,r,0,tau);ctx.fill();ctx.strokeStyle='#14243d';ctx.lineWidth=2;ctx.stroke()}
    function point(p,angle,len){return[p[0]+Math.sin(angle)*len,p[1]+Math.cos(angle)*len]}
    function draw(){
      ctx.clearRect(0,0,W,H);
      ctx.strokeStyle='#ffffff10';ctx.lineWidth=1;
      for(let x=48;x<W;x+=46){ctx.beginPath();ctx.moveTo(x,12);ctx.lineTo(x,H-28);ctx.stroke()}
      for(let y=30;y<H-25;y+=46){ctx.beginPath();ctx.moveTo(25,y);ctx.lineTo(W-25,y);ctx.stroke()}
      const t=phase*tau, hip=[365,202+5*Math.sin(2*t)], shoulder=[hip[0]+7,hip[1]-96], head=[shoulder[0]+4,shoulder[1]-32];
      const floor=397;line([70,floor],[670,floor],'#90a4b955',2);
      ctx.fillStyle='#9eb4c9';ctx.font='12px system-ui';ctx.fillText('Schematic sagittal view',32,28);
      function side(offset,c){
        const a=t+offset, thigh=.42*Math.sin(a), kneeBend=.15+.75*Math.max(0,Math.sin(a-.2)), knee=point(hip,thigh,90), ankle=point(knee,thigh-kneeBend,95), toe=[ankle[0]+27,Math.min(floor,ankle[1]+10)];
        const elbow=point(shoulder,-.36*Math.sin(a),59), wrist=point(elbow,-.36*Math.sin(a)+.35,54);
        line(hip,knee,c,7);line(knee,ankle,c,7);line(ankle,toe,c,6);line(shoulder,elbow,c,6);line(elbow,wrist,c,6);
        [knee,ankle,elbow,wrist].forEach(p=>joint(p,c));
        return {knee,ankle};
      }
      const r=side(Math.PI,'#e7c88e');
      line(hip,shoulder,'#c4d3e4',9);line(shoulder,[head[0],head[1]+15],'#c4d3e4',6);
      ctx.fillStyle='#dce8f4';ctx.beginPath();ctx.arc(head[0],head[1],19,0,tau);ctx.fill();
      const l=side(0,'#81e0d1');joint(hip,'#dce8f4',8);joint(shoulder,'#dce8f4',7);
      ctx.font='13px system-ui';ctx.fillStyle='#d5e1ef';
      [[hip,'Hip',85,-13],[l.knee,'Knee',97,5],[l.ankle,'Ankle',98,-8]].forEach(([p,label,dx,dy])=>{line(p,[p[0]+dx-9,p[1]+dy],'#849bb5',1);ctx.fillText(label,p[0]+dx,p[1]+dy+4)});
      ctx.fillStyle='#b4c5d7';ctx.font='11px system-ui';ctx.fillText('Synthetic motion | no participant measurements',34,H-12);
      phaseLabel.textContent=Math.round(phase*100)+'%';
      slider.value=Math.round(phase*100);
    }
    function frame(now){if(!running)return;if(last)phase=(phase+(now-last)/1600*Number(speed.value))%1;last=now;draw();raf=requestAnimationFrame(frame)}
    function stop(){running=false;cancelAnimationFrame(raf);play.textContent='Play';play.setAttribute('aria-pressed','false');last=0}
    play.addEventListener('click',()=>{if(running)stop();else{running=true;play.textContent='Pause';play.setAttribute('aria-pressed','true');raf=requestAnimationFrame(frame)}});
    slider.addEventListener('input',()=>{stop();phase=Number(slider.value)/100;draw()});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
    reduced.addEventListener('change',e=>{if(e.matches)stop()});
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop()},{threshold:0}).observe(canvas);
    draw();
  }

  const places={
    india:['2025–PRESENT · INDIA','Amity University Punjab','Associate Professor of Computer Science in Mohali, India, building collaborations in human activity recognition, computer vision and Physical AI.','pages/biography.html#employment-history','Academic biography ↗'],
    korea:['2022–2023 · SOUTH KOREA','Hanbat National University','Postdoctoral research in Daejeon with the Intelligent Control and Robotics Systems Lab, focusing on soft robotics and intelligent control.','pages/research.html#robotics','Soft robotics research ↗'],
    germany:['2024 · GERMANY','FAU Erlangen–Nürnberg','DAAD AI-NET fellowship and visiting research in the Safety and Security in AI cohort.','pages/awards.html#daad-record','Fellowship and recognition ↗'],
    malaysia:['2025 · MALAYSIA','Universiti Teknologi MARA','Collaborative global teaching through the CGCT programme, connecting intelligent control and international academic exchange.','pages/biography.html#employment-history','Academic biography ↗'],
    vietnam:['2026 · VIETNAM','Phenikaa University & ICTU','Visiting Professor at Phenikaa University, Hanoi, since July 2026. Invited talk and panel at ICTU in Thai Nguyen at the Physical AI Convention, connecting soft robotics, human movement and trustworthy AI.','pages/vietnam-physical-ai-2026.html','Visit recap and photographs ↗']
  };
  const pins=[...document.querySelectorAll('.atlas-pin')], atlas=$('atlasCanvas');
  if(pins.length && atlas){
    const ctx=atlas.getContext('2d'); const pos=pin=>[parseFloat(pin.style.getPropertyValue('--x'))*8,parseFloat(pin.style.getPropertyValue('--y'))*3.65];
    function select(key){
      const info=places[key]; if(!info)return;
      const chosen=pins.find(p=>p.dataset.place===key);pins.forEach(p=>p.setAttribute('aria-pressed',String(p===chosen)));
      ['atlasPeriod','atlasName','atlasDescription'].forEach((id,i)=>$(id).textContent=info[i]);$('atlasLink').href=info[3];$('atlasLink').textContent=info[4];
      ctx.clearRect(0,0,800,365);const hub=pos(pins.find(p=>p.dataset.place==='india'));
      pins.filter(p=>p.dataset.place!=='india').forEach(p=>{const pt=pos(p);ctx.beginPath();ctx.moveTo(...hub);ctx.quadraticCurveTo((hub[0]+pt[0])/2,Math.min(hub[1],pt[1])-35,...pt);ctx.setLineDash([6,7]);ctx.strokeStyle=p===chosen?'#80d6ce':'#b7c5d15a';ctx.lineWidth=p===chosen?2.5:1.4;ctx.stroke()});
      ctx.setLineDash([]);
    }
    pins.forEach(p=>p.addEventListener('click',()=>select(p.dataset.place)));select('india');
  }

  const query=$('publicationSearch');
  if(query){
    const lists=[...document.querySelectorAll('.publication-page main ol, main.publication-page ol')].filter(l=>l.previousElementSibling?.tagName==='H2');
    const yearSelect=$('pubYear'), typeSelect=$('pubType'), topicSelect=$('pubTopic');
    const records=lists.flatMap(list=>{
      const category=list.previousElementSibling.textContent.trim();
      return [...list.children].filter(el=>el.tagName==='LI').map(el=>{
        const text=el.textContent.replace(/\s+/g,' ').trim();
        const clone=el.cloneNode(true);clone.querySelectorAll('.doi-link,.badge,.publication-meta').forEach(n=>n.remove());
        const citation=clone.textContent.replace(/\s+/g,' ').trim();
        const years=[...citation.matchAll(/\b(?:19|20)\d{2}\b/g)].map(m=>m[0]);
        const year=years.at(-1)||'';
        const doi=el.querySelector('a[href*="doi.org/"]')?.href;
        const topics={gait:/\bgait\b|human activity|wearable|biomechan|locomotion|sensor fusion|eeg|physiolog/i,robotics:/\brobot|shape memory|\bsma\b|actuat|rehab|prosthe|assistive/i,ai:/\blearning\b|neural|\bai\b|llm|vision|classification|transformer|decision|recognition/i};
        const topic=Object.entries(topics).filter(([,pattern])=>pattern.test(citation)).map(([key])=>key);
        const button=document.createElement('button');button.type='button';button.className='copy-citation';button.textContent='Copy citation';
        const status=document.createElement('span');status.className='copy-status';status.setAttribute('role','status');
        button.addEventListener('click',async()=>{const value=citation+(doi?' '+doi:'');try{await navigator.clipboard.writeText(value);status.textContent='Copied';}catch{status.textContent='Clipboard unavailable';} });
        el.append(button,status);
        return {el,list,category,text:text.toLowerCase(),year,topic};
      });
    });
    const yr=[...new Set(records.map(r=>r.year).filter(Boolean))].sort((a,b)=>b-a);
    const cats=[...new Set(records.map(r=>r.category))];
    const add=(select,value)=>{const o=document.createElement('option');o.value=value;o.textContent=value;select.append(o)};
    yr.forEach(y=>add(yearSelect,y));cats.forEach(t=>add(typeSelect,t));
    const counts=[['Records listed',records.length],['Journal articles',records.filter(r=>r.category==='Journal Articles').length],['Accepted workshop papers',records.filter(r=>r.category.startsWith('Accepted workshop')).length]];
    counts.forEach(([label,n])=>{const box=document.createElement('div');box.className='pub-stat';const number=document.createElement('strong');number.textContent=n;box.append(number,document.createTextNode(label));$('pubStats').append(box)});
    const yearCounts=yr.map(y=>[y,records.filter(r=>r.year===y).length]), max=Math.max(1,...yearCounts.map(([,n])=>n));
    yearCounts.slice().reverse().forEach(([y,n])=>{const bar=document.createElement('button');bar.type='button';bar.className='pub-year-bar';bar.dataset.year=y;bar.setAttribute('aria-label',y+': '+n+' records; filter by year');bar.setAttribute('aria-pressed','false');const val=document.createElement('span');val.textContent=n;const shape=document.createElement('i');shape.style.setProperty('--bar',(10+68*n/max)+'px');const label=document.createElement('span');label.textContent=y;bar.append(val,shape,label);bar.addEventListener('click',()=>{yearSelect.value=yearSelect.value===y?'':y;update()});$('pubYears').append(bar)});
    function update(){
      const words=query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let n=0;
      records.forEach(r=>{r.el.hidden=!(words.every(w=>r.text.includes(w))&&(!yearSelect.value||r.year===yearSelect.value)&&(!typeSelect.value||r.category===typeSelect.value)&&(!topicSelect.value||r.topic.includes(topicSelect.value)));if(!r.el.hidden)n++});
      lists.forEach(list=>{list.hidden=[...list.children].every(el=>el.hidden);list.previousElementSibling.hidden=list.hidden});
      $('searchStatus').textContent=n? n+' of '+records.length+' records shown':'No matching records. Try changing the filters.';
      document.querySelectorAll('.pub-year-bar').forEach(bar=>bar.setAttribute('aria-pressed',String(bar.dataset.year===yearSelect.value)));
    }
    query.addEventListener('input',update);[yearSelect,typeSelect,topicSelect].forEach(el=>el.addEventListener('change',update));
    $('pubReset').addEventListener('click',()=>{query.value=yearSelect.value=typeSelect.value=topicSelect.value='';update();query.focus()});update();
  }
})();
