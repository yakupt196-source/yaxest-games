/* Yaxest Diyarı · Kartopu Savaşı (window.YSB)
   Kış Şenliği sürerken oyuncular birbirine kartopu atar. Kartopu zarar vermez; vuran da vurulan da sayaç kazanır.
   Atış: sağdaki ❄ düğmesi ya da G tuşu. En yakın oyuncu (420 px içinde) otomatik hedeflenir, yoksa bakılan yön.
   Her istemci kendi karakterine gelen topu kendi ölçer ve 'sh' ile atıcıya bildirir (sunucu sadece iletir).
   Her 20 isabet = 1 Şenlik Yıldızı (günde en fazla 5). Durum: P.sb. Sunucu desteği yoksa atış yine çalışır, yalnız diğerleri görmez. */
(function(){
'use strict';
var balls=[],bits=[],cd=0,btn=null,hud=null,lastT=0,tn=0,smk=[];
function D(){return window.__yd}
function on(){return !!(window.YSN&&YSN.on&&YSN.on())}
function S(){var d=D(),P=d&&d.P;if(!P)return null;var s=P.sb;if(!s||typeof s!=='object')s=P.sb={};s.th=Math.max(0,s.th|0);s.hit=Math.max(0,s.hit|0);s.got=Math.max(0,s.got|0);
  var dk=new Date((window.YRT?YRT.now():Date.now())).toDateString();if(s.d!==dk){s.d=dk;s.st=0}s.st=s.st|0;return s}
function net(){return window.YNet}
function others(){try{return YNet.on()?YNet.others():{}}catch(e){return {}}}
function active(){var d=D();return !!(d&&d.G&&d.G.mode==='world'&&on()&&!d.G.dead)}
/* ---- atış ---- */
function aim(){var G=D().G,best=null,bd=420,o=others();Object.keys(o).forEach(function(k){var q=o[k],dd=Math.hypot(q.x-G.px,q.y-G.py);if(dd<bd){bd=dd;best=q}});
  if(best){var dx=best.x-G.px,dy=best.y-G.py,h=Math.hypot(dx,dy)||1;return[dx/h,dy/h]}
  var fx=G.fx,fy=G.fy,h2=Math.hypot(fx||0,fy||0);return h2>.1?[fx/h2,fy/h2]:[0,1]}
function throwBall(){if(!active()||cd>0)return;var G=D().G,a=aim(),sp=520;cd=.7;
  var b={x:G.px+a[0]*20,y:G.py-14+a[1]*14,vx:a[0]*sp,vy:a[1]*sp,t:0,life:.95,mine:1,who:'me'};balls.push(b);
  var s=S();if(s){s.th++}
  try{YNet.send({t:'sb',x:Math.round(b.x),y:Math.round(b.y),vx:Math.round(b.vx),vy:Math.round(b.vy)})}catch(e){}
  if(window.YSES&&YSES.play)try{YSES.play('throw')}catch(e){}ui()}
function splat(x,y,n){n=n||9;for(var i=0;i<n;i++){var a=Math.random()*6.283,v=40+Math.random()*120;bits.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,t:0,life:.45+Math.random()*.3,s:2+((Math.random()*3)|0)})}}
/* ---- ağdan gelenler ---- */
function netMsg(m){if(!m)return;
  if(m.t==='sb'){if(!on())return;var b={x:+m.x,y:+m.y,vx:+m.vx,vy:+m.vy,t:0,life:.95,mine:0,who:m.id};if(!isFinite(b.x+b.y+b.vx+b.vy))return;var sp=Math.hypot(b.vx,b.vy);if(sp>700||sp<50)return;balls.push(b);if(balls.length>60)balls.shift()}
  else if(m.t==='sh'){/* attığım top birini vurdu */var s=S();if(!s)return;s.hit++;var d=D();
    try{d.floatTxt(d.G.px,d.G.py-70,'❄ İsabet! '+(m.n||''),'#bfe8ff')}catch(e){}
    if(s.hit%20===0&&s.st<5){s.st++;try{if(window.YSN&&YSN.gain)YSN.gain(1,'kartopu ustalığı')}catch(e){}}
    try{d.saveNow()}catch(e){}ui()}}
