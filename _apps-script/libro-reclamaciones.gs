/**
 * Portabilidad Bitel (Veltaris) - Libro de Reclamaciones virtual
 * Cada hoja de reclamacion queda como una fila en esta hoja de Google Sheets
 * (registro y seguimiento), se genera un PDF y se envia por correo
 * al distribuidor y al consumidor (copia de su hoja de reclamacion).
 *
 * Pasos: Extensiones > Apps Script, pegar este codigo, ejecutar "configurar"
 * una vez (acepta los permisos) e Implementar > Nueva implementacion > App web
 * (Ejecutar como: yo / Quien tiene acceso: cualquier persona).
 */

// Correo que recibe los reclamos (vacío = la cuenta de Google dueña del script).
var CORREO_DESTINO = 'jhuamed@gmail.com';
var NOMBRE_NEGOCIO = 'Veltaris - Portabilidad Bitel';
var NOMBRE_HOJA = 'Reclamos';
var PLAZO_DIAS_HABILES = 15;
var PROVEEDOR = {
  razon: 'VELTARIS CONTAC CENTER E.I.R.L.',
  ruc: '20615173992',
  direccion: 'CAL. CARLOS GONZALES CANDAMO NRO 203 DPTO 405 - SAN MIGUEL - LIMA'
};
var ENCABEZADOS = [
  'N°', 'Fecha de registro', 'Tipo', 'Estado', 'Fecha limite de respuesta', 'Fecha de respuesta', 'Respuesta dada',
  'Nombres', 'Apellidos', 'Tipo de documento', 'N° de documento', 'Correo', 'Telefono', 'Direccion',
  'Respuesta por', 'Menor de edad', 'Apoderado (nombre)', 'Apoderado (documento)',
  'Bien contratado', 'N° de linea', 'Monto reclamado', 'Descripcion del bien',
  'Detalle', 'Pedido del consumidor', 'Pagina'
];

function configurar() {
  obtenerHoja_();
  MailApp.getRemainingDailyQuota();
  Logger.log('Listo. Hoja creada y permisos concedidos.');
}

