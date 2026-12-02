/* =====================================================================
   CONFIGURACIÓN ÚNICA DE LA LANDING DE PORTABILIDAD BITEL
   Todo lo que cambia entre campañas vive aquí. Lo que está entre
   [corchetes] es PLACEHOLDER: reemplázalo antes de publicar.
   ===================================================================== */
window.LANDING_CONFIG = {
  marca: 'Bitel',
  distribuidor: 'VELTARIS CONTAC CENTER E.I.R.L.',   // aparece como "Distribuidor autorizado de Bitel"

  /* ---------- Medición (Google Ads) ----------
     modo 'gtag': carga gtag.js con el ID de Google Ads (AW-XXXXXXXXXX).
     modo 'gtm' : carga Google Tag Manager (GTM-XXXXXXX) y solo empuja
                  eventos al dataLayer; las conversiones se configuran en GTM.
     Mientras el ID siga con corchetes no se carga ningún script. */
  tracking: {
    modo: 'gtm',
    id: 'GTM-W9JPSV6K',    // contenedor de GTM (el snippet también está en el <head> de cada página)
    conversiones: {
      lead: '[AW-XXXXXXXXXX/ETIQUETA_LEAD]',          // principal: se dispara en gracias.html
      envioFormulario: '[AW-XXXXXXXXXX/ETIQUETA_FORM]', // secundaria
      whatsapp: '[AW-XXXXXXXXXX/ETIQUETA_WHATSAPP]',    // secundaria
      llamada: '[AW-XXXXXXXXXX/ETIQUETA_LLAMADA]'       // secundaria
    }
  },

  /* ---------- Envío del formulario ----------
     POST con JSON al endpoint. Con el placeholder, el envío se simula y se
     redirige a gracias (el lead NO se guarda en ningún lado).
     Destino: CRM Veltaris, módulo WhatsApp (guarda en VELWA_WEB_LEADS y se ve
     en WhatsApp > Leads web).
       producción: 'https://crm.veltaris.pe/WHATSAPP/recibir_lead.php'
       local:      'http://127.0.0.1:8000/WHATSAPP/recibir_lead.php'
     El dominio de esta landing debe estar en VELWA_LEADS_ORIGENES del .env del CRM. */
  formulario: {
    endpoint: 'https://crm.veltaris.pe/WHATSAPP/recibir_lead.php',
    paginaGracias: 'gracias.html'
  },

  /* ---------- Contacto ----------
     ATENCIÓN: llamadas (…787) y WhatsApp (…707) son números DISTINTOS
     que solo difieren en dos dígitos. Nunca mezclarlos.
     El generador (_herramientas/generar_html.py) lee estos valores para
     escribir los href de respaldo sin JS: si los cambias, vuelve a generar. */
  contacto: {
    telefono: '939 730 787',              // LLAMADAS: texto visible
    telefonoLink: '+51939730787',         // LLAMADAS: formato E.164 para tel:
    whatsapp: '51939730707',              // WHATSAPP: solo dígitos, con 51, sin "+"
    whatsappTexto: '939 730 707',         // WHATSAPP: texto visible
    whatsappMensaje: 'Hola, quiero portarme a Bitel con mi mismo número.',
    whatsappPrefijo: '(AS1) ', // va delante de todo mensaje de WhatsApp para identificar que viene de esta web
    horarioAtencion: 'De 9 a.m. a 6 p.m.',  // texto informativo del horario de atención
    // El número del header solo se muestra en este horario (hora de Lima, 24 h).
    horarioLlamadas: { desde: 9, hasta: 18 },
    // Página de gracias, dentro del horario de llamadas: "Te llamamos en menos de N minutos".
    minutosLlamada: 5,
    // Los botones y enlaces de WhatsApp solo se muestran en este horario (hora de Lima, 24 h).
    horarioWhatsApp: { desde: 9, hasta: 18 }
  },

  /* ---------- Vigencia de las promociones ----------
     Se muestra junto al precio del hero y bajo los planes. Actualízala cada mes
     según las bases de bitel.com.pe; déjala vacía ('') para ocultarla. */
  vigencia: 'Promoción válida hasta el 31 de diciembre de 2026',

  /* ---------- Sorteo de Bitel (aniversario 12 años) ----------
     Bases: aniversario.bitel.com.pe ("Condiciones y restricciones generales").
     Participan las líneas postpago (la porta entra). Chances según lo que paga al mes:
     menos de S/ 49.90 = 2 chances; S/ 49.90 o más = 10. Participación hasta el 24/12/2026.
     Último auto: 26/12/2026. Celulares: 4, 11, 18 y 26 de diciembre.
     hasta: después de esta fecha (hora de Lima) el banner vuelve al normal y se quitan
     las chances de las tarjetas. Se apaga el 22/12 porque la porta tarda 24 a 72 h hábiles
     y la línea tiene que estar activa antes del 24. */
  sorteo: {
    hasta: '2026-12-22T23:59:59-05:00',
    etiqueta: 'Sorteo Bitel · 26 de diciembre',
    titulo: 'Pásate a Bitel y participa por un *Geely Coolray 0 km*',
    detalle: 'Además, 3 celulares 5G cada viernes',
    bases: 'Participan las líneas postpago activas hasta el 24/12. Bases en bitel.com.pe.',
    basesUrl: 'https://aniversario.bitel.com.pe/',
    imagen: 'assets/img/sorteo-geely-coolray.webp',
    alt: 'Geely Coolray 0 km, el auto del sorteo de Bitel',
    umbral10: 49.90   // desde este pago mensual, 10 chances; debajo, 2
  },

  /* ---------- Precio "desde" (barra promo de escritorio) ---------- */
  desde: '39.90',

  /* ---------- Plan del banner principal (hero) ----------
     Clave de "planes". Con ?plan=<clave> en la URL del anuncio se muestra ese plan.
     Conviene uno con promo: el precio tachado frente al precio a pagar convierte mejor. */
  destacado: 'ilimitado-69',

  /* ---------- Banners del hero (slides 2 y 3) ----------
     El slide 1 es el hero con el titular dinámico. Precio, GB y meses
     salen del plan indicado en "plan". Entre *asteriscos* va en amarillo.
     imagen: vertical ~380x540 WebP. Reemplazar por fotos propias. */
  banners: [
    { plan: 'ilimitado-79', etiqueta: '50% de descuento',
      titulo: 'Ilimitado 79.90 a *mitad de precio*',
      subtitulo: 'Internet, llamadas y SMS ilimitados con TV360 incluido.',
      imagen: 'assets/img/portabilidad-persona.webp', alt: 'Hombre con audífonos sonriendo mientras usa su celular' },
    { plan: 'ilimitado-105', etiqueta: '50% de descuento',
      titulo: 'Ilimitado 105.90 a *mitad de precio*',
      subtitulo: 'Datos 5G ilimitados x 12 meses con tu mismo número. Sujeto a cobertura 5G.',
      imagen: 'assets/img/hero-persona.webp', alt: 'Mujer sonriendo mientras usa su celular' }
  ],

  /* ---------- Textos legales de los modales ----------
     Cada elemento es un párrafo. PLACEHOLDER: reemplazar por los textos
     reales de las promociones vigentes y del consentimiento del distribuidor. */
  legal: {
    terminos: [
      'Precios en soles, incluyen IGV. Planes válidos a nivel nacional, sujetos a la cobertura de Bitel.',
      'Las promociones, precios, gigas y plazos corresponden a la oferta de portabilidad publicada por Bitel y están sujetos a su vigencia, al canal de contratación y a evaluación. El asesor te confirmará la promoción aplicable antes de contratar.',
      'Los planes Ilimitado 39.90 a 69.90 incluyen 500 SMS; desde el Ilimitado 79.90, SMS ilimitados. Al agotarse los GB en alta velocidad, sigues navegando con internet ilimitado a 0.512 Mbps de bajada.',
      '5G ilimitado gratis: al acabar los GB del plan sigues navegando sin límite solo en zona con cobertura 5G, con un celular 5G y la red 5G activada. Lo tienen las líneas que pagan desde S/ 39.90 al mes (S/ 39.90: 6 meses; de S/ 49.90 a S/ 99.80: 12 meses). Fuera de zona 5G se usan los GB del plan.',
      'Sorteo del aniversario de Bitel: participan las líneas postpago activas hasta el 24/12/2026. Pagando menos de S/ 49.90 al mes obtienes 2 chances; desde S/ 49.90, 10 chances. Organiza Viettel Perú S.A.C. (Bitel); bases en aniversario.bitel.com.pe.',
      'Perderás la promoción si migras a un plan menor o a prepago, si portas a otro operador o si tu línea se suspende por falta de pago.',
      'Requisitos: ser titular de la línea, validación biométrica, 2 meses o más con tu operador actual y no tener deudas vencidas con él.',
      'Términos completos en portabilidadbitel.pe/terminos.html.'
    ],
    consentimiento: [
      'Al marcar esta casilla autorizas a VELTARIS CONTAC CENTER E.I.R.L. (RUC 20615173992), distribuidor autorizado de Bitel, a usar tu número de celular y tu DNI o RUC para enviarte ofertas, promociones y novedades de productos y servicios Bitel por llamada, SMS o WhatsApp.',
      'Esta autorización es opcional y no condiciona tu solicitud de portabilidad. Puedes revocarla en cualquier momento llamando al 939 730 787 o escribiendo por WhatsApp al 939 730 707.',
      'Tus datos se tratan conforme a la Ley N.º 29733 y a nuestra Política de privacidad (portabilidadbitel.pe/privacidad.html).'
    ]
  },

  /* ---------- Titular dinámico (concordancia con el anuncio) ----------
     ?plan=<clave> usa el titular de ese plan y lo preselecciona.
     ?titulo=<texto> reemplaza el titular (máx. 80 caracteres).
     Entre *asteriscos* va el tramo resaltado en amarillo. */
  titulares: {
    porDefecto: 'Paga *la mitad* y quédate con tu mismo número',
    porPlan: {
      'ilimitado-39': 'Todo ilimitado a *S/ 39.90* con tu mismo número',
      'ilimitado-55': '185 GB a *mitad de precio*',
      'ilimitado-69': '220 GB a *mitad de precio*',
      'ilimitado-79': 'Internet ilimitado a *mitad de precio*',
      'ilimitado-99': '300 GB + 5G ilimitado a *mitad de precio*',
      'ilimitado-105': '350 GB + 5G ilimitado a *mitad de precio*'
    }
  },

  /* ---------- Planes ----------
     DATOS de la web oficial bitel.com.pe/planes/control/ilimitado (consultada el 24/10/2026).
     ORDEN = prioridad de venta definida por el distribuidor.
     Planes revisados en la web de Bitel el 25/11/2026.
     Vuelve a verificar antes de cada campaña (las promos de octubre vencen el 31/10/2026).
     OJO: en anuncios Bitel muestra S/ 34.95 y S/ 27.95; en su web, S/ 34.90 y S/ 27.90.
     Aquí va lo de la web.
     gb: lo grande de la tarjeta ('220 GB' o 'Ilimitados').
     gbDetalle: línea bajo lo grande. datosExtra: segunda línea (opcional).
     sms: '500 SMS' si no son ilimitados (si se omite: "Internet, llamadas y SMS ilimitados").
     promo: precio promocional y meses; null si no hay promoción.
     etiqueta: 'Recomendado' o 'Más vendido' marca la tarjeta destacada; 'Mejor valor', banderita magenta.
     bono: motivo corto que va en la etiqueta amarilla junto al nombre; otro texto va en la etiqueta amarilla.
     beneficios: [{ icono, nombre, detalle }] con íconos de assets/icons.svg.
     apps: redes ilimitadas (whatsapp, facebook, instagram, spotify, tiktok, youtube). */
  /* Revisado el 02/12/2026 en bitel.com.pe/planes/control/ilimitado y en sus bases legales.
     Comunicación simple: una sola cifra grande (GB o "Ilimitados"), una línea que explica
     qué pasa con los datos y "porQue": lo que este plan da frente a los otros.
     cincoG: texto del beneficio 5G ilimitado gratis. Según las bases de "Promoción Datos 5G"
     (dic. 2026) depende de lo que el cliente paga al mes: S/ 39.90 = 6 meses;
     S/ 49.90 a 99.80 = 12 meses. Los que pagan menos de S/ 39.90 (55.90 y 69.90 con promo) no lo tienen.
     El 79.90 ya tiene datos ilimitados en 4G y 5G por 12 meses (promo "Porta Ilimitado 79.90"). */
  planes: [
    { clave: 'ilimitado-69', nombre: 'Ilimitado 69.90', gb: '220 GB', gbDetalle: 'en alta velocidad', datosExtra: 'Al acabarlos sigues navegando, a menor velocidad', sms: '500 SMS',
      precio: '69.90', promo: { precio: '34.90', meses: 12 }, etiqueta: 'Recomendado', cincoG: '',
      porQue: '220 GB a mitad de precio todo un año',
      beneficios: [ { icono: 'television-simple', nombre: 'TV360', detalle: 'x 6 meses' }, { icono: 'gift', nombre: 'Spotify', detalle: '15 GB x 6 meses' } ],
      apps: ['facebook', 'instagram', 'spotify'] },
    { clave: 'ilimitado-79', nombre: 'Ilimitado 79.90', gb: 'Ilimitados', gbDetalle: 'datos en alta velocidad x 12 meses', datosExtra: 'Desde el mes 13: 250 GB',
      precio: '79.90', promo: { precio: '39.90', meses: 12 }, etiqueta: 'Mejor valor', cincoG: '',
      porQue: 'Por S/ 5 más que el 69.90: datos sin límite y SMS ilimitados',
      beneficios: [ { icono: 'television-simple', nombre: 'TV360', detalle: 'x 6 meses' }, { icono: 'gift', nombre: 'Spotify', detalle: '20 GB x 6 meses' } ],
      apps: ['facebook', 'instagram', 'spotify'] },
    { clave: 'ilimitado-55', nombre: 'Ilimitado 55.90', gb: '185 GB', gbDetalle: 'en alta velocidad', datosExtra: '125 GB del plan + 60 GB extra por portabilidad', sms: '500 SMS',
      precio: '55.90', promo: { precio: '27.90', meses: 6 }, etiqueta: '', cincoG: '',
      porQue: 'El más económico: S/ 27.90 los primeros 6 meses',
      beneficios: [ { icono: 'television-simple', nombre: 'TV360', detalle: 'x 6 meses' }, { icono: 'gift', nombre: 'Spotify', detalle: '15 GB x 6 meses' } ],
      apps: ['whatsapp', 'facebook', 'instagram', 'spotify'] },
    { clave: 'ilimitado-105', nombre: 'Ilimitado 105.90', gb: '350 GB', gbDetalle: 'en alta velocidad', datosExtra: 'Al acabarlos, sigues sin límite en zona 5G',
      precio: '105.90', promo: { precio: '52.90', meses: 12 }, etiqueta: '', cincoG: 'x 12 meses',
      porQue: 'El que más GB trae, con SMS ilimitados y 10 chances en el sorteo',
      beneficios: [ { icono: 'television-simple', nombre: 'TV360', detalle: 'x 6 meses' }, { icono: 'gift', nombre: 'Spotify', detalle: '20 GB x 6 meses' } ],
      apps: ['facebook', 'instagram', 'spotify'] },
    { clave: 'ilimitado-39', nombre: 'Ilimitado 39.90', gb: '110 GB', gbDetalle: 'en alta velocidad', datosExtra: '45 GB del plan + 65 GB extra por portabilidad', sms: '500 SMS',
      precio: '39.90', promo: null, etiqueta: '', cincoG: 'x 6 meses',
      porQue: 'Precio fijo: siempre S/ 39.90, sin subidas',
      beneficios: [ { icono: 'television-simple', nombre: 'TV360', detalle: 'x 6 meses' }, { icono: 'gift', nombre: 'Spotify', detalle: '10 GB x 6 meses' } ],
      apps: ['whatsapp', 'facebook', 'instagram', 'spotify'] },
    { clave: 'ilimitado-99', nombre: 'Ilimitado 99.90', gb: '300 GB', gbDetalle: 'en alta velocidad', datosExtra: 'Al acabarlos, sigues sin límite en zona 5G',
      precio: '99.90', promo: { precio: '49.90', meses: 12 }, etiqueta: '', cincoG: 'x 12 meses',
      porQue: '300 GB, SMS ilimitados y 10 chances en el sorteo',
      beneficios: [ { icono: 'television-simple', nombre: 'TV360', detalle: 'x 6 meses' } ],
      apps: ['facebook', 'instagram'] }
  ],

  /* ---------- Libro de reclamaciones ----------
     URL de la app web de Apps Script (ver _apps-script/libro-reclamaciones.gs).
     Con el placeholder, el formulario avisa que el envío no está disponible. */
  libro: {
    endpoint: 'https://script.google.com/macros/s/AKfycbxgb0nwYoIrbHmg39nfJD91PwURa7hP0M3TPi1raZrsE9bBYa96HfFPZzP1dmpqfHrW3g/exec'
  },

  // Operadores de origen (Bitel no va: es el destino).
  operadores: ['Claro', 'Movistar', 'Entel', 'Otro']
};
