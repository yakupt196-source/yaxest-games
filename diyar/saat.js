/* Yaxest Diyarı · Gerçek saat (window.YRT)
   Günlük sınırlar ve zaman blokları cihaz saatine değil gerçek saate bakar: telefonun saatini ileri almak işe yaramaz.
   Gerçek saat, sitenin kendi sunucusunun (yaxestgames.com) yanıtındaki Date başlığından alınır; gidiş-dönüş süresinin yarısı eklenir.
   Açılışta, 5 dakikada bir ve uygulama ön plana dönünce yeniden eşitlenir. Gün sınırı Türkiye saatine göre (UTC+3) gece yarısıdır.
   YRT.ok: en az bir kez doğrulandı mı · YRT.now(): gerçek ms · YRT.day(): gün numarası · YRT.untilTomorrow(): ms */
(function(){
'use strict';
var sRef=0,pRef=0,ok=false,busy=false,TZ=3*3600e3;/* gerçek saat = sunucu saati + o andan beri geçen süre (performance.now: cihaz saatinden bağımsız, geri/ileri alınamaz) */
function sync(){if(busy)return;busy=true;var t0=performance.now();
  fetch(location.origin+'/robots.txt?rt='+Math.round(t0)+Math.random(),{method:'HEAD',cache:'no-store'}).then(function(r){var h=r.headers.get('date'),t1=performance.now();busy=false;if(!h)return;var s=Date.parse(h);if(!isFinite(s))return;
    /* Date başlığı saniye hassasiyetinde: ortalama +500 ms, ayrıca yolun yarısı */sRef=s+500+(t1-t0)/2;pRef=t1;ok=true}).catch(function(){busy=false})}
function now(){return ok?sRef+(performance.now()-pRef):Date.now()}
window.YRT={get ok(){return ok},now:now,offset:function(){return now()-Date.now()},
  day:function(){return Math.floor((now()+TZ)/864e5)},
  untilTomorrow:function(){var n=now()+TZ;return 864e5-(n%864e5)},sync:sync};
sync();setInterval(sync,300e3);document.addEventListener('visibilitychange',function(){if(!document.hidden)sync()});
})();
