/* Yaxest Diyarı · Beta hata bildirimi (YBUG)
   1) Oyuncunun cihazında oluşan JavaScript hataları otomatik toplanır (aynı hata bir kez) ve çok oyunculu
      sunucuya bağlanınca yönetici paneline gider. Kişisel veri yok: hata metni, dosya:satır, sürüm, cihaz özeti, oyun durumu.
   2) Menüde "🐞 Hata bildir": oyuncu ne olduğunu yazar; sürüm, cihaz, konum ve son hatalar otomatik eklenir.
   Bağlantı yoksa rapor cihazda bekler (en fazla 6) ve bağlanınca gönderilir. */
(function(){'use strict';
var Q='yd-bugq',seen={},auto=[],sentN=0;
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function ver(){var s=document.querySelector('script[src*="game.js?v="]');return s?(s.getAttribute('src').split('v=')[1]||'?'):'?'}
function dev(){var n=navigator,u=n.userAgent||'',os=/Android ([\d.]+)/.exec(u),ios=/OS (\d+)_/.exec(u),br=/(Chrome|Firefox|Edg|SamsungBrowser|Version)\/(\d+)/.exec(u);
  var o=os?'Android '+os[1]:ios?'iOS '+ios[1]:/Windows/.test(u)?'Windows':/Mac/.test(u)?'Mac':/Linux/.test(u)?'Linux':'?';
  return o+' · '+(br?br[1].replace('Version','Safari')+' '+br[2]:'?')+' · '+innerWidth+'×'+innerHeight+' @'+(window.devicePixelRatio||1)+(document.body&&document.body.classList.contains('lowfx')?' · düşük efekt':'')}
function at(){try{var D=window.__yd,G=D&&D.G,P=D&&D.P;if(!G||!P)return'karakter ekranı';return(P.cls||'?')+' sv'+(P.lv||'?')+' · '+G.mode+(G.dg?' '+G.dg.id:'')+' · '+Math.round(G.px/48)+','+Math.round(G.py/48)}catch(e){return'?'}}
function on(){return !!(window.YNet&&YNet.on&&YNet.on())}
function push(r){if(on()){try{YNet.send(r);return true}catch(e){}}var q=ls(Q)||[];if(r.k==='e'&&q.some(function(x){return x.m===r.m}))return false;q.push(r);ls(Q,q.slice(-6));return false}
function flush(){if(!on())return;var q=ls(Q)||[];if(!q.length)return;ls(Q,[]);q.forEach(function(r,i){setTimeout(function(){try{YNet.send(r)}catch(e){}},i*4500)})}
function rec(msg,src){msg=String(msg||'').slice(0,200);if(!msg||/^Script error\.?$/i.test(msg)||/ResizeObserver loop|extension:|chrome-extension|moz-extension|webkit-masked-url/i.test(msg+src))return;
  var key=msg.slice(0,90);if(seen[key])return;seen[key]=1;auto.push(msg+(src?' @'+src:''));if(auto.length>8)auto.shift();if(sentN>=10)return;sentN++;
  push({t:'bg',k:'e',m:msg,s:src,v:ver(),d:dev(),at:at()})}
function srcOf(f,l,c){f=String(f||'');var m=/\/([^\/?#]+)(\?[^#]*)?$/.exec(f);return(m?m[1]:f.slice(-40))+(l?':'+l+(c?':'+c:''):'')}
addEventListener('error',function(e){if(!e)return;if(e.target&&e.target!==window&&e.target.tagName){var s=e.target.src||e.target.href;if(s&&/\.(js|png|css)(\?|$)/.test(s)&&s.indexOf(location.host)>=0)rec('Dosya yüklenemedi: '+srcOf(s),'');return}
  var er=e.error,src=srcOf(e.filename,e.lineno,e.colno);if(er&&er.stack){var m=/\/([^\/?#]+\.js)(?:\?[^:]*)?:(\d+):(\d+)/.exec(er.stack);if(m)src=m[1]+':'+m[2]+':'+m[3]}rec(e.message||(er&&er.message),src)},true);
addEventListener('unhandledrejection',function(e){var r=e&&e.reason;if(!r)return;var s=String(r&&r.message||r);if(/firestore|network|fetch|Failed to fetch|Load failed|NetworkError|AbortError|permission|quota/i.test(s))return;rec('Promise: '+s,'')});
setInterval(flush,15e3);addEventListener('online',function(){setTimeout(flush,3e3)});

/* ---- arayüz ---- */
var css='#ybug{position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(5,3,15,.66);padding:14px;padding-top:max(14px,env(safe-area-inset-top))}#ybug.on{display:flex}'+
'#ybug .c{width:min(520px,100%);max-height:100%;overflow:auto;background:linear-gradient(#2c1d10,#1a1109);border:2px solid #c99a45;border-radius:16px;padding:14px 16px;color:#f3e2bd;font:14px/1.45 system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.6)}'+
'#ybug h3{margin:0 0 4px;font:800 18px "Chakra Petch",system-ui,sans-serif;color:#ffd77a}#ybug p{margin:4px 0 8px;color:#d9c59c;font-size:13px}'+
'#ybug textarea{width:100%;box-sizing:border-box;min-height:96px;border-radius:10px;border:1px solid #8a6a35;background:rgba(0,0,0,.35);color:#fff;padding:8px 10px;font:14px system-ui,sans-serif;resize:vertical}'+
'#ybug .ch{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#ybug .ch button{border:1px solid #8a6a35;background:rgba(255,255,255,.06);color:#f3e2bd;border-radius:999px;padding:5px 10px;font:600 12px system-ui,sans-serif}'+
'#ybug .ch button.on{background:#c99a45;color:#2a1608}#ybug small{display:block;color:#a8946e;font-size:11.5px;margin-top:6px;word-break:break-word}'+
'#ybug .r{display:flex;gap:8px;justify-content:flex-end;margin-top:10px}#ybug .r button{min-height:40px;border-radius:10px;padding:0 16px;font:800 14px system-ui,sans-serif;border:0}#ybug .k{background:#3a2a18;color:#f3e2bd;border:1px solid #8a6a35!important}#ybug .g{background:linear-gradient(#ffd77a,#d9a441);color:#2a1608}#ybug .g:disabled{opacity:.5}'+
'@media (max-height:480px){#ybug{align-items:flex-start;padding-top:max(8px,env(safe-area-inset-top))}#ybug .c{padding:10px 14px}#ybug h3{font-size:16px}#ybug p{display:none}#ybug .ch{margin:4px 0 6px;gap:4px}#ybug .ch button{padding:3px 9px;font-size:11.5px}#ybug textarea{min-height:52px;height:52px}#ybug small{font-size:10.5px;margin-top:4px;max-height:2.6em;overflow:hidden}#ybug .r{margin-top:6px}#ybug .r button{min-height:36px}}';
var el=null,cat='';
var CATS=['Oyun dondu / çöktü','Görüntü bozuk','Kontrol çalışmıyor','Eşya / altın kayboldu','Görev / ödül hatası','Bağlantı sorunu','Diğer'];
function build(){if(el)return;var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  el=document.createElement('div');el.id='ybug';el.setAttribute('role','dialog');el.setAttribute('aria-label','Hata bildir');
  el.innerHTML='<div class="c"><h3>🐞 Hata bildir</h3><p>Beta sürümündeyiz: gördüğün her hata oyunu daha iyi yapar. Ne oldu, ne yapıyordun? Kısaca yaz.</p><div class="ch">'+CATS.map(function(c){return'<button type="button" data-c="'+c+'">'+c+'</button>'}).join('')+'</div><textarea id="ybugt" maxlength="380" placeholder="Örn: Esthar\'da 3. aşamada kapıdan geçince ekran karardı."></textarea><small id="ybugi"></small><div class="r"><button type="button" class="k" id="ybugx">Vazgeç</button><button type="button" class="g" id="ybugs">Gönder</button></div></div>';
  document.body.appendChild(el);
  el.addEventListener('click',function(e){if(e.target===el)close()});
  el.querySelectorAll('[data-c]').forEach(function(b){b.onclick=function(){cat=b.dataset.c;el.querySelectorAll('[data-c]').forEach(function(x){x.classList.toggle('on',x===b)});upd()}});
  el.querySelector('#ybugt').oninput=upd;el.querySelector('#ybugx').onclick=close;el.querySelector('#ybugs').onclick=send;
  el.addEventListener('keydown',function(e){e.stopPropagation()},true);el.addEventListener('keyup',function(e){e.stopPropagation()},true)}
function upd(){var t=el.querySelector('#ybugt').value.trim();el.querySelector('#ybugs').disabled=!(t.length>=4||cat)}
function open(){build();cat='';el.querySelectorAll('[data-c]').forEach(function(x){x.classList.remove('on')});el.querySelector('#ybugt').value='';
  el.querySelector('#ybugi').textContent='Otomatik eklenecek: sürüm '+ver()+' · '+dev()+' · '+at()+(auto.length?' · son hata: '+auto[auto.length-1].slice(0,90):'')+(on()?'':' · Şu an çevrimdışısın: rapor saklanır, dünyaya bağlanınca gönderilir.');
  upd();el.classList.add('on');try{if(window.__yd&&__yd.G&&__yd.G.keys)for(var k in __yd.G.keys)__yd.G.keys[k]=0}catch(e){}setTimeout(function(){try{el.querySelector('#ybugt').focus({preventScroll:true})}catch(e){}},60)}
function close(){if(el)el.classList.remove('on')}
var lastU=0;
function send(){var t=el.querySelector('#ybugt').value.trim();if(!(t.length>=4||cat))return;if(Date.now()-lastU<60e3){el.querySelector('#ybugi').textContent='Az önce gönderdin, 1 dakika sonra tekrar deneyebilirsin.';return}lastU=Date.now();
  var r={t:'bg',k:'u',m:(cat?'['+cat+'] ':'')+t,s:auto.slice(-3).join(' | ').slice(0,120),v:ver(),d:dev(),at:at()};
  var ok=push(r);close();var msg=ok?'🐞 Teşekkürler! Hata bildirimin gönderildi.':'🐞 Teşekkürler! Çevrimdışısın: bildirimin saklandı, dünyaya bağlanınca gönderilecek.';
  try{if(window.__yd&&__yd.G)__yd.say(msg,'sys');else alertBox(msg)}catch(e){}}
function alertBox(m){var d=document.createElement('div');d.textContent=m;d.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:80;background:#2c1d10;border:1.5px solid #c99a45;color:#f3e2bd;padding:8px 14px;border-radius:10px;font:600 13px system-ui,sans-serif';document.body.appendChild(d);setTimeout(function(){d.remove()},3500)}
function addBtn(){var m=document.querySelector('#p-menu .row');if(!m||document.getElementById('mbug'))return;var b=document.createElement('button');b.className='btn alt';b.id='mbug';b.type='button';b.textContent='🐞 Hata bildir (Beta)';
  var ref=document.getElementById('mchar');m.insertBefore(b,ref||null);b.onclick=function(){try{__yd.closePan()}catch(e){}open()}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBtn);else addBtn();
window.YBUG={open:open,close:close,flush:flush,_auto:function(){return auto},_q:function(){return ls(Q)||[]}};
})();
