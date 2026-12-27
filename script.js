/* ============ Luca Gráfico — script ============ */
(function () {
  'use strict';

  /* ---- CONFIGURACIÓN: cambiá estos valores ---- */
  var CONFIG = {
    email: 'tuemail@ejemplo.com',   // tu email real
    formEndpoint: ''                // URL de Formspree, ej: 'https://formspree.io/f/xxxxxxxx' (ver README)
  };

  /* ---- Email ---- */
  document.querySelectorAll('[data-email]').forEach(function (el) {
    el.textContent = CONFIG.email;
    el.setAttribute('href', 'mailto:' + CONFIG.email);
  });

  /* ---- Año del footer ---- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---- Animaciones de entrada ---- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- Botón flotante: aparece al salir del inicio y se oculta en el contacto ---- */
  var floatCta = document.getElementById('float-cta');
  var hero = document.getElementById('inicio');
  var contact = document.getElementById('contacto');
  if (floatCta && hero && contact && 'IntersectionObserver' in window) {
    var heroVisible = true, contactVisible = false;
    var update = function () {
      floatCta.classList.toggle('show', !heroVisible && !contactVisible);
    };
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; update(); }, { threshold: 0.1 }).observe(hero);
    new IntersectionObserver(function (e) { contactVisible = e[0].isIntersecting; update(); }, { threshold: 0.1 }).observe(contact);
  }

  /* ---- Formulario ---- */
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');
  if (!form) return;

  function setStatus(msg, isError) {
    status.textContent = msg;
    status.classList.toggle('error', !!isError);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);

    if (data.get('empresa')) return; // anti-spam

    var nombre = (data.get('nombre') || '').trim();
    var email = (data.get('email') || '').trim();
    var mensaje = (data.get('mensaje') || '').trim();
    if (!nombre || !email || !mensaje) {
      setStatus('Completá tu nombre, tu email y el mensaje.', true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('Revisá el email, parece que le falta algo.', true);
      return;
    }

    var interes = data.get('interes') || '';

    if (CONFIG.formEndpoint) {
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      setStatus('Enviando…');
      fetch(CONFIG.formEndpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      }).then(function (r) {
        if (!r.ok) throw new Error('error');
        form.reset();
        setStatus('¡Listo! Recibí tu mensaje, te respondo pronto.');
      }).catch(function () {
        setStatus('No se pudo enviar. Escribime directo a ' + CONFIG.email, true);
      }).then(function () {
        btn.disabled = false;
      });
    } else {
      // Sin servicio de formulario configurado: abre el correo con el mensaje armado
      var subject = encodeURIComponent('Proyecto: ' + interes);
      var body = encodeURIComponent(
        'Hola Luca, soy ' + nombre + ' (' + email + ').\n\nMe interesa: ' + interes + '\n\n' + mensaje
      );
      window.location.href = 'mailto:' + CONFIG.email + '?subject=' + subject + '&body=' + body;
      setStatus('Se abrió tu app de correo con el mensaje listo para enviar.');
    }
  });
})();
