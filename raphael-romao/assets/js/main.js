/* Raphael Romão Advocacia — comportamento da página.
   Configurações (WhatsApp, telefone, IDs do Google Ads) ficam em config.js */
(function () {
  'use strict';
  window.RR_READY = true;

  var C = window.RR_CONFIG || {};
  var conv = C.conversoes || {};
  var adsAtivo = !!C.googleAdsId && C.googleAdsId.indexOf('XXXX') === -1;
  var ga4Ativo = !!C.ga4Id && C.ga4Id.indexOf('XXXX') === -1;

  /* ---------- Armazenamento seguro (pode falhar em aba anônima) ---------- */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  /* =====================================================================
     1. GOOGLE TAG (gtag.js) + Consent Mode v2
     ===================================================================== */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500
  });
  gtag('set', 'url_passthrough', true);   // mantém o gclid na navegação mesmo sem cookies
  gtag('set', 'ads_data_redaction', true);

  function concederConsentimento() {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted'
    });
  }
  if (lsGet('rr_cookies') === 'aceito') concederConsentimento();

  var tagId = adsAtivo ? C.googleAdsId : (ga4Ativo ? C.ga4Id : '');
  if (tagId) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(tagId);
    document.head.appendChild(s);
    gtag('js', new Date());
    if (adsAtivo) gtag('config', C.googleAdsId);
    if (ga4Ativo) gtag('config', C.ga4Id);
  }

  /* Dispara uma conversão. tipo = whatsapp | formulario | telefone | obrigado */
  function registrarConversao(tipo, dados) {
    dados = dados || {};
    var evento = { event: 'rr_' + tipo };
    for (var k in dados) evento[k] = dados[k];
    window.dataLayer.push(evento);               // útil se um dia usar Google Tag Manager

    var sendTo = conv[tipo];
    if (adsAtivo && sendTo) gtag('event', 'conversion', { send_to: sendTo });
    if (ga4Ativo) gtag('event', 'generate_lead', { method: tipo });
    if (!adsAtivo) console.info('[Modo teste] conversão "' + tipo + '" →', sendTo || '(sem rótulo)', dados);
  }
  window.rrRegistrarConversao = registrarConversao;

  /* =====================================================================
     2. ORIGEM DO LEAD (UTMs + gclid)
     ===================================================================== */
  var CHAVES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid'];
  var origem = {};
  try { origem = JSON.parse(ssGet('rr_origem') || '{}') || {}; } catch (e) { origem = {}; }
  (function capturar() {
    var p = new URLSearchParams(location.search);
    var novo = {}, achou = false;
    CHAVES.forEach(function (k) { var v = p.get(k); if (v) { novo[k] = v.slice(0, 200); achou = true; } });
    if (achou) { origem = novo; ssSet('rr_origem', JSON.stringify(origem)); }
  })();

  function textoOrigem() {
    if (!C.incluirOrigemNaMensagem) return '';
    var partes = [origem.utm_source, origem.utm_medium, origem.utm_campaign].filter(Boolean);
    var clique = origem.gclid || origem.gbraid || origem.wbraid;
    var linha = '';
    if (partes.length) linha = 'Origem: ' + partes.join(' / ');
    else if (clique) linha = 'Origem: Google Ads';
    if (linha && origem.utm_term) linha += ' · termo: ' + origem.utm_term;
    if (C.incluirGclidNaMensagem && clique) linha += (linha ? '\n' : '') + 'Ref: ' + clique;
    return linha;
  }

  /* Preenche campos ocultos do formulário */
  var form = document.getElementById('form-contato');
  if (form) {
    CHAVES.forEach(function (k) {
      var el = form.querySelector('input[name="' + k + '"]');
      if (el && origem[k]) el.value = origem[k];
    });
  }

  /* =====================================================================
     3. LINKS DE WHATSAPP E TELEFONE
     ===================================================================== */
  function linkWhatsApp(assunto, corpo) {
    var msg = (C.mensagemPadrao || 'Olá! Vim pelo site e gostaria de falar sobre {assunto}.')
      .replace('{assunto}', assunto || 'meu caso');
    if (corpo) msg += '\n\n' + corpo;
    var o = textoOrigem();
    if (o) msg += '\n\n' + o;
    return 'https://wa.me/' + (C.whatsapp || '') + '?text=' + encodeURIComponent(msg);
  }

  function formatarFone(intl) {
    var d = String(intl || '').replace(/\D/g, '').replace(/^55/, '');
    if (d.length === 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    if (d.length === 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return intl || '';
  }

  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = linkWhatsApp(a.getAttribute('data-assunto'));
  });
  document.querySelectorAll('a[data-tel]').forEach(function (a) {
    if (C.telefone) a.href = 'tel:' + C.telefone;
  });
  document.querySelectorAll('[data-fone="whatsapp"]').forEach(function (el) { el.textContent = formatarFone(C.whatsapp); });
  document.querySelectorAll('[data-fone="telefone"]').forEach(function (el) { el.textContent = formatarFone(C.telefone); });

  /* Conversões por clique (delegação: vale para qualquer botão, inclusive novos) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('wa.me/') !== -1 || href.indexOf('api.whatsapp.com') !== -1) {
      registrarConversao('whatsapp', { local: a.getAttribute('data-wa') || 'link' });
    } else if (href.indexOf('tel:') === 0) {
      registrarConversao('telefone', { local: a.getAttribute('data-tel') || 'link' });
    }
  });

  /* =====================================================================
     4. FORMULÁRIO → WHATSAPP (sem backend)
     ===================================================================== */
  if (form) {
    var fone = form.querySelector('#f-whats');
    fone.addEventListener('input', function () {
      var d = fone.value.replace(/\D/g, '').slice(0, 11);
      var f = d;
      if (d.length > 2) f = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 7) f = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length === 11 ? 7 : 6) + '-' + d.slice(d.length === 11 ? 7 : 6);
      fone.value = f;
    });

    function erro(campo, idErro, msg) {
      var el = document.getElementById(idErro);
      campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (el) el.textContent = msg || '';
      return !msg;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = form.querySelector('#f-nome');
      var tipo = form.querySelector('#f-tipo');
      var msg = form.querySelector('#f-msg');
      var digitos = fone.value.replace(/\D/g, '');

      var ok = true;
      ok = erro(nome, 'e-nome', nome.value.trim().length < 2 ? 'Informe seu nome.' : '') && ok;
      ok = erro(fone, 'e-whats', (digitos.length < 10 || digitos.length > 11) ? 'Informe um WhatsApp com DDD.' : '') && ok;
      ok = erro(tipo, 'e-tipo', !tipo.value ? 'Selecione o tipo de caso.' : '') && ok;
      if (!ok) { var inv = form.querySelector('[aria-invalid="true"]'); if (inv) inv.focus(); return; }

      var corpo = 'Nome: ' + nome.value.trim() + '\nWhatsApp: ' + fone.value.trim();
      if (msg.value.trim()) corpo += '\nMensagem: ' + msg.value.trim();
      var url = linkWhatsApp(tipo.value.toLowerCase(), corpo);
      ssSet('rr_ultimo_wa', url);

      registrarConversao('formulario', { tipo_caso: tipo.value });

      // sem 'noopener' aqui: com ele o navegador devolve null mesmo quando a aba abre
      var janela = window.open(url, '_blank');
      if (!janela) { location.href = url; return; }        // pop-up bloqueado: abre na mesma aba
      try { janela.opener = null; } catch (err) {}
      if (C.redirecionarParaObrigado) setTimeout(function () { location.href = 'obrigado.html'; }, 400);
    });
  }

  /* Página de obrigado: conversão alternativa + botão reabrir WhatsApp */
  if (document.body.getAttribute('data-page') === 'obrigado') {
    if (conv.obrigado) registrarConversao('obrigado');
    var reabrir = document.getElementById('reabrir-wa');
    var ultimo = ssGet('rr_ultimo_wa');
    if (reabrir && ultimo) reabrir.href = ultimo;
  }

  /* =====================================================================
     5. BANNER DE COOKIES (LGPD)
     ===================================================================== */
  var banner = document.getElementById('cookie');
  function abrirBanner() {
    if (!banner) return;
    banner.classList.add('is-open');
    document.body.classList.add('has-cookie');
    document.documentElement.style.setProperty('--cookie-h', (banner.offsetHeight + 28) + 'px');
  }
  function fecharBanner() {
    if (!banner) return;
    banner.classList.remove('is-open');
    document.body.classList.remove('has-cookie');
  }
  if (banner) {
    if (!lsGet('rr_cookies') || location.hash === '#cookies') abrirBanner();
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cookie]');
      if (!b) return;
      var escolha = b.getAttribute('data-cookie');
      lsSet('rr_cookies', escolha);
      if (escolha === 'aceito') concederConsentimento();
      else gtag('consent', 'update', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
      fecharBanner();
    });
  }
  var abrirCookies = document.getElementById('abrir-cookies');
  if (abrirCookies) abrirCookies.addEventListener('click', abrirBanner);

  /* =====================================================================
     6. INTERFACE: header, animações, ano
     ===================================================================== */
  var header = document.querySelector('.header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var itens = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    itens.forEach(function (el) { io.observe(el); });
  } else {
    itens.forEach(function (el) { el.classList.add('is-in'); });
  }

  var ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();
})();
