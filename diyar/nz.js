/* iOS/Safari: çift dokunma ve çimdik ile ekranın yakınlaşmasını engelle */
(function(){var d=document,t=0;
['gesturestart','gesturechange','gestureend'].forEach(function(n){d.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
d.addEventListener('touchend',function(e){var n=Date.now();if(n-t<350){var el=e.target,tg=el&&el.tagName;if(tg!=='INPUT'&&tg!=='TEXTAREA'&&tg!=='SELECT')e.preventDefault()}t=n},{passive:false});
d.addEventListener('dblclick',function(e){var tg=e.target&&e.target.tagName;if(tg!=='INPUT'&&tg!=='TEXTAREA')e.preventDefault()},{passive:false});
d.addEventListener('touchmove',function(e){if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
var s=d.createElement('style');s.textContent='*{-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}button,a,canvas,.ab,.pan,.card{touch-action:manipulation}input,textarea{-webkit-user-select:text;user-select:text}';(d.head||d.documentElement).appendChild(s)})();
/* teşhis: /diyar/?hide=atm,fxo,ltc,grade,cv  → ilgili tam ekran katmanları gizler (çizgi sorunu avı) */
(function(){try{var m=/[?&]hide=([a-z,]+)/.exec(location.search);if(!m)return;var map={atm:'#atm',fxo:'#fxo',ltc:'#ltc',grade:'#grade',vig:'#vig',hud:'#hud,#acts,#hotbar'},css='';m[1].split(',').forEach(function(k){if(map[k])css+=map[k]+'{display:none!important}'});if(css){var s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}}catch(e){}})();
/* yeni sürüm uyarısı: açık kalan sekme/uygulama güncellemeyi kaçırmasın. Ön plana dönünce ve 4 dakikada bir index.html'deki game.js sürümünü karşılaştırır */
(function(){var mine=null,shown=0;
  function cur(){if(mine)return mine;var s=[].slice.call(document.scripts).map(function(x){return x.src}).filter(function(x){return /game\.js\?v=/.test(x)})[0];if(s)mine=(/v=([0-9a-z]+)/.exec(s)||[])[1];return mine}
  function show(){if(shown)return;shown=1;var b=document.createElement('div');b.id='ydupd';b.textContent='🔄 Yeni güncelleme geldi · Dokun, yenile';b.style.cssText='position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:99999;background:linear-gradient(#3a2a12,#22180a);color:#ffe7a8;border:2px solid #d8a63a;border-radius:14px;padding:9px 16px;font:700 14px "Chakra Petch",system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.5);cursor:pointer;white-space:nowrap';b.onclick=function(){location.reload()};document.body.appendChild(b)}
  function chk(){var m=cur();if(!m||shown)return;fetch(location.pathname+'?u='+Date.now(),{cache:'no-store'}).then(function(r){return r.text()}).then(function(t){var v=(/game\.js\?v=([0-9a-z]+)/.exec(t)||[])[1];if(v&&v!==m)show()}).catch(function(){})}
  document.addEventListener('visibilitychange',function(){if(!document.hidden)chk()});setInterval(chk,240000);setTimeout(chk,20000)})();