/* ---- çizim ve fizik (YSN.draw ile aynı noktada çağrılır) ---- */
function draw(ctx,camX,camY,t,dg,VW,VH){var d=D();if(!d||!d.G||dg)return;var dt=lastT?Math.min(.05,t-lastT):.016;lastT=t;if(dt<=0)dt=.016;
  if(cd>0)cd-=dt;tn+=dt;if(btn)btn.style.display=active()?'flex':'none';
  if(!balls.length&&!bits.length)return;
  var G=d.G,o=others(),me=G.mode==='world';
  for(var i=balls.length-1;i>=0;i--){var b=balls[i];b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;var dead=b.t>b.life;
    if(!dead&&me){
      if(b.mine){Object.keys(o).forEach(function(k){if(dead)return;var q=o[k];if(Math.hypot(q.x-b.x,(q.y-14)-b.y)<24){dead=true;splat(b.x,b.y,12)}})}
      else if(!G.dead&&Math.hypot(G.px-b.x,(G.py-14)-b.y)<24){dead=true;splat(b.x,b.y,16);var s=S();if(s)s.got++;
        try{d.floatTxt(G.px,G.py-70,'❄ Kartopu!','#ffffff')}catch(e){}
        try{if(window.YF&&YF.shake)YF.shake(4)}catch(e){}
        try{YNet.send({t:'sh',to:b.who})}catch(e){}ui()}}
    if(dead){if(b.t>b.life)splat(b.x,b.y,6);balls.splice(i,1);continue}
    var z=Math.sin(b.t/b.life*Math.PI)*16;
    ctx.fillStyle='rgba(0,0,0,.22)';ctx.beginPath();ctx.ellipse(b.x,b.y+6,5,2.2,0,0,6.283);ctx.fill();
    ctx.fillStyle='rgba(235,246,255,.5)';ctx.fillRect(Math.round(b.x-b.vx*.02-2),Math.round(b.y-z-2),4,4);
    ctx.fillStyle='#e6f3ff';ctx.fillRect(Math.round(b.x-4),Math.round(b.y-z-4),8,8);ctx.fillStyle='#fff';ctx.fillRect(Math.round(b.x-4),Math.round(b.y-z-4),5,5);ctx.fillStyle='#9fc4e6';ctx.fillRect(Math.round(b.x+1),Math.round(b.y-z+1),3,3)}
  for(var j=bits.length-1;j>=0;j--){var p=bits[j];p.t+=dt;if(p.t>p.life){bits.splice(j,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;ctx.globalAlpha=1-p.t/p.life;ctx.fillStyle='#fff';ctx.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}ctx.globalAlpha=1}
/* ---- baca dumanı: pxHouse çağırır ---- */
function chimney(ctx,o,t){if(window.YD_LOWFX)return;var cx=o.x+o.w*.27,roofY=o.y-50+((cx-o.x)/(o.w/2+10))*42,by=roofY+3;
  ctx.fillStyle='#6b5a58';ctx.fillRect(Math.round(cx-5),Math.round(by-15),10,15);ctx.fillStyle='#8a7674';ctx.fillRect(Math.round(cx-5),Math.round(by-15),3,15);ctx.fillStyle='#3d2f30';ctx.fillRect(Math.round(cx-6),Math.round(by-17),12,3);
  if(on()){ctx.fillStyle='#f4f9ff';ctx.fillRect(Math.round(cx-6),Math.round(by-20),12,3);ctx.fillRect(Math.round(cx-4),Math.round(by-22),8,2)}
  var seed=(o.x*.013+o.y*.007)%6.28,cold=on()?1:.6;
  for(var i=0;i<5;i++){var ph=((t*.22+i/5+seed*.1)%1),py=by-20-ph*42,px=cx+Math.sin(ph*5+seed+i)*5+ph*11,sz=3+Math.round(ph*5);ctx.globalAlpha=Math.max(0,(1-ph)*.55*cold);ctx.fillStyle=i%2?'#e8e4ee':'#cfc9d6';ctx.fillRect(Math.round(px-sz/2),Math.round(py),sz,sz)}ctx.globalAlpha=1}
/* ---- arayüz ---- */
function ui(){var s=S();if(!hud||!s)return;hud.textContent='🎯'+s.hit+'  💥'+s.got}
function mk(){if(btn)return;var st=document.createElement('style');st.textContent='#sbtn{position:fixed;right:14px;bottom:215px;width:54px;height:54px;border-radius:50%;z-index:30;display:none;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(circle at 35% 30%,#ffffff,#b6dcf6 60%,#6fa6d6);border:2px solid #fff;box-shadow:0 3px 10px rgba(0,30,70,.5);font-size:24px;line-height:1;user-select:none;-webkit-user-select:none;touch-action:manipulation;cursor:pointer}#sbtn:active{transform:scale(.92)}#sbh{position:absolute;bottom:-17px;right:0;white-space:nowrap;font:700 10px "Chakra Petch",sans-serif;color:#fff;text-shadow:0 1px 3px #000}';document.head.appendChild(st);
  btn=document.createElement('div');btn.id='sbtn';btn.title='Kartopu at (G)';btn.innerHTML='❄<span id="sbh"></span>';document.body.appendChild(btn);hud=btn.querySelector('#sbh');
  var f=function(e){e.preventDefault();e.stopPropagation();throwBall()};btn.addEventListener('pointerdown',f);btn.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});
  addEventListener('keydown',function(e){if(e.ctrlKey||e.metaKey||e.altKey)return;var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;if((e.key==='g'||e.key==='G')&&!e.repeat)throwBall()});ui()}
function init(){mk();setInterval(ui,4000)}
window.YSB={init:init,draw:draw,net:netMsg,chimney:chimney,throwBall:throwBall,dbg:{balls:balls,S:S}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
