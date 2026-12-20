/* Original interactive research illustrations. Synthetic data only. */
(() => {
  'use strict';
  const W=600,H=300,T=Math.PI*2, ink='#dce8f4', muted='#a2b6ca', teal='#81e0d1', gold='#e7c88e', purple='#bda4ed', red='#ffad9a', lineColor='#34465a';
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  function line(c,a,b,color=muted,width=2){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
  function path(c,pts,color,width=2){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
  function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=color;c.fill();}
  function text(c,s,x,y,color=ink,size=13,weight=400,align='left'){c.font=weight+' '+size+'px system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);}
  function box(c,x,y,w,h,fill='#172a40',stroke=lineColor,r=8){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=1.3;c.stroke();}
  function bg(c){c.clearRect(0,0,W,H);c.fillStyle='#101d30';c.fillRect(0,0,W,H);}
  function arrow(c,x,y,x2,y2,col=lineColor){line(c,[x,y],[x2,y2],col,2);const a=Math.atan2(y2-y,x2-x);line(c,[x2,y2],[x2-7*Math.cos(a-.5),y2-7*Math.sin(a-.5)],col,2);line(c,[x2,y2],[x2-7*Math.cos(a+.5),y2-7*Math.sin(a+.5)],col,2);}
  function imu(c,t,mode){
    bg(c);text(c,'BODY-WORN IMU',26,20,muted,11,700);text(c,'SYNTHETIC ACCELEROMETER CHANNELS',232,20,muted,11,700);
    const isStill=mode==='stand',speed=mode==='run'?1.8:1,amp=isStill?0:mode==='run'?1.2:.8,a=t*T*speed;
    const hip=[107,137+(isStill?0:4*Math.sin(a*2))],shoulder=[110,77],head=[112,51];
    const pt=(p,ang,n)=>[p[0]+Math.sin(ang)*n,p[1]+Math.cos(ang)*n];
    line(c,[35,260],[188,260],lineColor,2);
    for(let s=0;s<2;s++){const theta=a+s*Math.PI,angle=amp*.5*Math.cos(theta),knee=pt(hip,angle,57),ankle=pt(knee,angle-(isStill?0:.65*Math.max(0,Math.sin(theta))),57),col=s?teal:gold;
      line(c,hip,knee,col,7);line(c,knee,ankle,col,7);line(c,ankle,[ankle[0]+17,ankle[1]+3],col,5);dot(c,...knee,5,col);
      const elbow=pt(shoulder,-angle,36),wrist=pt(elbow,-angle+.35,33);line(c,shoulder,elbow,col,5);line(c,elbow,wrist,col,5);if(s)dot(c,...wrist,7,'#fff');
    }
    line(c,hip,shoulder,ink,8);dot(c,...head,17,ink);dot(c,...hip,7,ink);
    box(c,hip[0]-10,hip[1]-8,20,16,'#2f726e',teal,3);line(c,[hip[0]+10,hip[1]],[178,hip[1]],teal,1);text(c,'IMU',181,hip[1],teal,11,700);
    const cols=[teal,gold,purple],labels=['X','Y','Z'];for(let k=0;k<3;k++){
      const yy=72+k*78;box(c,233,yy-28,343,56,'#14243a',lineColor,5);line(c,[244,yy],[568,yy],lineColor,1);text(c,labels[k],241,yy-17,cols[k],11,700);
      const points=[];for(let x=0;x<=320;x+=3){let p=x/320*2.7+t*speed, v=isStill?Math.sin(p*13+k)*1.2:amp*(15*Math.sin(T*p+k*1.8)+4*Math.sin(T*p*2+k));points.push([247+x,yy-v]);}
      path(c,points,cols[k],2.2);dot(c,points.at(-1)[0],points.at(-1)[1],3.7,cols[k]);
    }
    return mode==='stand'?'Standing · low motion variation':mode==='run'?'Running · faster signal cycles':'Walking · periodic motion';
  }
  function footPath(c){c.beginPath();c.moveTo(153,257);c.bezierCurveTo(108,259,101,219,117,185);c.bezierCurveTo(132,152,103,123,94,94);c.bezierCurveTo(80,54,96,32,121,26);c.bezierCurveTo(138,11,167,16,177,31);c.bezierCurveTo(192,34,213,47,207,76);c.bezierCurveTo(202,111,163,146,167,179);c.bezierCurveTo(168,205,197,247,153,257);c.closePath();}
  function glow(c,x,y,r,level){if(level<.01)return;const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'rgba(255,240,126,'+clamp(level)+')');g.addColorStop(.35,'rgba(255,132,70,'+clamp(level*.95)+')');g.addColorStop(.75,'rgba(87,208,195,'+clamp(level*.7)+')');g.addColorStop(1,'rgba(87,208,195,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
  function pressure(c,t,mode){
    bg(c);const p=t%1,fore=mode==='forefoot',bell=(center,width)=>Math.exp(-Math.pow((p-center)/width,2));
    const heel=(fore?.35:1)*bell(.15,.18),mid=.74*bell(.42,.20),front=bell(fore?.40:.66,.24),toe=.95*bell(.86,.13);
    c.save();footPath(c);c.fillStyle='#243850';c.fill();c.clip();glow(c,150,222,66,heel);glow(c,141,160,52,mid);glow(c,145,88,70,front);glow(c,132,36,46,toe);c.restore();footPath(c);c.strokeStyle='#8da1b5';c.lineWidth=2;c.stroke();
    [[148,222],[140,158],[142,88],[131,36]].forEach(([x,y])=>{c.strokeStyle='#dce8f466';c.lineWidth=1;c.beginPath();c.arc(x,y,4,0,T);c.stroke();});
    const v=[heel,mid,front,toe],names=['Heel','Midfoot','Forefoot','Toes'];text(c,'SCHEMATIC PRESSURE MAP',262,25,muted,11,700);
    for(let i=0;i<4;i++){const y=63+i*45;text(c,names[i],263,y,ink,13,600);box(c,350,y-8,214,15,'#243850',lineColor,4);if(v[i]>.01){c.fillStyle=i===3?gold:teal;c.fillRect(352,y-6,210*clamp(v[i]),11);}}
    text(c,'Contact progression',263,251,muted,12,600);line(c,[263,274],[563,274],lineColor,5);line(c,[263,274],[263+300*p,274],teal,5);dot(c,263+300*p,274,6,ink);
    return p<.25?(fore?'Early contact · forefoot emphasis':'Heel loading'):p<.56?'Midfoot transfer':p<.8?'Forefoot loading':'Toe-off';
  }
  function robot(c,t,mode){
    bg(c);const close=mode==='open'?0:(1-Math.cos(T*t))*.5,pinch=mode==='pinch';
    text(c,'SCHEMATIC ROBOTIC HAND',24,20,muted,11,700);
    // Palm and wrist. Four serial links per digit are projected into the illustration.
    box(c,205,184,142,96,'#23425a','#7591aa',17);box(c,244,260,64,33,'#1e3548','#7591aa',5);
    if(mode!=='open'){c.strokeStyle='#e7c88e66';c.lineWidth=2;c.beginPath();c.arc(pinch?219:276,pinch?133:144,pinch?16:43,0,T);c.stroke();dot(c,pinch?219:276,pinch?133:144,pinch?13:40,'#e7c88e22');}
    const baseX=[219,254,289,324],lengths=[[36,30,24],[45,35,27],[43,34,25],[34,27,22]];
    for(let i=0;i<4;i++){let x=baseX[i],y=190,flex=pinch?(i===0?close:.12*close):close;
      let a=(i-1.5)*.06;dot(c,x,y,9,ink);for(let k=0;k<3;k++){a+=flex*(k===0?.52:.85);const side=i<2?1:-1,nx=x+side*Math.sin(a)*lengths[i][k],ny=y-Math.cos(a)*lengths[i][k];line(c,[x,y],[nx,ny],i===0?teal:'#a2b6ca',11);line(c,[x,y],[nx,ny],'#42647b',3);dot(c,nx,ny,6,ink);x=nx;y=ny;}
    }
    let tx=209,ty=232;const ang=-.95+close*1.2;let nx=tx+Math.sin(ang)*49,ny=ty-Math.cos(ang)*49;line(c,[tx,ty],[nx,ny],teal,12);dot(c,nx,ny,7,ink);line(c,[nx,ny],[nx+Math.sin(ang+close*1.1)*34,ny-Math.cos(ang+close*1.1)*34],teal,10);dot(c,tx,ty,8,ink);
    text(c,'CONTROL SIGNAL',392,68,muted,11,700);box(c,391,82,176,38,'#172a40',lineColor,6);c.fillStyle=teal;c.fillRect(400,94,157*close,14);text(c,'Flexion',392,137,ink,13,600);text(c,Math.round(close*100)+'% schematic',392,159,teal,12,600);
    line(c,[392,194],[567,194],lineColor,1);text(c,'Open',392,215,muted,12);text(c,'Grasp',567,215,muted,12,400,'right');dot(c,392+175*close,194,6,gold);text(c,'Not an actuator model',392,247,muted,11);
    return close<.15?'Open hand':close>.85?(pinch?'Pinch pose':'Grasp pose'):t<.5?'Flexing':'Releasing';
  }
  function trust(c,t,mode){
    bg(c);const flagged=mode==='untrusted',p=t%1,stage=Math.min(2,Math.floor(p*3)),q=p*3-stage;
    text(c,'ILLUSTRATIVE PLAN–CHECK–ACT FLOW',24,23,muted,11,700);
    const nodes=[{x:25,title:'Request',sub:flagged?'Untrusted instruction':'Trusted request'},{x:220,title:'Provenance',sub:'Check origin & policy'},{x:415,title:flagged?'Hold':'Execute',sub:flagged?'Review required':'Authorized action'}];
    arrow(c,185,132,218,132,stage>=1?teal:lineColor);arrow(c,380,132,413,132,stage===2?(flagged?red:teal):lineColor);
    nodes.forEach((n,i)=>{const active=stage===i;box(c,n.x,82,160,100,active?'#243d50':'#172a40',active?(i===2&&flagged?red:teal):lineColor,10);dot(c,n.x+20,101,5,active?(i===2&&flagged?red:teal):muted);text(c,n.title,n.x+80,128,ink,20,700,'center');text(c,n.sub,n.x+80,154,muted,11,400,'center');});
    line(c,[25,213],[575,213],lineColor,3);dot(c,25+550*p,213,6,stage===2&&flagged?red:teal);
    const caption=stage===0?'Receive request':stage===1?'Evaluate provenance and authorization':flagged?'Hold for review — do not execute':'Permit authorized action';
    text(c,caption,300,246,stage===2&&flagged?red:teal,15,700,'center');text(c,'Conceptual policy flow — not a security evaluation',300,272,muted,11,400,'center');
    return caption;
  }
  const render={imu,pressure,robot,trust};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  for(const card of document.querySelectorAll('[data-research-demo]')){
    const canvas=card.querySelector('canvas'),c=canvas.getContext('2d'),button=card.querySelector('[data-demo-toggle]'),reset=card.querySelector('[data-demo-reset]'),mode=card.querySelector('[data-demo-mode]'),status=card.querySelector('[data-demo-status]'),draw=render[card.dataset.researchDemo];if(!c||!draw)continue;
    let t=0,requested=!reduced.matches,visible=false,raf=0,last=0;
    const update=()=>{const v=draw(c,t,mode.value);if(status.textContent!==v)status.textContent=v;};
    const pauseFrame=()=>{cancelAnimationFrame(raf);raf=0;last=0;};
    const tick=now=>{if(!requested||!visible||document.hidden){pauseFrame();return;}if(last)t=(t+Math.min(now-last,70)/4200)%1;last=now;update();raf=requestAnimationFrame(tick);};
    const sync=()=>{button.textContent=requested?'Pause':'Play';button.setAttribute('aria-pressed',String(requested));if(requested&&visible&&!document.hidden){if(!raf)raf=requestAnimationFrame(tick);}else pauseFrame();};
    button.addEventListener('click',()=>{requested=!requested;sync();});reset.addEventListener('click',()=>{requested=false;t=0;update();sync();});
    mode.addEventListener('change',()=>{t=0;update();sync();});
    document.addEventListener('visibilitychange',sync);
    reduced.addEventListener('change',e=>{if(e.matches){requested=false;sync();}});
    if('IntersectionObserver' in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:.15}).observe(card);}else visible=true;
    update();sync();
  }
})();