function doGet() {
  return responder_({ ok: true, mensaje: 'Libro de Reclamaciones Portabilidad Bitel activo' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse(e.postData.contents);
    if (d.web_site) return responder_({ ok: true }); // trampa anti-spam

    var c = {
      nombres: limpiar_(d.nombres, 100), apellidos: limpiar_(d.apellidos, 100),
      tipoDoc: limpiar_(d.tipo_doc, 20), numDoc: limpiar_(d.num_doc, 20),
      respuesta: limpiar_(d.tipo_respuesta, 30), email: limpiar_(d.email, 160),
      direccion: limpiar_(d.direccion, 250), telefono: limpiar_(d.telefono, 30),
      menor: d.menor === 'Si' ? 'Si' : 'No',
      apoNombre: limpiar_(d.apoderado_nombre, 120), apoDoc: limpiar_(d.apoderado_doc, 30),
      bien: limpiar_(d.bien, 20), pedidoNum: limpiar_(d.pedido_num, 40), monto: limpiar_(d.monto, 30),
      descripcion: limpiar_(d.descripcion, 600),
      tipo: d.tipo === 'Queja' ? 'Queja' : 'Reclamo',
      detalle: limpiar_(d.detalle, 3000), pedido: limpiar_(d.pedido, 2000),
      pagina: limpiar_(d.pagina, 300)
    };
    var falta = !c.nombres || !c.apellidos || !c.tipoDoc || !c.numDoc || !c.email || !c.direccion ||
      !c.bien || !c.detalle || !c.pedido || !/^\S+@\S+\.\S+$/.test(c.email);
    if (falta || d.acepta !== true) return responder_({ ok: false, error: 'datos incompletos' });

    var hoja = obtenerHoja_();
    var ahora = new Date();
    var props = PropertiesService.getScriptProperties();
    var anio = ahora.getFullYear();
    var clave = 'correlativo_' + anio;
    var n = Number(props.getProperty(clave) || 0) + 1;
    props.setProperty(clave, String(n));
    var numero = ('000000000' + n).slice(-9) + '-' + anio + '-WEB';
    var limite = sumarDiasHabiles_(ahora, PLAZO_DIAS_HABILES);
    var tz = Session.getScriptTimeZone();
    var fechaTxt = Utilities.formatDate(ahora, tz, 'dd/MM/yyyy HH:mm');
    var limiteTxt = Utilities.formatDate(limite, tz, 'dd/MM/yyyy');

    hoja.appendRow([
      numero, ahora, c.tipo, 'Pendiente', limite, '', '',
      c.nombres, c.apellidos, c.tipoDoc, c.numDoc, c.email, c.telefono, c.direccion,
      c.respuesta, c.menor, c.apoNombre, c.apoDoc,
      c.bien, c.pedidoNum, c.monto, c.descripcion,
      c.detalle, c.pedido, c.pagina
    ]);

    var pdf = generarPdf_(numero, fechaTxt, limiteTxt, c);
    var resumen =
      'Hoja de Reclamacion N° ' + numero + '\n' +
      'Fecha: ' + fechaTxt + '\n' +
      'Tipo: ' + c.tipo + '\n' +
      'Consumidor: ' + c.nombres + ' ' + c.apellidos + ' (' + c.tipoDoc + ' ' + c.numDoc + ')\n' +
      'Correo: ' + c.email + (c.telefono ? ' | Tel: ' + c.telefono : '') + '\n' +
      'Direccion: ' + c.direccion + '\n' +
      'Respuesta por: ' + c.respuesta + '\n' +
      (c.menor === 'Si' ? 'Menor de edad. Apoderado: ' + c.apoNombre + ' (' + c.apoDoc + ')\n' : '') +
      'Bien contratado: ' + c.bien + (c.pedidoNum ? ' | Linea: ' + c.pedidoNum : '') + (c.monto ? ' | Monto: ' + c.monto : '') + '\n' +
      'Descripcion: ' + c.descripcion + '\n\n' +
      'DETALLE:\n' + c.detalle + '\n\nPEDIDO DEL CONSUMIDOR:\n' + c.pedido + '\n';

    // Aviso interno al distribuidor (responder a este correo escribe directo al cliente)
    MailApp.sendEmail({
      to: correoDestino_(), replyTo: c.email, name: NOMBRE_NEGOCIO + ' - Libro de Reclamaciones',
      subject: 'NUEVO ' + c.tipo.toUpperCase() + ' ' + numero + ' - responder antes del ' + limiteTxt,
      body: resumen + '\nPlazo de respuesta (' + PLAZO_DIAS_HABILES + ' dias habiles): ' + limiteTxt +
        '\nRegistro: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
      attachments: [pdf]
    });
    // Copia al consumidor
    MailApp.sendEmail({
      to: c.email, replyTo: correoDestino_(), name: NOMBRE_NEGOCIO,
      subject: 'Copia de tu Hoja de Reclamacion N° ' + numero + ' - ' + NOMBRE_NEGOCIO,
      body: 'Hola ' + c.nombres + ',\n\nHemos recibido tu ' + c.tipo.toLowerCase() + ' y registramos la Hoja de Reclamacion N° ' + numero +
        '. Adjuntamos una copia en PDF.\n\nTe responderemos por ' + c.respuesta.toLowerCase() + ' en un plazo no mayor a ' + PLAZO_DIAS_HABILES +
        ' dias habiles (hasta el ' + limiteTxt + ').\n\nSi necesitas agregar informacion, responde a este correo.\n\n' +
        NOMBRE_NEGOCIO + ' - ' + PROVEEDOR.razon + '\nRUC ' + PROVEEDOR.ruc + '\n' + PROVEEDOR.direccion,
      attachments: [pdf]
    });
    return responder_({ ok: true, numero: numero });
  } catch (err) {
    return responder_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function generarPdf_(numero, fechaTxt, limiteTxt, c) {
  var h = function (s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>'); };
  var fila = function (k, v) { return '<tr><td style="width:34%;font-weight:bold;background:#f2f2f2;border:1px solid #bbb;padding:5px">' + k + '</td><td style="border:1px solid #bbb;padding:5px">' + h(v) + '</td></tr>'; };
  var html = '<html><body style="font-family:Arial,sans-serif;font-size:11px;color:#111">' +
    '<h2 style="text-align:center;margin:0">HOJA DE RECLAMACION</h2>' +
    '<p style="text-align:center;margin:2px 0 10px">Libro de Reclamaciones virtual - Codigo de Proteccion y Defensa del Consumidor</p>' +
    '<table style="width:100%;border-collapse:collapse">' + fila('N°', numero) + fila('Fecha de registro', fechaTxt) +
    fila('Proveedor', PROVEEDOR.razon) + fila('RUC', PROVEEDOR.ruc) + fila('Direccion', PROVEEDOR.direccion) + '</table>' +
    '<h3>1. Identificacion del consumidor reclamante</h3><table style="width:100%;border-collapse:collapse">' +
    fila('Nombres y apellidos', c.nombres + ' ' + c.apellidos) + fila('Documento', c.tipoDoc + ' ' + c.numDoc) +
    fila('Correo', c.email) + fila('Telefono', c.telefono) + fila('Domicilio', c.direccion) + fila('Respuesta por', c.respuesta) +
    fila('Menor de edad', c.menor) + (c.menor === 'Si' ? fila('Padre/madre/tutor', c.apoNombre + ' - ' + c.apoDoc) : '') + '</table>' +
    '<h3>2. Identificacion del bien contratado</h3><table style="width:100%;border-collapse:collapse">' +
    fila('Bien', c.bien) + fila('N° de linea', c.pedidoNum) + fila('Monto reclamado', c.monto) + fila('Descripcion', c.descripcion) + '</table>' +
    '<h3>3. Detalle de la reclamacion y pedido del consumidor</h3><table style="width:100%;border-collapse:collapse">' +
    fila('Tipo', c.tipo) + fila('Detalle', c.detalle) + fila('Pedido del consumidor', c.pedido) + '</table>' +
    '<p style="margin-top:10px"><b>Reclamo:</b> disconformidad relacionada a los productos o servicios. <b>Queja:</b> disconformidad no relacionada a los productos o servicios; o malestar o descontento respecto a la atencion al publico.</p>' +
    '<p>La formulacion del reclamo no impide acudir a otras vias de solucion de controversias ni es requisito previo para interponer una denuncia ante el INDECOPI. El proveedor debe dar respuesta en un plazo no mayor a ' + PLAZO_DIAS_HABILES + ' dias habiles (hasta el ' + limiteTxt + ').</p>' +
    '</body></html>';
  return Utilities.newBlob(html, 'text/html', 'x.html').getAs('application/pdf').setName('Hoja-de-Reclamacion-' + numero + '.pdf');
}

// Suma dias habiles (lunes a viernes). No descuenta feriados.
function sumarDiasHabiles_(desde, dias) {
  var f = new Date(desde.getTime());
  while (dias > 0) {
    f.setDate(f.getDate() + 1);
    var w = f.getDay();
    if (w !== 0 && w !== 6) dias--;
  }
  return f;
}

function obtenerHoja_() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var hoja = libro.getSheetByName(NOMBRE_HOJA) || libro.insertSheet(NOMBRE_HOJA);
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(ENCABEZADOS);
    hoja.getRange(1, 1, 1, ENCABEZADOS.length).setFontWeight('bold').setBackground('#03558B').setFontColor('#FFF200');
    hoja.setFrozenRows(1);
    hoja.getRange('B:B').setNumberFormat('dd/MM/yyyy HH:mm');
    hoja.getRange('E:F').setNumberFormat('dd/MM/yyyy');
  }
  return hoja;
}

function limpiar_(v, max) {
  v = (v === undefined || v === null) ? '' : String(v).trim();
  if (/^[=@]/.test(v) || /^[+\-](?![\d\s]+$)/.test(v)) v = "'" + v;
  return v.slice(0, max);
}

function responder_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function correoDestino_() {
  return CORREO_DESTINO || Session.getEffectiveUser().getEmail();
}
