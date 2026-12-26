/* =============================================================
   RAF MATOS — main.js
   Header que encolhe · menu mobile full-screen · scrollspy · reveals ·
   consentimento de cookies + Google Maps
   ============================================================= */
/* As visitas do site: a página e de onde se veio, sem cookies nem nada guardado no browser. Recarregar ou voltar atrás não é outra visita. */
try { if (!navigator.webdriver) navigator.sendBeacon('/visita', JSON.stringify({ c: location.pathname, o: /^(reload|back_forward)$/.test((performance.getEntriesByType('navigation')[0] || {}).type) ? location.hostname : document.referrer ? new URL(document.referrer).hostname : '' })); } catch (e) { /* contar nunca estraga a página */ }

(function () {
  'use strict';
  var doc = document;

  /* ---------- Header: encolher no scroll (logo grande ↔ pequeno) ---------- */
  var header = doc.querySelector('[data-header]');
  /* A altura REAL do cabecalho por rolar, escrita em --header-real para o hero
     comecar exactamente onde ele acaba. Nao se pode fixar em CSS: a barra muda
     de altura com a largura do ecra (o lockup do logotipo encolhe abaixo dos
     920px) e com o tamanho de letra do sistema. Medida so no estado NAO rolado
     — se seguisse o estado encolhido, o hero saltava 26px ao primeiro scroll. */
  if (header) {
    var medirCab = function () {
      var eraScrolled = header.classList.contains('is-scrolled');
      if (eraScrolled) header.classList.remove('is-scrolled');
      var h = Math.round(header.getBoundingClientRect().height);
      if (eraScrolled) header.classList.add('is-scrolled');
      doc.documentElement.style.setProperty('--header-real', h + 'px');
    };
    medirCab();
    window.addEventListener('load', medirCab);
    if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) doc.fonts.ready.then(medirCab);
    var rc; window.addEventListener('resize', function () { clearTimeout(rc); rc = setTimeout(medirCab, 150); }, { passive: true });
  }
  if (header) {
    var scrolled = false, ticking = false;
    var onScroll = function () {
      var s = window.scrollY > 20;
      if (s !== scrolled) { scrolled = s; header.classList.toggle('is-scrolled', s); }
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();
  }

  /* ---------- Menu mobile (ecrã inteiro) ---------- */
  var menu = doc.getElementById('mobile-menu');
  var openBtn = doc.querySelector('[data-menu-open]');
  var lastFocus = null;
  function focusables() { return menu ? menu.querySelectorAll('a[href],button:not([disabled])') : []; }
  function openMenu() {
    if (!menu) return;
    lastFocus = doc.activeElement;
    menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false');
    openBtn && openBtn.setAttribute('aria-expanded', 'true');
    doc.body.classList.add('menu-open');
    var f = focusables(); if (f.length) setTimeout(function () { f[0].focus(); }, 60);
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true');
    openBtn && openBtn.setAttribute('aria-expanded', 'false');
    doc.body.classList.remove('menu-open');
    if (lastFocus) lastFocus.focus();
  }
  if (openBtn) openBtn.addEventListener('click', openMenu);
  doc.querySelectorAll('[data-menu-close]').forEach(function (b) { b.addEventListener('click', closeMenu); });
  menu && menu.querySelectorAll('[data-menu-link]').forEach(function (a) { a.addEventListener('click', closeMenu); });
  doc.addEventListener('keydown', function (e) {
    if (!menu || !menu.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.key === 'Tab') {
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var mq = window.matchMedia('(min-width:921px)');
  (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(function () {
    if (menu && mq.matches && menu.classList.contains('is-open')) closeMenu();
  });

  /* ---------- Scrollspy ---------- */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav__links a'));
  var sections = navLinks.map(function (a) { var hr = a.getAttribute('href') || ''; return hr.charAt(0) === '#' ? doc.querySelector(hr) : null; }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var id = en.target.id;
          navLinks.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = doc.querySelectorAll('[data-reveal]');
  function revealAll() { reveals.forEach(function (el) { el.classList.add('is-in'); }); }
  function inView(el) { var r = el.getBoundingClientRect(); return r.top < (window.innerHeight || 0) && r.bottom > 0; }
  if ('IntersectionObserver' in window && reveals.length) {
    var ro = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
    var showInView = function () { reveals.forEach(function (el) { if (inView(el)) el.classList.add('is-in'); }); };
    showInView();
    window.addEventListener('load', function () { showInView(); setTimeout(revealAll, 4000); });
  } else { revealAll(); }

  /* ---------- Slider Antes & Depois ---------- */
  doc.querySelectorAll('.ba').forEach(function (ba) {
    var stage = ba.querySelector('.ba__stage'), range = ba.querySelector('.ba__range');
    if (!stage || !range) return;
    function set(v) { stage.style.setProperty('--pos', v + '%'); }
    range.addEventListener('input', function () { set(range.value); });
    set(range.value || 50);

    /* No telemovel o input cobria a fotografia inteira, e um input[type=range]
       salta para o x do dedo logo no toque. Resultado: qualquer toque na foto —
       incluindo o inicio de um deslize para percorrer a pagina — atirava o
       comparador para outro sitio. Em ecras tacteis o CSS tira os eventos ao
       input e o arrasto passa a ser nosso, e so comeca depois de o gesto se
       revelar horizontal. O input fica no DOM para o teclado e para as
       tecnologias de apoio. */
    if (!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches)) return;
    var x0 = 0, y0 = 0, activo = false, id = null;
    function pos(e) {
      var r = stage.getBoundingClientRect();
      var v = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      range.value = v; set(v);
    }
    stage.addEventListener('pointerdown', function (e) {
      if (!e.isPrimary) return;
      x0 = e.clientX; y0 = e.clientY; activo = false; id = e.pointerId;
    });
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      if (!activo) {
        var dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
        if (dx < 8 || dx <= dy) return;   /* ainda pode ser scroll: nao tocamos */
        activo = true;
        try { stage.setPointerCapture(id); } catch (err) {}
      }
      e.preventDefault();
      pos(e);
    });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      stage.addEventListener(t, function (e) {
        if (e.pointerId !== id) return;
        try { if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id); } catch (err) {}
        activo = false; id = null;
      });
    });
  });

  /* ---------- Galeria de obras + lightbox ---------- */
  var ggrid = doc.getElementById('gallery-grid');
  var lb = doc.getElementById('lightbox');
  if (ggrid && lb) {
    var items = Array.prototype.slice.call(ggrid.querySelectorAll('.gitem')).map(function (fig) {
      var img = fig.querySelector('img'); var cap = fig.querySelector('figcaption');
      return { src: img ? img.getAttribute('src') : '', alt: img ? img.alt : '', cap: cap ? cap.textContent : '' };
    });
    var lbImg = lb.querySelector('.lightbox__img'), lbCap = lb.querySelector('.lightbox__cap'), cur = 0;
    function openLB(i) { cur = (i + items.length) % items.length; lbImg.src = items[cur].src; lbImg.alt = items[cur].alt; lbCap.textContent = items[cur].cap; lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); doc.body.classList.add('menu-open'); }
    function closeLB() { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); doc.body.classList.remove('menu-open'); }
    ggrid.addEventListener('click', function (e) { var f = e.target.closest('.gitem'); if (!f) return; openLB(items.findIndex(function (it) { return it.src === f.querySelector('img').getAttribute('src'); })); });
    /* closest() e nao getAttribute() no alvo: o toque cai sempre no <svg> ou no
       <path> de 24px dentro do botao de 52px, e nenhum deles tem data-lb — os
       tres controlos estavam inertes em qualquer largura. */
    lb.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-lb]') : null;
      var a = t ? t.getAttribute('data-lb') : null;
      if (a === 'close' || e.target === lb) closeLB();
      else if (a === 'prev') openLB(cur - 1);
      else if (a === 'next') openLB(cur + 1);
    });
    doc.addEventListener('keydown', function (e) { if (!lb.classList.contains('is-open')) return; if (e.key === 'Escape') closeLB(); else if (e.key === 'ArrowLeft') openLB(cur - 1); else if (e.key === 'ArrowRight') openLB(cur + 1); });
  }

  /* ---------- Carrossel de obras: setas + barra de progresso ---------- *
     A faixa ja se percorre sem uma linha de JS — scroll nativo com scroll-snap.
     Isto e so o extra por cima. Por isso as setas e a barra nascem com `hidden`
     no HTML e e daqui que se mostram: quem chegar sem JS nao fica com controlos
     mortos no ecra. */
  (function () {
    var faixa = doc.getElementById('gallery-grid');
    var caixa = faixa && faixa.closest ? faixa.closest('.carrossel') : null;
    if (!faixa || !caixa) return;
    var setas = caixa.querySelectorAll('[data-car]');
    var barra = caixa.querySelector('.carrossel__barra');
    var polegar = barra ? barra.querySelector('.carrossel__polegar') : null;
    var pouco = window.matchMedia('(prefers-reduced-motion:reduce)');
    function comportamento() { return pouco.matches ? 'auto' : 'smooth'; }

    /* Passo = distancia entre o inicio de duas pecas (largura + intervalo),
       MEDIDA e nao calculada: a largura vem de um calc() com --n que muda em
       cada breakpoint, e uma constante em JS ficava desalinhada do CSS ao
       primeiro redimensionamento ou ao primeiro zoom. */
    function passo() {
      var a = faixa.firstElementChild, b = a && a.nextElementSibling;
      if (!a) return faixa.clientWidth;
      var ra = a.getBoundingClientRect();
      return b ? (b.getBoundingClientRect().left - ra.left) : ra.width;
    }
    function limite() { return faixa.scrollWidth - faixa.clientWidth; }
    function andar(dir) { faixa.scrollBy({ left: dir * passo(), behavior: comportamento() }); }
    function ir(x) { faixa.scrollTo({ left: x, behavior: comportamento() }); }

    var pendente = false;
    function estado() {
      pendente = false;
      var max = limite(), x = faixa.scrollLeft;
      /* 2px de tolerancia: as molduras sao uma percentagem, o scrollLeft maximo
         cai quase sempre numa fraccao de pixel e um teste exacto nunca dava o
         fim como fim. */
      var inicio = x <= 2, fim = x >= max - 2;
      setas.forEach(function (b) {
        var morta = b.getAttribute('data-car') === 'next' ? fim : inicio;
        /* Se a seta que TEM O FOCO se desactivar, o foco cai no <body> e o
           utilizador de teclado fica sem sitio nenhum a meio da navegacao.
           Passa-se o foco a outra seta antes de a desligar. */
        if (morta && !b.disabled && b === doc.activeElement) {
          var outra = caixa.querySelector('[data-car="' + (b.getAttribute('data-car') === 'next' ? 'prev' : 'next') + '"]');
          if (outra) outra.focus();
        }
        b.disabled = morta;
      });
      if (barra && polegar) {
        /* Se um dia couberem todas as fotografias no ecra, a barra nao tem nada
           para dizer e desaparece em vez de ficar cheia. */
        var ha = max > 4;
        barra.hidden = !ha;
        if (ha) {
          var frac = faixa.clientWidth / faixa.scrollWidth;
          polegar.style.width = (frac * 100).toFixed(3) + '%';
          polegar.style.transform = 'translateX(' + ((x / max) * (100 / frac - 100)).toFixed(3) + '%)';
        }
      }
    }
    function agendar() { if (!pendente) { pendente = true; window.requestAnimationFrame(estado); } }

    setas.forEach(function (b) {
      b.hidden = false;
      b.addEventListener('click', function () { andar(b.getAttribute('data-car') === 'next' ? 1 : -1); });
    });
    if (barra) barra.hidden = false;
    faixa.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar, { passive: true });

    /* Tocar numa peca CORTADA pelo bordo traz essa peca para dentro, em vez de
       abrir a lightbox. A nesga da direita tem 44px e fica no bordo do ecra, que
       e onde o polegar direito bate por acidente; abrir uma fotografia a ecra
       inteiro a partir de uma fatia que mal se ve parecia um erro do site.
       Vale para os dois lados, e a conta e a mesma nos dois: se a peca nao esta
       inteira dentro da janela, o clique e um pedido para a ver.
       Fase de CAPTURA, para chegar antes do delegado da lightbox — que esta
       ligado a esta mesma faixa e nao se toca. */
    faixa.addEventListener('click', function (e) {
      var f = e.target.closest ? e.target.closest('.gitem') : null;
      if (!f) return;
      var rf = faixa.getBoundingClientRect(), rp = f.getBoundingClientRect();
      /* 4px de tolerancia: as molduras sao uma percentagem e a peca que esta
         "inteira" cai quase sempre a uma fraccao de pixel do bordo. */
      if (Math.min(rp.right, rf.right) - Math.max(rp.left, rf.left) >= rp.width - 4) return;
      e.stopPropagation();
      var cs = window.getComputedStyle(faixa);
      var pad = parseFloat(cs.paddingInlineStart || cs.paddingLeft) || 0;
      faixa.scrollBy({ left: rp.left - rf.left - pad, behavior: comportamento() });
    }, true);

    /* Teclado. A faixa tem tabindex no HTML, por isso ate sem JS o browser ja
       lhe move o scroll com as setas — no Chrome, e MEDIDO, de peca em peca
       (0 -> 329 -> 657). Nao trocamos isso por gosto: trocamos porque o passo
       nativo depende de cada browser implementar o snap por teclado, e porque
       so daqui se consegue calar as setas quando a lightbox esta aberta —
       ela abre a partir de um clique DENTRO da faixa (que assim fica com o
       foco) e usa as mesmas setas para mudar de fotografia. */
    faixa.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      /* O preventDefault vem ANTES da guarda, e nao depois: a faixa e um
         contentor com scroll E com foco, por isso o browser tambem lhe mexe
         sozinho. Medido: com a lightbox aberta, sair da funcao sem travar o
         evento deixava a faixa andar 329px por tras dela. */
      e.preventDefault();
      if (doc.body.classList.contains('menu-open')) return;
      if (k === 'ArrowRight') andar(1);
      else if (k === 'ArrowLeft') andar(-1);
      else if (k === 'Home') ir(0);
      else ir(limite());
    });

    estado();
    window.addEventListener('load', estado);
  })();

  /* ---------- "Ver mais" (encurtar secções no telemóvel) ---------- */
  (function () {
    var mq = window.matchMedia('(max-width:600px)');
    function apply() {
      doc.querySelectorAll('[data-collapse]').forEach(function (grid) {
        var max = parseInt(grid.getAttribute('data-collapse'), 10) || 4;
        var wrap = grid.parentNode.querySelector('.more-wrap');
        var btn = wrap ? wrap.querySelector('[data-more]') : null;
        var items = Array.prototype.slice.call(grid.children);
        var expanded = grid.classList.contains('is-expanded');
        if (mq.matches && items.length > max) {
          if (wrap) wrap.hidden = false;
          items.forEach(function (el, i) {
            var show = expanded || i < max;
            el.style.display = show ? '' : 'none';
            if (show) el.classList.add('is-in');
          });
          if (btn) btn.textContent = expanded ? 'Ver menos' : 'Ver mais';
        } else {
          if (wrap) wrap.hidden = true;
          items.forEach(function (el) { el.style.display = ''; });
        }
      });
    }
    doc.querySelectorAll('[data-more]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var grid = doc.querySelector(btn.getAttribute('data-more'));
        if (!grid) return;
        grid.classList.toggle('is-expanded');
        apply();
      });
    });
    apply();
    (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(apply);
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(apply, 150); }, { passive: true });
  })();

  /* ---------- Cookies + Google Maps (consentimento) ---------- */
  (function () {
    var KEY = 'rm-consent';
    var banner = doc.getElementById('cookie-banner');
    var mapBox = doc.getElementById('map-box');
    function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
    function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
    function loadMap() {
      if (!mapBox || mapBox.querySelector('iframe')) return;
      var f = doc.createElement('iframe');
      f.src = mapBox.getAttribute('data-embed');
      f.title = 'Mapa Google — Raf Matos, Vila Nova de Gaia';
      f.loading = 'lazy'; f.setAttribute('referrerpolicy', 'no-referrer'); f.setAttribute('allowfullscreen', '');
      f.style.cssText = 'width:100%;height:100%;border:0;display:block';
      mapBox.innerHTML = ''; mapBox.appendChild(f);
    }
    /* Guardado ANTES de o iframe entrar: e a fachada a que voltamos se o
       visitante mudar de ideias. Sem isto, retirar o consentimento so tinha
       efeito no proximo carregamento — e o mapa continuava a falar com a
       Google entretanto. */
    var fachada = mapBox ? mapBox.innerHTML : '';
    function unloadMap() { if (mapBox && mapBox.querySelector('iframe')) mapBox.innerHTML = fachada; }
    /* O banner sai de cena quando a ultima linha do rodape (identificacao da
       empresa e Livro de Reclamacoes) chega ate ele, e volta ao subir: nunca a
       tapa, e a pagina acaba no rodape, sem espaco vazio por baixo. */
    var ultimaLinha = doc.querySelector('.footer__bar-in');
    function fimDoRodape() {
      if (!banner || banner.hidden || !ultimaLinha) return;
      // e fica fora ate ao fim da pagina: por baixo dessa linha so ha a faixa da R-Digital
      banner.classList.toggle('no-fim', ultimaLinha.getBoundingClientRect().top < window.innerHeight);
    }
    function show() {
      if (!banner) return;
      banner.hidden = false; fimDoRodape();
    }
    function hide() {
      if (!banner) return;
      banner.hidden = true;
    }
    window.addEventListener('scroll', fimDoRodape, { passive: true });
    window.addEventListener('resize', fimDoRodape);
    if ('ResizeObserver' in window) new ResizeObserver(fimDoRodape).observe(doc.body);
    var cur = get();
    if (cur === 'accepted') loadMap();
    else if (cur !== 'rejected') show();
    if (banner) banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]'); if (!b) return;
      var v = b.getAttribute('data-consent'); set(v); hide();
      if (v === 'accepted') loadMap(); else unloadMap();
    });
    /* Delegado no contentor, e nao ligado ao botao: o innerHTML do mapBox e
       substituido nos dois sentidos e um listener preso ao botao morria ai. */
    if (mapBox) mapBox.addEventListener('click', function (e) {
      if (!e.target.closest('[data-map-load]')) return;
      if (get() === 'accepted') loadMap(); else show();
    });
    /* RGPD art. 7.º/3: retirar o consentimento tem de ser tao facil como
       da-lo. O link do rodape reabre o banner; as paginas legais nao tem
       banner, por isso mandam para a inicial com ?cookies=1. */
    doc.querySelectorAll('[data-cookie-manage]').forEach(function (el) { el.addEventListener('click', function (e) { e.preventDefault(); show(); }); });
    if (banner && /[?&]cookies=1(&|$)/.test(location.search)) {
      show();
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.hash);
    }
  })();

  /* ---------- Ano no footer ---------- */
  var y = doc.querySelector('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();

/* ——— assinatura-r-digital 1.3.1: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari via-se a cor da página, e a faixa parecia cortada. O Safari pinta essa zona com a cor do que estiver fixo no
   fundo do ecrã, mas não a lê enquanto a página ressalta no fim: por isso a cor entra mal o rodapé lá chega, numa tira de 12 px, e já está certa quando
   a faixa aparece. Por baixo da faixa vai mais um bocado da mesma cor, que só se vê no ressalto. Noutros programas do iPhone, sem essa zona, a tira só
   entra quando a faixa a tapa. O fundo da página não se muda, porque o Safari usa-o também na faixa da hora. Num rodapé em cartão não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-rodape enquanto o rodapé está no ecrã, e assinatura-rd-vista enquanto está a faixa: com a
   primeira sai a barra de compra, com a segunda desviam-se os botões. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var html = document.documentElement, faixa = document.querySelector('.assinatura-rd'), rodape, cedo, tira, cauda, fechada = false, posta = false, pressa = 0, toques, dedo, onde = 0, quando = 0, impulso = 0, largou = 0, calma;
  if (!faixa || !window.IntersectionObserver) return;
  rodape = faixa.closest('footer') || faixa;
  function diz(quem, classe) { new IntersectionObserver(function (es) { html.classList.toggle(classe, es[es.length - 1].isIntersecting); }).observe(quem); }
  diz(rodape, 'assinatura-rd-rodape'); diz(faixa, 'assinatura-rd-vista');
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return;
  cedo = /iPhone.+Version\/(2[6-9]|[3-9]\d)\./.test(navigator.userAgent); // o Safari com a barra por cima da página: desde o iOS 26
  // a cor da faixa tal como se vê: o véu dela por cima do que tiver atrás
  function cor() {
    var soma = [0, 0, 0], falta = 1, e, c, n, k, i;
    for (e = faixa; falta > .001; e = e && e.parentElement) {
      c = e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)';
      n = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); k = /^rgb/.test(c) ? 1 : /^color\(srgb /.test(c) ? 255 : 0;
      if (!k || n.length < 3) return '';
      if (n.length < 4) n[3] = 1;
      for (i = 0; i < 3; i++) soma[i] += n[i] * k * n[3] * falta;
      falta *= 1 - n[3];
    }
    return 'rgb(' + soma.map(Math.round).join(', ') + ')';
  }
  // entra na página e sai dela (display), e não só da vista: o Safari só torna a ler quando uma peça fixa entra ou sai
  function por(c) { tira.style.backgroundColor = c; tira.style.display = c ? 'block' : 'none'; }
  function ver() {
    // a faixa tem de fechar a página, de lado a lado. No Safari a tira entra já com 48 px de rodapé: com menos, via-se por baixo dos cantos redondos
    var f = faixa.getBoundingClientRect(), chao = rodape.getBoundingClientRect().top, c,
      fecha = f.bottom + scrollY >= html.scrollHeight - 1 && f.width >= html.clientWidth - 1,
      quer = fecha && (posta && pressa > 0 || (cedo ? chao - pressa * 120 : f.top) <= innerHeight - (cedo ? 48 : 12) + .5); // depois de entrar, fica enquanto a página descer: há notícias mal medidas, e a cor piscava
    if (fecha === fechada && quer === posta) return;
    c = fecha ? cor() : '';
    cauda.style.color = c; cauda.style.display = c ? 'block' : 'none'; // a cauda está sempre posta: a meio de um impulso, o Safari já não a mostrava a tempo
    if (quer !== posta) {
      html.classList.toggle('assinatura-rd-rodape', quer || chao < innerHeight); // já, e não quando o observador avisar: a barra de compra tem de largar o sítio antes de o Safari ler
      por(quer ? c : '');
    }
    fechada = fecha; posta = quer;
  }
  function peca(nome) { var e = document.createElement('i'); e.className = 'assinatura-rd__' + nome; e.setAttribute('aria-hidden', 'true'); return faixa.appendChild(e); }
  tira = peca('tira'); cauda = peca('cauda'); por(''); cauda.style.display = 'none';
  new IntersectionObserver(ver, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(rodape);
  addEventListener('resize', ver);
  // Enquanto encolhe a barra dele, o Safari só diz por onde vai a página de 100 em 100 ms. Num rodapé curto, com um impulso forte, a primeira notícia já
  // vinha do ressalto, tarde demais para ele ler. Por isso conta-se com a pressa do dedo, em px por ms: se o rodapé lá chega antes da notícia seguinte,
  // a cor entra já. Se afinal a página parar antes, sai. Logo depois de levantar o dedo vale a pressa dele: as primeiras notícias ainda vêm atrasadas
  function corre(v) { pressa = Math.max(0, Math.min(v, 12)); ver(); clearTimeout(calma); calma = setTimeout(function () { pressa = 0; if (!toques) dedo = false; ver(); }, 200); }
  addEventListener('scroll', function () {
    var t = performance.now(), v = (scrollY - onde) / Math.max(16, Math.min(t - quando, 100));
    onde = scrollY; quando = t;
    if (dedo && v) corre(t - largou < 200 ? Math.max(v, impulso) : v); else ver();
  }, { passive: true });
  if (cedo) ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (nome, i) {
    addEventListener(nome, function (e) {
      var a;
      if (i < 1) { toques = []; dedo = true; impulso = 0; }
      if (i < 2) { toques = (toques || []).concat([[e.timeStamp, e.touches[0].screenY]]).slice(-4); return; }
      a = toques; toques = null; largou = performance.now();
      if (i < 3 && a && a[1]) impulso = (a[0][1] - a[a.length - 1][1]) / Math.max(16, e.timeStamp - a[0][0]);
      dedo = impulso > .3; // um toque num link não é impulso: o salto que se segue é da própria página
      if (dedo) corre(impulso);
    }, { passive: true });
  });
  // acabou de sair o que estava fixo por cima (a barra de compra, o aviso dos cookies): a tira torna a entrar, para o Safari a ler
  addEventListener('transitionend', function (e) {
    if (posta && e.target.nodeType === 1 && getComputedStyle(e.target).position === 'fixed') { por(''); tira.getBoundingClientRect(); por(cor()); }
  });
})();
/* ——— fim da assinatura-r-digital ——— */
