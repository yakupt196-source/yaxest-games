/* Yaxest Diyarı · Animasyonlu karakterler (window.YTR)
   Sprite'lar: "Tiny RPG Character Asset Pack" (Zerie, zerie.itch.io) — oyunda kullanım serbest, paketin kendisi yeniden dağıtılamaz.
   Atlas: her kare 80x44, ayak (40,38). Satırlar: asker = bekle,yürü,saldırı1,saldırı2,saldırı3,acı,ölüm · ork = bekle,yürü,saldırı1,saldırı2,acı,ölüm
   Kahraman: Ayarlar > Piksel karakter = "Asker". Canavar: Goblin Hırsızı yerine Ork Haydut. */
(function(){
'use strict';
var FW=80,FH=44,FX=40,FY=38;
var SH={
 soldier:{src:'img/tr_soldier.png',A:{idle:[0,6,7],walk:[1,8,11],a1:[2,6,18],a2:[3,6,18],a3:[4,9,22],hurt:[5,4,12],death:[6,4,8]},atk:['a1','a2','a3']},
 orc:{src:'img/tr_orc.png',A:{idle:[0,6,7],walk:[1,8,10],a1:[2,6,16],a2:[3,6,16],hurt:[4,4,12],death:[5,4,8]},atk:['a1','a2']}};
var IM={},ok={};
Object.keys(SH).forEach(function(k){var i=new Image();i.onload=function(){ok[k]=1};i.src=SH[k].src;IM[k]=i});
var MONT={goblin:'orc'};
/* tek kare çiz: x,y ayak noktası */
function blit(c,k,an,fr,x,y,sc,flip,alpha,flash){var s=SH[k],a=s.A[an];if(!a||!ok[k])return false;fr=Math.max(0,Math.min(a[1]-1,fr|0));
  c.save();c.imageSmoothingEnabled=false;if(alpha!=null)c.globalAlpha=alpha;var X=Math.round(x),Y=Math.round(y);c.translate(X,Y);if(flip)c.scale(-1,1);
  var src=IM[k],sx=fr*FW,sy=a[0]*FH;
  if(flash>0){/* parlama yalnız karakterin piksellerine: küçük ara tuvalde */var b=FB||(FB=document.createElement('canvas'));b.width=FW;b.height=FH;var g=b.getContext('2d');g.clearRect(0,0,FW,FH);g.drawImage(src,sx,sy,FW,FH,0,0,FW,FH);g.globalCompositeOperation='source-atop';g.globalAlpha=Math.min(1,flash);g.fillStyle='#fff';g.fillRect(0,0,FW,FH);g.globalCompositeOperation='source-over';g.globalAlpha=1;src=b;sx=0;sy=0}
  c.drawImage(src,sx,sy,FW,FH,-FX*sc,-FY*sc,FW*sc,FH*sc);
  c.restore();return true}
var FB=null;
/* durum makinesi: st = {an, t0} */
function pick(st,k,want,t,once){if(st.an!==want){st.an=want;st.t0=t}var a=SH[k].A[want],f=Math.floor((t-st.t0)*a[2]);if(once){return f>=a[1]?-1:f}return f%a[1]}
/* ---- kahraman ---- */
var HS={an:'idle',t0:0,atkOn:0,ai:0,hurtT:-9,lastF:0};
function hero(c,x,y,o){if(!ok.soldier)return false;var t=o.t,k='soldier',fr,an;
  if(o.atk&&!HS.atkOn){HS.ai=(HS.ai+1)%3;HS.atkT=t}HS.atkOn=!!o.atk;
  if((o.flash||0)>.25&&HS.lastF<=.25)HS.hurtT=t;HS.lastF=o.flash||0;
  var flip=(o.fx||0)<-.05||((o.fx||0)>=-.05&&(o.fx||0)<=.05&&HS.flip);HS.flip=flip;
  if(o.dead){an='death';fr=pick(HS,k,an,t,1);if(fr<0)fr=3}
  else if(HS.atkT!=null&&t-HS.atkT<SH[k].A[SH[k].atk[HS.ai]][1]/SH[k].A[SH[k].atk[HS.ai]][2]){an=SH[k].atk[HS.ai];if(HS.an!==an||HS.t0!==HS.atkT){HS.an=an;HS.t0=HS.atkT}fr=Math.floor((t-HS.atkT)*SH[k].A[an][2])}
  else if(t-HS.hurtT<.3){an='hurt';fr=pick(HS,k,an,t,1);if(fr<0)fr=3}
  else{an=o.mv?'walk':'idle';fr=pick(HS,k,an,t)}
  c.save();c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y-2,16,5,0,0,6.283);c.fill();c.restore();
  return blit(c,k,an,fr,x,y-1,o.sc||4,flip,o.alpha,o.flash>0?o.flash*.8:0)}
/* ---- canavar ---- */
var dying=[];
function mon(c,m,t,px,py){var k=MONT[m.type];if(!k||!ok[k])return false;var st=m._tr||(m._tr={an:'idle',t0:t,lh:m.hp,la:m.atkT||0,ht:-9,at:-9});st.seen=t;
  var vx=m.x-(st.qx==null?m.x:st.qx),vy=m.y-(st.qy==null?m.y:st.qy);st.qx=m.x;st.qy=m.y;var mv=Math.abs(vx)+Math.abs(vy)>.15;
  if(m.hp<st.lh)st.ht=t;st.lh=m.hp;if((m.atkT||0)>st.la+.5){st.at=t;st.ai=((st.ai||0)+1)%SH[k].atk.length}st.la=m.atkT||0;
  if(Math.abs(vx)>.2)st.fl=vx<0;else if(!mv)st.fl=px<m.x;
  var sc=Math.max(3,Math.round(m.sz*2.3/16));if(m.boss)sc=Math.max(sc,6);else if(m.elite)sc+=1;st.sc=sc;
  var an,fr,A=SH[k].A,aa=SH[k].atk[st.ai||0];
  if(t-st.at<A[aa][1]/A[aa][2]){an=aa;fr=Math.floor((t-st.at)*A[aa][2])}
  else if(t-st.ht<.28){an='hurt';fr=Math.floor((t-st.ht)*A.hurt[2])}
  else{an=mv?'walk':'idle';fr=pick(st,k,an,t)}
  c.save();c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(m.x,m.y+m.sz*.55,sc*6,sc*2,0,0,6.283);c.fill();c.restore();
  if(m.elite){c.save();c.globalAlpha=.35+.15*Math.sin(t*4);c.fillStyle='rgba(192,124,255,.5)';c.beginPath();c.ellipse(m.x,m.y+m.sz*.55,sc*8,sc*2.8,0,0,6.283);c.fill();c.restore()}
  if(dying.indexOf(m)<0)dying.push(m);
  return blit(c,k,an,fr,m.x,m.y+m.sz*.6,sc,st.fl,m.slow>0?.85:null,t-st.ht<.12?.7:0)}
/* ölen canavarın ölüm animasyonu (oyun nesneyi listeden çıkarsa bile) */
function post(c,t){for(var i=dying.length-1;i>=0;i--){var m=dying[i],st=m._tr;if(!st){dying.splice(i,1);continue}
  if(!m.dead){if(t-(st.seen||t)>3){dying.splice(i,1)}continue}
  if(st.dt==null)st.dt=t;var k=MONT[m.type],e=t-st.dt,A=SH[k].A.death,fr=Math.floor(e*A[2]);if(e>1.3){dying.splice(i,1);continue}
  blit(c,k,'death',Math.min(fr,A[1]-1),m.x,m.y+m.sz*.6,st.sc||3,st.fl,e>.8?Math.max(0,1-(e-.8)/.5):null,0)}}
window.YTR={dbg:HS,hero:hero,mon:mon,post:post,ready:function(k){return !!ok[k||'soldier']},MONT:MONT};
})();
