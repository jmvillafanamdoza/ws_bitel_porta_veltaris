/* Libro de reclamaciones virtual: valida el formulario y lo envía al Apps Script
   (config.libro.endpoint), que registra la hoja en Google Sheets, asigna el número,
   genera el PDF y manda una copia al consumidor y otra al distribuidor. */
(function () {
  'use strict';
  var f = document.getElementById('lr-form');
  if (!f) return;
  var C = window.LANDING_CONFIG || {};
  var ENDPOINT = (C.libro && C.libro.endpoint) || '';
  var q = function (s) { return f.querySelector(s); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var d = new Date();
  document.getElementById('lr-fecha').textContent = pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());

  var apo = document.getElementById('lr-apo');
  Array.prototype.forEach.call(f.querySelectorAll('input[name=menor]'), function (r) {
    r.addEventListener('change', function () { apo.hidden = q('input[name=menor]:checked').value !== 'Si'; });
  });

  function val(n) { var el = q('[name=' + n + ']'); return el ? (el.value || '').trim() : ''; }
  function marcar(el, mal) { el.setAttribute('aria-invalid', mal ? 'true' : 'false'); return mal; }

  var CAMPOS = ['nombres', 'apellidos', 'tipo_doc', 'num_doc', 'tipo_respuesta', 'email', 'direccion', 'telefono',
    'apoderado_nombre', 'apoderado_doc', 'bien', 'pedido_num', 'monto', 'descripcion', 'tipo', 'detalle', 'pedido', 'web_site'];

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var aviso = document.getElementById('lr-aviso');
    aviso.hidden = true;
    var req = ['nombres', 'apellidos', 'tipo_doc', 'num_doc', 'tipo_respuesta', 'email', 'direccion', 'bien', 'tipo', 'detalle', 'pedido'];
    if (q('input[name=menor]:checked').value === 'Si') req.push('apoderado_nombre', 'apoderado_doc');
    var malos = 0;
    req.forEach(function (n) { if (marcar(q('[name=' + n + ']'), !val(n))) malos++; });
    if (!malos && marcar(q('[name=email]'), !/^\S+@\S+\.\S+$/.test(val('email')))) malos++;
    var acepta = document.getElementById('lr-acepta');
    if (!acepta.checked) malos++;
    if (malos) {
      aviso.textContent = !acepta.checked && malos === 1
        ? 'Debes aceptar los Términos y condiciones y la Política de privacidad.'
        : 'Revisa los campos marcados en rojo y vuelve a intentar.';
      aviso.hidden = false;
      var primero = f.querySelector('[aria-invalid=true]');
      if (primero) { primero.scrollIntoView({ block: 'center', behavior: 'smooth' }); primero.focus({ preventScroll: true }); }
      return;
    }
    if (!/^https:\/\//.test(ENDPOINT)) {
      aviso.textContent = 'El envío en línea no está disponible en este momento. Escríbenos por WhatsApp al ' + ((C.contacto && C.contacto.whatsappTexto) || '') + ' para registrar tu reclamo.';
      aviso.hidden = false;
      return;
    }
    var data = { acepta: true, pagina: location.href };
    CAMPOS.forEach(function (n) { data[n] = val(n); });
    data.menor = q('input[name=menor]:checked').value;
    var btn = document.getElementById('lr-enviar');
    btn.disabled = true; btn.textContent = 'Enviando...';
    // text/plain evita el preflight CORS; Apps Script lee el cuerpo como texto.
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) throw new Error(j.error || 'error');
        q('.lr-campos').hidden = true;
        document.getElementById('lr-oktipo').textContent = data.tipo.toLowerCase();
        document.getElementById('lr-num').textContent = 'N.º ' + j.numero;
        document.getElementById('lr-okmail').textContent = data.email;
        document.getElementById('lr-ok').hidden = false;
        f.scrollIntoView({ behavior: 'smooth', block: 'start' });
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Enviar';
        aviso.textContent = 'No pudimos enviar tu hoja. Intenta de nuevo en unos minutos o escríbenos por WhatsApp al ' + ((C.contacto && C.contacto.whatsappTexto) || '') + '.';
        aviso.hidden = false;
      });
  });
})();
