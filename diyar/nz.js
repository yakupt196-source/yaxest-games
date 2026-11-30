/* iOS/Safari: çift dokunma ve çimdik ile ekranın yakınlaşmasını engelle */
(function(){var d=document,t=0;
['gesturestart','gesturechange','gestureend'].forEach(function(n){d.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
d.addEventListener('touchend',function(e){var n=Date.now();if(n-t<350){var el=e.target,tg=el&&el.tagName;if(tg!=='INPUT'&&tg!=='TEXTAREA'&&tg!=='SELECT')e.preventDefault()}t=n},{passive:false});
d.addEventListener('dblclick',function(e){var tg=e.target&&e.target.tagName;if(tg!=='INPUT'&&tg!=='TEXTAREA')e.preventDefault()},{passive:false});
d.addEventListener('touchmove',function(e){if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
var s=d.createElement('style');s.textContent='*{-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}button,a,canvas,.ab,.pan,.card{touch-action:manipulation}input,textarea{-webkit-user-select:text;user-select:text}';(d.head||d.documentElement).appendChild(s)})();
/* teşhis: /diyar/?hide=atm,fxo,ltc,grade,cv  → ilgili tam ekran katmanları gizler (çizgi sorunu avı) */
(function(){try{var m=/[?&]hide=([a-z,]+)/.exec(location.search);if(!m)return;var map={atm:'#atm',fxo:'#fxo',ltc:'#ltc',grade:'#grade',vig:'#vig',hud:'#hud,#acts,#hotbar'},css='';m[1].split(',').forEach(function(k){if(map[k])css+=map[k]+'{display:none!important}'});if(css){var s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}}catch(e){}})();
