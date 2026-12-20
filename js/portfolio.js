/* Original research portfolio enhancements. All processing runs locally. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = $('gaitCanvas');
  if (canvas) {
    const ctx=canvas.getContext('2d'), slider=$('gaitSlider'), play=$('gaitPlay'), speed=$('gaitSpeed'), reset=$('gaitReset'), phaseLabel=$('gaitPhase');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)'), tau=2*Math.PI;
    const phases=[["Initial contact","0%","Stance","The heel reaches the ground to begin a new stride.",0],["Loading response","0–10%","Stance","Weight transfers onto the leading leg as the knee flexes for shock absorption.",5],["Midstance","10–30%","Stance","The body progresses over the supporting foot.",20],["Terminal stance","30–50%","Stance","The heel rises as the body moves ahead of the supporting foot.",40],["Pre-swing","50–60%","Stance","Weight shifts to the opposite leg and the trailing foot prepares for toe-off.",55],["Initial swing","60–73%","Swing","The foot lifts and the knee flexes to advance the limb.",67],["Mid-swing","73–87%","Swing","The limb passes forward while the foot clears the ground.",80],["Terminal swing","87–100%","Swing","The knee extends in preparation for the next heel contact.",94]];
    const buttons=[...document.querySelectorAll('[data-phase-index]')], cursors=[...document.querySelectorAll('.gait-contact-cursor')];
    let phase=0,running=false,raf=0,last=0,active=-1;
    const W=740,H=440,floor=390,leftColor='#81e0d1',rightColor='#e7c88e';
    const mod=x=>((x%1)+1)%1;
    const interpolate=(keys,t)=>{for(let i=1;i<keys.length;i++){if(t<=keys[i][0]){const a=keys[i-1],b=keys[i],u=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*u;}}return keys.at(-1)[1];};
    const point=(p,a,len)=>[p[0]+Math.sin(a)*len,p[1]+Math.cos(a)*len];
    const contact=t=>t<.6;
    function stroke(c,a,b,color,width=5){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}
    function joint(c,p,color,r=6){c.fillStyle=color;c.beginPath();c.arc(...p,r,0,tau);c.fill();c.strokeStyle='#14243d';c.lineWidth=2;c.stroke();}
    function footPose(hip,t){
      t=mod(t);
      const x=interpolate([[0,65],[.10,39],[.30,0],[.50,-56],[.60,-67],[.73,-15],[.87,44],[1,65]],t);
      const angle=interpolate([[0,-.36],[.08,0],[.30,0],[.40,.18],[.50,.50],[.60,.85],[.73,.20],[.87,-.10],[1,-.36]],t);
      const clearance=interpolate([[0,0],[.60,0],[.67,34],[.78,49],[.87,23],[1,0]],t);
      const rotate=(x,y)=>[x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)];
      const heel=rotate(-12,8),toe=rotate(30,8);
      const ankle=[hip[0]+x,floor-Math.max(heel[1],toe[1])-clearance];
      const heelPos=[ankle[0]+heel[0],ankle[1]+heel[1]],toePos=[ankle[0]+toe[0],ankle[1]+toe[1]];
      // Equal-length thigh and shank; forward-facing inverse-kinematic knee.
      const dx=ankle[0]-hip[0],dy=ankle[1]-hip[1],d=Math.hypot(dx,dy),length=100;
      const bend=Math.sqrt(Math.max(0,length*length-d*d/4));
      const knee=[(hip[0]+ankle[0])/2+dy/d*bend,(hip[1]+ankle[1])/2-dx/d*bend];
      return {knee,ankle,heel:heelPos,toe:toePos,grounded:contact(t)};
    }
    function drawSkeleton(c,t,mini=false){
      const hip=[365,188+3*Math.cos(4*Math.PI*t)],shoulder=[hip[0]+7,hip[1]-96],head=[shoulder[0]+4,shoulder[1]-32];
      const sides=[{t:mod(t+.5),color:rightColor},{t:mod(t),color:leftColor}];
      for(const s of sides){
        s.pose=footPose(hip,s.t);
        const arm=-.34*Math.cos(tau*s.t),elbow=point(shoulder,arm,58),wrist=point(elbow,arm+.42,53);
        s.elbow=elbow;s.wrist=wrist;
        if(s.pose.grounded){const q=s.pose.heel[1]>s.pose.toe[1]?s.pose.heel:s.pose.toe;const flat=Math.abs(s.pose.heel[1]-s.pose.toe[1])<3;stroke(c,[flat?s.pose.heel[0]:q[0]-9,floor+3],[flat?s.pose.toe[0]:q[0]+9,floor+3],s.color,4);}
      }
      function limb(s){const p=s.pose,color=s.color;stroke(c,hip,p.knee,color,7);stroke(c,p.knee,p.ankle,color,7);stroke(c,p.heel,p.toe,color,6);stroke(c,p.ankle,p.heel,color,5);stroke(c,shoulder,s.elbow,color,6);stroke(c,s.elbow,s.wrist,color,6);[p.knee,p.ankle,s.elbow,s.wrist].forEach(q=>joint(c,q,color));}
      limb(sides[0]);stroke(c,hip,shoulder,'#c4d3e4',9);stroke(c,shoulder,[head[0],head[1]+15],'#c4d3e4',6);c.fillStyle='#dce8f4';c.beginPath();c.arc(...head,19,0,tau);c.fill();
      limb(sides[1]);joint(c,hip,'#dce8f4',8);joint(c,shoulder,'#dce8f4',7);
      if(!mini){
        c.font='14px system-ui';c.fillStyle='#d5e1ef';
        [[hip,'Hip',95,-12],[sides[1].pose.knee,'Knee',112,0],[sides[1].pose.ankle,'Ankle',110,0]].forEach(([q,label,dx,dy])=>{stroke(c,q,[q[0]+dx-10,q[1]+dy],'#849bb5',1);c.fillText(label,q[0]+dx,q[1]+dy+4);});
      }
    }
    function phaseIndex(percent){if(percent<.5||percent>=100)return 0;return percent<10?1:percent<30?2:percent<50?3:percent<60?4:percent<73?5:percent<87?6:7;}
    function draw(){
      ctx.clearRect(0,0,W,H);ctx.strokeStyle='#ffffff10';ctx.lineWidth=1;
      for(let x=48;x<W;x+=46){ctx.beginPath();ctx.moveTo(x,12);ctx.lineTo(x,H-28);ctx.stroke();}
      for(let y=30;y<H-25;y+=46){ctx.beginPath();ctx.moveTo(25,y);ctx.lineTo(W-25,y);ctx.stroke();}
      stroke(ctx,[70,floor],[670,floor],'#90a4b955',2);
      ctx.fillStyle='#b4c5d7';ctx.font='13px system-ui';ctx.fillText('Sagittal view · walking direction →',32,28);
      drawSkeleton(ctx,mod(phase));
      ctx.fillStyle='#b4c5d7';ctx.font='12px system-ui';ctx.fillText('Highlighted ground segments show illustrative foot contact',32,H-15);
      const percent=Math.round(phase*100);phaseLabel.textContent=percent+'%';slider.value=percent;
      const index=phaseIndex(phase*100),left=contact(mod(phase)),right=contact(mod(phase+.5));
      if(index!==active){active=index;const p=phases[index];$('gaitPhaseGroup').textContent=p[2]+' · '+p[1];$('gaitPhaseName').textContent=p[0];$('gaitPhaseDescription').textContent=p[3];buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));}
      $('gaitSupport').textContent=left&&right?'Double support':left?'Left support':'Right support';
      cursors.forEach(c=>c.style.left=(phase*100)+'%');
    }
    function frame(now){if(!running)return;if(last)phase=(phase+Math.min(now-last,100)/1800*Number(speed.value))%1;last=now;draw();raf=requestAnimationFrame(frame);}
    function stop(){running=false;cancelAnimationFrame(raf);play.textContent='Play';play.setAttribute('aria-pressed','false');last=0;}
    play.addEventListener('click',()=>{if(running)stop();else{if(phase===1)phase=0;running=true;play.textContent='Pause';play.setAttribute('aria-pressed','true');raf=requestAnimationFrame(frame);}});
    slider.addEventListener('input',()=>{stop();phase=Number(slider.value)/100;draw();});
    reset.addEventListener('click',()=>{stop();phase=0;draw();});
    buttons.forEach((b,i)=>{const mini=b.querySelector('canvas'),c=mini.getContext('2d');c.save();c.translate(75,5);c.scale(.27,.27);c.translate(-365,0);stroke(c,[200,floor],[530,floor],'#90a4b955',2);drawSkeleton(c,phases[i][4]/100,true);c.restore();b.addEventListener('click',()=>{stop();phase=phases[i][4]/100;draw();});});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    reduced.addEventListener('change',e=>{if(e.matches)stop();});
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();},{threshold:0}).observe(canvas);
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
