// Haneden Sarma: menü, açılış sahnesi, lezzetler, "Sofranı kur" adisyonu, teslimat haritası, açık/kapalı bilgisi
(function () {
  'use strict';
  var kok = document.documentElement, $ = function (s, k) { return (k || document).querySelector(s); }, $$ = function (s, k) { return [].slice.call((k || document).querySelectorAll(s)); };
  var az = matchMedia('(prefers-reduced-motion: reduce)');
  if (!az.matches) kok.classList.add('canli');

  // Üst bölüm: kaydırınca mühür küçülür
  var kare = 0, isler = [function () { kok.classList.toggle('kaydi', scrollY > 60); }];
  function dongu() { kare = 0; isler.forEach(function (f) { f(); }); }
  function planla() { kare = kare || requestAnimationFrame(dongu); }
  addEventListener('scroll', planla, { passive: true }); addEventListener('resize', planla);

  // Bulunduğumuz sayfanın bağlantısı
  $$('.ust-nav a').forEach(function (a) { if (a.pathname === location.pathname && !a.hash) a.setAttribute('aria-current', 'page'); });

  // Telefon menüsü
  var menu = $('.menu');
  if (menu) {
    $('.menu-ac').addEventListener('click', function () { menu.showModal(); });
    menu.addEventListener('click', function (o) { if (o.target.closest('.menu-kapat, a')) menu.close(); });
  }

  // Açık / kapalı: her gün 08.00-18.00, Türkiye saati
  $$('[data-acik]').forEach(function (e) {
    var s; try { s = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Europe/Istanbul' }).format(new Date()); } catch (h) { return; }
    e.textContent = s >= 8 && s < 18 ? 'Şu an açığız.' : 'Şu an kapalıyız, mesajınızı bırakın.';
  });

  // Açılış sahnesi: kaydırdıkça yapraktan sofraya
  var sahne = $('.sahne');
  if (sahne && !az.matches) {
    var adim = $$('.adim', sahne), dugme = $$('.adimlar button', sahne), simdi = -1;
    var sec = function (n) {
      if (n === simdi) return; simdi = n;
      adim.forEach(function (e, i) { e.classList.toggle('etkin', i === n); if (i === n) e.removeAttribute('inert'); else e.setAttribute('inert', ''); });
      dugme.forEach(function (e, i) { e.classList.toggle('gecti', i < n); if (i === n) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); });
      if (document.readyState === 'complete') { getir(n + 1); getir(n + 2); } else if (n) getir(n + 1);
    };
    // sonraki fotoğraflar sırası yaklaşınca iner (CSS: .hazir olmayan adımın fotoğrafı kapalı)
    var getir = function (i) { var g = adim[i] && !adim[i].classList.contains('hazir') && $('img', adim[i]); if (g) { adim[i].classList.add('hazir'); g.removeAttribute('loading'); if (g.decode) g.decode().catch(function () {}); } };
    addEventListener('load', function () { getir(simdi + 1); });
    // çok uzun ekranda (arama robotunun çizimi) sahne CSS'te kapalı: adımlar alt alta, hepsi okunur
    var uzun = matchMedia('(min-height:1600px) and (max-aspect-ratio:1/2)');
    var ilerle = function () {
      if (uzun.matches) { if (simdi !== -2) { simdi = -2; adim.forEach(function (e) { e.removeAttribute('inert'); }); } return; }
      var k = sahne.getBoundingClientRect(), y = k.height - innerHeight; if (k.bottom < -200) return;
      sec(Math.max(0, Math.min(adim.length - 1, Math.floor(-k.top / y * adim.length))));
    };
    isler.push(ilerle); ilerle();
    dugme.forEach(function (d, n) {
      d.addEventListener('click', function () { var y = sahne.offsetHeight - innerHeight; scrollTo({ top: sahne.offsetTop + y * (n + (n ? .4 : 0)) / adim.length, behavior: 'smooth' }); });
    });
  }
  dongu();

  // Telefonda adisyon ve iletişim ekrandayken yüzen düğme çekilir (artı düğmelerini örtmesin)
  var yuzen = $('.yuzen'), orten = $$('.adisyon, .alt-ust'), acik = [];
  if (yuzen && 'IntersectionObserver' in window) {
    var goz = new IntersectionObserver(function (l) { l.forEach(function (g) { acik = acik.filter(function (x) { return x !== g.target; }); if (g.isIntersecting) acik.push(g.target); }); yuzen.classList.toggle('sakla', innerWidth <= 900 && acik.length > 0); }, { rootMargin: '0px 0px -12% 0px' });
    orten.forEach(function (e) { goz.observe(e); });
  }

  // Lezzetler
  var lez = $$('.lez');
  lez.forEach(function (e) {
    var d = $('h3 button', e);
    d.addEventListener('click', function () {
      var tel = innerWidth <= 900, kapat = tel && e.classList.contains('etkin'), once = d.getBoundingClientRect().top;
      lez.forEach(function (x) { var a = x === e && !kapat; x.classList.toggle('etkin', a); $('h3 button', x).setAttribute('aria-expanded', a); });
      if (tel) scrollBy({ top: d.getBoundingClientRect().top - once, behavior: 'instant' });
    });
  });

  // Sofranı kur
  var form = $('.adisyon');
  if (form) {
    var masa = $('.masa'), satir = $$('li', form), bos = $('.masa-bos'), gonder = $('[data-gonder]', form);
    var tl = function (n) { return Math.round(n).toLocaleString('tr-TR') + ' TL'; };
    // tabakların sini üzerindeki yerleri: [x, y, genişlik] yüzde
    var YER = { 1: [[50, 45, 64]], 2: [[31, 48, 48], [70, 47, 48]], 3: [[50, 27, 41], [29, 59, 43], [71, 59, 43]], 4: [[33, 28, 37], [68, 28, 37], [29, 63, 39], [70, 63, 39]], 5: [[32, 26, 33], [68, 26, 33], [50, 47, 34], [24, 65, 35], [76, 65, 35]], 6: [[33, 22, 31], [67, 22, 31], [20, 48, 32], [80, 48, 32], [37, 71, 33], [67, 71, 33]] };
    var adet = function (li) { var n = Math.floor(+$('input', li).value); return n > 0 ? Math.min(n, 9999) : 0; };
    var ciz = function () {
      var top = 0, sorulu = 0, mesaj = [], var_ = satir.filter(function (li) { return adet(li) > 0; });
      satir.forEach(function (li) {
        var n = adet(li), f = +li.dataset.fiyat; li.classList.toggle('var', n > 0);
        $('.s-tutar', li).textContent = n ? (f ? tl(n * f) : 'teklifle') : '';
        if (n) { if (f) top += n * f; else sorulu++; mesaj.push('- ' + li.dataset.ad + ': ' + n + ' ' + li.dataset.birim + (f ? ' (' + tl(n * f) + ')' : ' (fiyatını öğrenmek istiyorum)')); }
      });
      // sini
      var yer = YER[var_.length] || [];
      $$('.t', masa).forEach(function (t) { if (!var_.some(function (li) { return li.dataset.k === t.dataset.k; })) t.remove(); });
      var_.forEach(function (li, i) {
        var t = $('.t[data-k="' + li.dataset.k + '"]', masa);
        if (!t) { t = document.createElement('div'); t.className = 't'; t.dataset.k = li.dataset.k; var g = new Image(); g.alt = ''; g.width = 640; g.height = 429; g.src = 'images/' + li.dataset.gorsel + '-640.webp'; t.append(g, document.createElement('b')); masa.append(t); }
        t.style.setProperty('--x', yer[i][0] + '%'); t.style.setProperty('--y', yer[i][1] + '%'); t.style.setProperty('--w', yer[i][2] + '%'); t.style.zIndex = Math.round(yer[i][1]);
        $('b', t).textContent = adet(li) + ' ' + li.dataset.birim;
      });
      bos.hidden = var_.length > 0;
      // toplam ve ücretsiz teslimat
      var disi = form.elements.yer.value === 'disi', sinir = disi ? 3000 : 2000, kalan = sinir - top;
      $('[data-toplam]', form).textContent = tl(top) + (sorulu ? ' + teklif' : '');
      $('[data-cubuk]', form).style.transform = 'scaleX(' + Math.min(1, top / sinir) + ')';
      $('[data-ucretsiz]', form).textContent = kalan <= 0 ? (disi ? 'Kargo ücretsiz.' : 'Ankara içi teslimat ücretsiz.') : (disi ? 'Ücretsiz kargoya ' : 'Ücretsiz teslimata ') + tl(kalan) + ' kaldı.' + (top ? ' Altındaki tutarlarda ücret sipariş öncesinde bildirilir.' : '');
      var ilce = form.elements.ilce.value.trim(), gun = form.elements.gun.value;
      gonder.href = 'https://wa.me/905536926204?text=' + encodeURIComponent(mesaj.length ? 'Merhaba, web sitenizden soframı kurdum:\n' + mesaj.join('\n') + '\nÜrün toplamı: ' + tl(top) + (sorulu ? ' + fiyatı sorulan ürünler' : '') + '\nTeslimat: ' + (disi ? 'Ankara dışı' : 'Ankara içi') + (ilce ? ', ' + ilce : '') + (gun ? '\nİstediğim gün: ' + gun.split('-').reverse().join('.') : '') + '\nUygunluk ve kesin tutarı yazar mısınız?' : 'Merhaba, Haneden Sarma ürünleri, Ankara teslimatı ve Türkiye geneline gönderim hakkında bilgi almak istiyorum.');
    };
    var yaz = function (li, n) { $('input', li).value = Math.max(0, Math.min(9999, n)); ciz(); };
    form.addEventListener('click', function (o) {
      var li = o.target.closest('li'); if (!li) return; var n = adet(li), a = +li.dataset.adim;
      if (o.target.closest('[data-arti]')) { yaz(li, n ? n + a : +li.dataset.ilk); if (!n) $('[data-arti]', li).focus(); }
      if (o.target.closest('[data-eksi]')) { yaz(li, n - a); if (n - a <= 0) $('[data-arti]', li).focus(); }
    });
    // rakam silinip yeniden yazılırken kutu kaybolmasın
    form.addEventListener('focusin', function (o) { if (o.target.matches('li input')) o.target.closest('li').classList.add('yaziliyor'); });
    form.addEventListener('focusout', function (o) { if (o.target.matches('li input')) o.target.closest('li').classList.remove('yaziliyor'); });
    form.addEventListener('input', ciz); form.addEventListener('change', ciz);
    form.addEventListener('submit', function (o) { o.preventDefault(); });
    var bugun = new Date(); form.elements.gun.min = new Date(bugun - bugun.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    $$('[data-ekle]').forEach(function (d) {
      d.addEventListener('click', function () {
        var li = $('li[data-k="' + d.dataset.ekle + '"]', form); yaz(li, adet(li) ? adet(li) + +li.dataset.adim : +li.dataset.ilk);
        $('#sofra').scrollIntoView({ behavior: az.matches ? 'auto' : 'smooth' });
      });
    });
    // Ürün sayfasından gelen "Sofraya ekle": /#sofra=kofte
    var kod = /^#sofra=([a-z]+)$/.exec(location.hash), secili = kod && $('li[data-k="' + kod[1] + '"]', form);
    if (secili) { satir.forEach(function (li) { $('input', li).value = li === secili ? li.dataset.ilk : 0; }); var in_ = function () { $('#sofra').scrollIntoView(); }; kok.style.scrollBehavior = 'auto'; history.replaceState(null, '', '#sofra'); in_(); addEventListener('load', function () { in_(); setTimeout(function () { kok.style.scrollBehavior = ''; }, 300); }); }
    ciz();

    // Teslimat haritası
    var ilceler = $$('.ilce');
    ilceler.forEach(function (b) {
      b.addEventListener('click', function () {
        ilceler.forEach(function (x) { x.classList.toggle('etkin', x === b); x.setAttribute('aria-pressed', x === b); });
        $('[data-ilce-ad]').textContent = b.dataset.ilce; $('[data-ilce-metin]').textContent = b.dataset.metin;
        $('[data-ilce-git]').textContent = b.dataset.ilce + ' için sofra kurun';
      });
    });
    var git = $('[data-ilce-git]');
    if (git) git.addEventListener('click', function () { form.elements.yer.value = 'ankara'; form.elements.ilce.value = $('.ilce.etkin').dataset.ilce; ciz(); });
  }
})();
