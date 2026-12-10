(function () {
'use strict';

// ---------- icons (24 px grid, drawn with strokes) ----------
var P = {
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.3M19.2 12h2.3M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  cloud: '<path d="M7 18.5h10.2a4.3 4.3 0 0 0 .6-8.6A6 6 0 0 0 6.4 11 3.8 3.8 0 0 0 7 18.5z"/>',
  partly: '<path d="M8.5 4.2v1.4M3.4 9.2h1.4M4.9 5.6l1 1M12.1 5.6l-1 1"/><path d="M5.6 11.2a3.4 3.4 0 0 1 6.2-2.6"/><path d="M8.6 19.5h9a3.7 3.7 0 0 0 .5-7.4 5.1 5.1 0 0 0-9.8 1.3 3.1 3.1 0 0 0 .3 6.1z"/>',
  rain: '<path d="M7 15.5h10.2a4.3 4.3 0 0 0 .6-8.6A6 6 0 0 0 6.4 8 3.8 3.8 0 0 0 7 15.5z"/><path d="M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5"/>',
  snow: '<path d="M7 14.5h10.2a4.3 4.3 0 0 0 .6-8.6A6 6 0 0 0 6.4 7 3.8 3.8 0 0 0 7 14.5z"/><path d="M8 18h.01M12 19.5h.01M16 18h.01M10 21.5h.01M14 21.5h.01"/>',
  fog: '<path d="M4 9h16M3 13h18M5 17h14"/>',
  storm: '<path d="M7 15h10.2a4.3 4.3 0 0 0 .6-8.6A6 6 0 0 0 6.4 7.5 3.8 3.8 0 0 0 7 15z"/><path d="M12.5 14.5l-2 3.5h3l-2 3.5"/>',
  wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8"/>',
  bolt: '<path d="M13 2.5L4.5 13.5H11l-1 8 8.5-11H12z"/>',
  battery: '<rect x="2.5" y="7" width="17" height="10" rx="2"/><path d="M21.5 10.5v3M6 10.5v3M9.5 10.5v3M13 10.5v3"/>',
  wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.5a9 9 0 0 1 12.4 0M9.2 16a4 4 0 0 1 5.6 0"/><path d="M12 19.5h.01"/>',
  thermo: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 16v-5"/>',
  home: '<path d="M3.5 11L12 4l8.5 7M6 9v11h12V9"/>',
  leaf: '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19l7-7"/>',
  power: '<path d="M12 3v8M7 6.3a7.5 7.5 0 1 0 10 0"/>',
  drop: '<path d="M12 3.5s6 6.6 6 10.5a6 6 0 0 1-12 0c0-3.9 6-10.5 6-10.5z"/>',
  car: '<path d="M4 16.5V12l2-5h12l2 5v4.5M4 16.5h16M6.5 19.5v-3M17.5 19.5v-3"/><path d="M7.5 13h.01M16.5 13h.01"/>',
  dot: '<circle cx="12" cy="12" r="3"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  blinds: '<rect x="4" y="3.5" width="16" height="17" rx="1.5"/><path d="M4 8h16M4 12.5h16M12 12.5v4"/>',
  fan: '<circle cx="12" cy="12" r="1.6"/><path d="M12 10.4c-.6-3.8.4-6.4 3-6.4 2.5 0 2.9 3.3-1.4 6.6M13.6 12c3.8-.6 6.4.4 6.4 3 0 2.5-3.3 2.9-6.6-1.4M12 13.6c.6 3.8-.4 6.4-3 6.4-2.5 0-2.9-3.3 1.4-6.6M10.4 12c-3.8.6-6.4-.4-6.4-3 0-2.5 3.3-2.9 6.6 1.4"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="1.6"/><path d="M8.5 20.5h7"/>',
  // inputs: thin line drawings, chosen from the device's CEC name
  antenna: '<rect x="3" y="6.5" width="18" height="11.5" rx="2"/><path d="M8.5 21h7M9 2.5l3 3.5 3-3.5"/>',
  hdmi: '<path d="M4.5 9h15v3l-2 3h-11l-2-3z"/><path d="M8 15v2.5h8V15"/>',
  console: '<path d="M7 8h10a4 4 0 0 1 4 4l.6 4.2a2.3 2.3 0 0 1-4 1.8L15.5 16h-7l-2.1 2a2.3 2.3 0 0 1-4-1.8L3 12a4 4 0 0 1 4-4z"/><path d="M7.5 10.5v3M6 12h3M15.5 11h.01M17.5 13h.01"/>',
  stream: '<rect x="4" y="13" width="16" height="6" rx="2"/><path d="M8.5 9.5a5 5 0 0 1 7 0M6 7a8.5 8.5 0 0 1 12 0"/>',
  audio: '<rect x="2" y="10" width="20" height="5" rx="2.5"/><path d="M6 12.5h.01M10 12.5h.01M14 12.5h.01M18 12.5h.01"/>',
  disc: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  speaker: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.8 7.8 0 0 1 0 10.8"/>',
  headphones: '<path d="M4 17v-4a8 8 0 0 1 16 0v4"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.5"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  pc: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>'
};
function devIcon(i) {
  if (i.family === 'tv') return 'antenna';
  var n = (i.name || '').toLowerCase();
  if (!n) return 'hdmi';
  if (/playstation|ps[345]|xbox|nintendo|switch|console|game/.test(n)) return 'console';
  if (/chromecast|fire|apple ?tv|shield|roku|google tv|android|onn|mi box|tim ?box|sky|decoder|stream|media ?player|box\b/.test(n)) return 'stream';
  if (/sonos|soundbar|bose|denon|yamaha|marantz|onkyo|audio|hw-|lg s\d/.test(n)) return 'audio';
  if (/blu-?ray|dvd|bd/.test(n)) return 'disc';
  if (/pc|computer|laptop|mac|steam/.test(n)) return 'pc';
  return 'hdmi';
}
function icon(name, extra) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + (P[name] || P.dot) + '</svg>';
}
// Words: English, or the TV's language when there is a list for it.
var LANG = String(navigator.language || 'en').slice(0, 2).toLowerCase();
var T = {
  en: {
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    date: function (d, T) { return T.days[d.getDay()] + ', ' + T.months[d.getMonth()] + ' ' + d.getDate(); },
    wx: { 'clear-night': 'Clear', sunny: 'Sunny', partlycloudy: 'Partly cloudy', cloudy: 'Cloudy', rainy: 'Rain', pouring: 'Heavy rain', snowy: 'Snow', 'snowy-rainy': 'Sleet',
      hail: 'Hail', fog: 'Fog', lightning: 'Thunderstorm', 'lightning-rainy': 'Thunderstorm', windy: 'Windy', 'windy-variant': 'Windy', exceptional: 'Warning' },
    apps: 'Apps', all: 'All', tv: 'TV', allApps: 'All apps', visible: function (a, b) { return a + ' of ' + b + ' shown'; }, inputs: 'Inputs', on: 'Devices on HDMI ',
    live: 'Live TV', connected: 'Connected', nothing: 'Nothing connected', inUse: 'In use', home: 'Home', hold: 'Hold OK to adjust',
    adjust: 'left / right (or CH −/+) to adjust · OK or Back when done', setup: 'Set up in Vetro', cant: 'Cannot open it: ', weather: 'Weather: ',
    open: 'Open', move: 'Move', remove: 'Remove from Home', add: 'Add to Home', uninstall: 'Uninstall',
    sure: function (n) { return 'Uninstall ' + n + '?'; }, yes: 'Uninstall', cancel: 'Cancel', moving: 'left / right to move · OK to keep it here · Back to cancel',
    added: function (n) { return n + ' added to Home'; }, removed: function (n) { return n + ' removed from Home'; }, removing: function (n) { return 'Uninstalling ' + n + '…'; },
    gone: function (n) { return n + ' uninstalled'; }, failed: 'It did not work: ',
    audio: 'Audio', aTitle: 'Sound output', aOut: { tv: 'TV speakers', arc: 'Soundbar / receiver (HDMI ARC)', tvarc: 'TV + soundbar (HDMI)', opt: 'Optical', tvopt: 'TV + optical' }, aPaired: 'paired',
    aHelp: '↑ ↓ choose · OK switches · Back closes', aRead: 'Asking the TV…', aSwitch: 'Switching…', aConn: function (n) { return 'Connecting to ' + n + '…'; }, aNo: 'The TV refused: ',
    settings: 'Settings', sHelp: '↑ ↓ choose · ← → change · Back closes',
    sMore: 'Home Assistant, the place and the entities: on the Home page inside Vetro', sDl: 'Downloading the wallpapers…',
    S: { style: 'Style', set: 'Wallpaper', drift: 'Slow drift', crossfade: 'Fade between times of day', darkening: 'Darkening', wsrc: 'Weather', unit: 'Units',
      labels: 'Names under icons', live: 'TV tile', audio: 'Audio tile', inputs: 'Inputs row', connectedOnly: 'Only connected inputs', ha: 'Home cards', idle: 'Dim after' },
    V: { glass: 'Glass', minimal: 'Minimal', hearth: 'Hearth', landscape: 'Landscape', abstract: 'Abstract', own: 'Your pictures', none: 'None', internet: 'Internet', ha: 'Home Assistant', off: 'Off',
      yes: 'On', no: 'Off', never: 'Never', min: ' min' },
    allHelp: '<b>Hold OK</b> on an app to <b>add it to Home</b> or <b>uninstall it</b> (when the TV allows it); on Home, to <b>move</b> or <b>remove</b> it · <i></i> already on Home'
  },
  it: {
    days: ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'],
    months: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
    date: function (d, T) { return T.days[d.getDay()] + ' ' + d.getDate() + ' ' + T.months[d.getMonth()]; },
    wx: { 'clear-night': 'Sereno', sunny: 'Soleggiato', partlycloudy: 'Poco nuvoloso', cloudy: 'Nuvoloso', rainy: 'Pioggia', pouring: 'Rovesci', snowy: 'Neve', 'snowy-rainy': 'Pioggia e neve',
      hail: 'Grandine', fog: 'Nebbia', lightning: 'Temporale', 'lightning-rainy': 'Temporale', windy: 'Vento', 'windy-variant': 'Vento', exceptional: 'Allerta' },
    apps: 'App', all: 'Tutte', tv: 'TV', allApps: 'Tutte le app', visible: function (a, b) { return a + ' di ' + b + ' visibili'; }, inputs: 'Ingressi', on: 'Dispositivi su HDMI ',
    live: 'TV in diretta', connected: 'Collegato', nothing: 'Niente collegato', inUse: 'In uso', home: 'Casa', hold: 'Tieni premuto OK per regolare',
    adjust: 'sinistra / destra (o CH −/+) per regolare · OK o Indietro per finire', setup: 'Da configurare in Vetro', cant: 'Non si apre: ', weather: 'Meteo: ',
    open: 'Apri', move: 'Sposta', remove: 'Togli dalla Home', add: 'Aggiungi alla Home', uninstall: 'Disinstalla',
    sure: function (n) { return 'Disinstallare ' + n + '?'; }, yes: 'Disinstalla', cancel: 'Annulla', moving: 'sinistra / destra per spostare · OK per lasciarla qui · Indietro per annullare',
    added: function (n) { return n + ' aggiunta alla Home'; }, removed: function (n) { return n + ' tolta dalla Home'; }, removing: function (n) { return 'Disinstallo ' + n + '…'; },
    gone: function (n) { return n + ' disinstallata'; }, failed: 'Non è riuscito: ',
    audio: 'Audio', aTitle: 'Uscita audio', aOut: { tv: 'Altoparlanti TV', arc: 'Soundbar / ricevitore (HDMI ARC)', tvarc: 'TV + soundbar (HDMI)', opt: 'Ottico', tvopt: 'TV + ottico' }, aPaired: 'accoppiato',
    aHelp: '↑ ↓ scegli · OK cambia · Indietro chiude', aRead: 'Chiedo alla TV…', aSwitch: 'Cambio uscita…', aConn: function (n) { return 'Mi collego a ' + n + '…'; }, aNo: 'La TV ha rifiutato: ',
    settings: 'Impostazioni', sHelp: '↑ ↓ scegli · ← → cambia · Indietro chiude',
    sMore: 'Home Assistant, città ed entità: nella pagina Home dentro Vetro', sDl: 'Scarico gli sfondi…',
    S: { style: 'Stile', set: 'Sfondo', drift: 'Movimento lento', crossfade: 'Dissolvenza tra le fasce', darkening: 'Oscuramento', wsrc: 'Meteo', unit: 'Unità',
      labels: 'Nomi sotto le icone', live: 'Casella TV', audio: 'Casella Audio', inputs: 'Riga Ingressi', connectedOnly: 'Solo ingressi collegati', ha: 'Card Casa', idle: 'Riposo dopo' },
    V: { glass: 'Glass', minimal: 'Minimal', hearth: 'Hearth', landscape: 'Paesaggio', abstract: 'Astratto', own: 'Le tue foto', none: 'Nessuno', internet: 'Internet', ha: 'Home Assistant', off: 'Spento',
      yes: 'Sì', no: 'No', never: 'Mai', min: ' min' },
    allHelp: '<b>Tieni premuto OK</b> su un\'app per <b>aggiungerla alla Home</b> o <b>disinstallarla</b> (se la TV lo permette); sulla Home, per <b>spostarla</b> o <b>toglierla</b> · <i></i> già nella Home'
  }  ,
  es: {
    days: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    date: function (d, T) { return T.days[d.getDay()] + ', ' + d.getDate() + ' de ' + T.months[d.getMonth()]; },
    wx: { 'clear-night': 'Despejado', sunny: 'Soleado', partlycloudy: 'Parcialmente nublado', cloudy: 'Nublado', rainy: 'Lluvia', pouring: 'Chubascos', snowy: 'Nieve', 'snowy-rainy': 'Aguanieve',
      hail: 'Granizo', fog: 'Niebla', lightning: 'Tormenta', 'lightning-rainy': 'Tormenta', windy: 'Viento', 'windy-variant': 'Viento', exceptional: 'Alerta' },
    apps: 'Apps', all: 'Todas', tv: 'TV', allApps: 'Todas las apps', visible: function (a, b) { return a + ' de ' + b + ' visibles'; }, inputs: 'Entradas', on: 'Dispositivos en HDMI ',
    live: 'TV en directo', connected: 'Conectado', nothing: 'Nada conectado', inUse: 'En uso', home: 'Casa', hold: 'Mantén pulsado OK para ajustar',
    adjust: 'izquierda / derecha (o CH −/+) para ajustar · OK o Atrás para terminar', setup: 'Configurar en Vetro', cant: 'No se puede abrir: ', weather: 'Tiempo: ',
    open: 'Abrir', move: 'Mover', remove: 'Quitar de Inicio', add: 'Añadir a Inicio', uninstall: 'Desinstalar',
    sure: function (n) { return '¿Desinstalar ' + n + '?'; }, yes: 'Desinstalar', cancel: 'Cancelar', moving: 'izquierda / derecha para mover · OK para dejarla aquí · Atrás para cancelar',
    added: function (n) { return n + ' añadida a Inicio'; }, removed: function (n) { return n + ' quitada de Inicio'; }, removing: function (n) { return 'Desinstalando ' + n + '…'; },
    gone: function (n) { return n + ' desinstalada'; }, failed: 'No ha funcionado: ',
    audio: 'Audio', aTitle: 'Salida de sonido', aOut: { tv: 'Altavoces del TV', arc: 'Barra de sonido / receptor (HDMI ARC)', tvarc: 'TV + barra de sonido (HDMI)', opt: 'Óptica', tvopt: 'TV + óptica' }, aPaired: 'emparejado',
    aHelp: '↑ ↓ elegir · OK cambia · Atrás cierra', aRead: 'Preguntando al TV…', aSwitch: 'Cambiando…', aConn: function (n) { return 'Conectando con ' + n + '…'; }, aNo: 'El TV lo ha rechazado: ',
    settings: 'Ajustes', sHelp: '↑ ↓ elegir · ← → cambiar · Atrás cierra',
    sMore: 'Home Assistant, la ciudad y las entidades: en la página Home dentro de Vetro', sDl: 'Descargando los fondos…',
    S: { style: 'Estilo', set: 'Fondo', drift: 'Movimiento lento', crossfade: 'Fundido entre franjas', darkening: 'Oscurecimiento', wsrc: 'Tiempo', unit: 'Unidades',
      labels: 'Nombres bajo los iconos', live: 'Casilla TV', audio: 'Casilla Audio', inputs: 'Fila de entradas', connectedOnly: 'Solo entradas conectadas', ha: 'Tarjetas de casa', idle: 'Reposo tras' },
    V: { glass: 'Glass', minimal: 'Minimal', hearth: 'Hearth', landscape: 'Paisaje', abstract: 'Abstracto', own: 'Tus fotos', none: 'Ninguno', internet: 'Internet', ha: 'Home Assistant', off: 'Apagado',
      yes: 'Sí', no: 'No', never: 'Nunca', min: ' min' },
    allHelp: '<b>Mantén pulsado OK</b> en una app para <b>añadirla a Inicio</b> o <b>desinstalarla</b> (si la TV lo permite); en Inicio, para <b>moverla</b> o <b>quitarla</b> · <i></i> ya en Inicio'
  },
  fr: {
    days: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
    months: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    date: function (d, T) { return T.days[d.getDay()] + ' ' + d.getDate() + ' ' + T.months[d.getMonth()]; },
    wx: { 'clear-night': 'Dégagé', sunny: 'Ensoleillé', partlycloudy: 'Partiellement nuageux', cloudy: 'Nuageux', rainy: 'Pluie', pouring: 'Averses', snowy: 'Neige', 'snowy-rainy': 'Pluie et neige',
      hail: 'Grêle', fog: 'Brouillard', lightning: 'Orage', 'lightning-rainy': 'Orage', windy: 'Vent', 'windy-variant': 'Vent', exceptional: 'Alerte' },
    apps: 'Applis', all: 'Toutes', tv: 'TV', allApps: 'Toutes les applis', visible: function (a, b) { return a + ' sur ' + b + ' affichées'; }, inputs: 'Entrées', on: 'Appareils sur HDMI ',
    live: 'TV en direct', connected: 'Connecté', nothing: 'Rien de connecté', inUse: 'En cours', home: 'Maison', hold: 'Maintenez OK pour régler',
    adjust: 'gauche / droite (ou CH −/+) pour régler · OK ou Retour pour finir', setup: 'À configurer dans Vetro', cant: 'Impossible d\'ouvrir : ', weather: 'Météo : ',
    open: 'Ouvrir', move: 'Déplacer', remove: 'Retirer de l\'accueil', add: 'Ajouter à l\'accueil', uninstall: 'Désinstaller',
    sure: function (n) { return 'Désinstaller ' + n + ' ?'; }, yes: 'Désinstaller', cancel: 'Annuler', moving: 'gauche / droite pour déplacer · OK pour la laisser ici · Retour pour annuler',
    added: function (n) { return n + ' ajoutée à l\'accueil'; }, removed: function (n) { return n + ' retirée de l\'accueil'; }, removing: function (n) { return 'Désinstallation de ' + n + '…'; },
    gone: function (n) { return n + ' désinstallée'; }, failed: 'Ça n\'a pas marché : ',
    audio: 'Audio', aTitle: 'Sortie son', aOut: { tv: 'Haut-parleurs TV', arc: 'Barre de son / ampli (HDMI ARC)', tvarc: 'TV + barre de son (HDMI)', opt: 'Optique', tvopt: 'TV + optique' }, aPaired: 'appairé',
    aHelp: '↑ ↓ choisir · OK change · Retour ferme', aRead: 'Je demande à la TV…', aSwitch: 'Changement…', aConn: function (n) { return 'Connexion à ' + n + '…'; }, aNo: 'La TV a refusé : ',
    settings: 'Réglages', sHelp: '↑ ↓ choisir · ← → modifier · Retour ferme',
    sMore: 'Home Assistant, la ville et les entités : sur la page Home dans Vetro', sDl: 'Téléchargement des fonds…',
    S: { style: 'Style', set: 'Fond d\'écran', drift: 'Mouvement lent', crossfade: 'Fondu entre les moments', darkening: 'Assombrissement', wsrc: 'Météo', unit: 'Unités',
      labels: 'Noms sous les icônes', live: 'Case TV', audio: 'Case Audio', inputs: 'Ligne Entrées', connectedOnly: 'Entrées connectées seulement', ha: 'Cartes maison', idle: 'Veille après' },
    V: { glass: 'Glass', minimal: 'Minimal', hearth: 'Hearth', landscape: 'Paysage', abstract: 'Abstrait', own: 'Vos photos', none: 'Aucun', internet: 'Internet', ha: 'Home Assistant', off: 'Désactivée',
      yes: 'Oui', no: 'Non', never: 'Jamais', min: ' min' },
    allHelp: '<b>Maintenez OK</b> sur une appli pour l\'<b>ajouter à l\'accueil</b> ou la <b>désinstaller</b> (si la TV le permet) ; sur l\'accueil, pour la <b>déplacer</b> ou la <b>retirer</b> · <i></i> déjà sur l\'accueil'
  },
  pt: {
    days: ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'],
    months: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
    date: function (d, T) { return T.days[d.getDay()] + ', ' + d.getDate() + ' de ' + T.months[d.getMonth()]; },
    wx: { 'clear-night': 'Limpo', sunny: 'Ensolarado', partlycloudy: 'Parcialmente nublado', cloudy: 'Nublado', rainy: 'Chuva', pouring: 'Aguaceiros', snowy: 'Neve', 'snowy-rainy': 'Chuva e neve',
      hail: 'Granizo', fog: 'Nevoeiro', lightning: 'Trovoada', 'lightning-rainy': 'Trovoada', windy: 'Vento', 'windy-variant': 'Vento', exceptional: 'Alerta' },
    apps: 'Apps', all: 'Todas', tv: 'TV', allApps: 'Todas as apps', visible: function (a, b) { return a + ' de ' + b + ' visíveis'; }, inputs: 'Entradas', on: 'Dispositivos em HDMI ',
    live: 'TV ao vivo', connected: 'Ligado', nothing: 'Nada ligado', inUse: 'Em uso', home: 'Casa', hold: 'Mantenha OK premido para ajustar',
    adjust: 'esquerda / direita (ou CH −/+) para ajustar · OK ou Voltar para terminar', setup: 'Configurar no Vetro', cant: 'Não abre: ', weather: 'Tempo: ',
    open: 'Abrir', move: 'Mover', remove: 'Tirar do Início', add: 'Adicionar ao Início', uninstall: 'Desinstalar',
    sure: function (n) { return 'Desinstalar ' + n + '?'; }, yes: 'Desinstalar', cancel: 'Cancelar', moving: 'esquerda / direita para mover · OK para a deixar aqui · Voltar para cancelar',
    added: function (n) { return n + ' adicionada ao Início'; }, removed: function (n) { return n + ' tirada do Início'; }, removing: function (n) { return 'A desinstalar ' + n + '…'; },
    gone: function (n) { return n + ' desinstalada'; }, failed: 'Não funcionou: ',
    audio: 'Áudio', aTitle: 'Saída de som', aOut: { tv: 'Altifalantes da TV', arc: 'Barra de som / recetor (HDMI ARC)', tvarc: 'TV + barra de som (HDMI)', opt: 'Ótica', tvopt: 'TV + ótica' }, aPaired: 'emparelhado',
    aHelp: '↑ ↓ escolher · OK muda · Voltar fecha', aRead: 'A perguntar à TV…', aSwitch: 'A mudar…', aConn: function (n) { return 'A ligar a ' + n + '…'; }, aNo: 'A TV recusou: ',
    settings: 'Definições', sHelp: '↑ ↓ escolher · ← → mudar · Voltar fecha',
    sMore: 'Home Assistant, a cidade e as entidades: na página Home dentro do Vetro', sDl: 'A transferir os fundos…',
    S: { style: 'Estilo', set: 'Fundo', drift: 'Movimento lento', crossfade: 'Transição entre períodos', darkening: 'Escurecimento', wsrc: 'Tempo', unit: 'Unidades',
      labels: 'Nomes sob os ícones', live: 'Mosaico TV', audio: 'Mosaico Áudio', inputs: 'Linha de entradas', connectedOnly: 'Só entradas ligadas', ha: 'Cartões da casa', idle: 'Repouso após' },
    V: { glass: 'Glass', minimal: 'Minimal', hearth: 'Hearth', landscape: 'Paisagem', abstract: 'Abstrato', own: 'As suas fotos', none: 'Nenhum', internet: 'Internet', ha: 'Home Assistant', off: 'Desligado',
      yes: 'Sim', no: 'Não', never: 'Nunca', min: ' min' },
    allHelp: '<b>Mantenha OK premido</b> numa app para a <b>adicionar ao Início</b> ou <b>desinstalar</b> (se a TV o permitir); no Início, para a <b>mover</b> ou <b>tirar</b> · <i></i> já no Início'
  },
  de: {
    days: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
    months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
    date: function (d, T) { return T.days[d.getDay()] + ', ' + d.getDate() + '. ' + T.months[d.getMonth()]; },
    wx: { 'clear-night': 'Klar', sunny: 'Sonnig', partlycloudy: 'Leicht bewölkt', cloudy: 'Bewölkt', rainy: 'Regen', pouring: 'Starkregen', snowy: 'Schnee', 'snowy-rainy': 'Schneeregen',
      hail: 'Hagel', fog: 'Nebel', lightning: 'Gewitter', 'lightning-rainy': 'Gewitter', windy: 'Windig', 'windy-variant': 'Windig', exceptional: 'Warnung' },
    apps: 'Apps', all: 'Alle', tv: 'TV', allApps: 'Alle Apps', visible: function (a, b) { return a + ' von ' + b + ' sichtbar'; }, inputs: 'Eingänge', on: 'Geräte an HDMI ',
    live: 'Live-TV', connected: 'Verbunden', nothing: 'Nichts verbunden', inUse: 'Aktiv', home: 'Zuhause', hold: 'OK gedrückt halten zum Einstellen',
    adjust: 'links / rechts (oder CH −/+) zum Einstellen · OK oder Zurück zum Beenden', setup: 'In Vetro einrichten', cant: 'Lässt sich nicht öffnen: ', weather: 'Wetter: ',
    open: 'Öffnen', move: 'Verschieben', remove: 'Vom Home entfernen', add: 'Zum Home hinzufügen', uninstall: 'Deinstallieren',
    sure: function (n) { return n + ' deinstallieren?'; }, yes: 'Deinstallieren', cancel: 'Abbrechen', moving: 'links / rechts zum Verschieben · OK lässt sie hier · Zurück bricht ab',
    added: function (n) { return n + ' zum Home hinzugefügt'; }, removed: function (n) { return n + ' vom Home entfernt'; }, removing: function (n) { return n + ' wird deinstalliert…'; },
    gone: function (n) { return n + ' deinstalliert'; }, failed: 'Hat nicht geklappt: ',
    audio: 'Audio', aTitle: 'Tonausgabe', aOut: { tv: 'TV-Lautsprecher', arc: 'Soundbar / Receiver (HDMI ARC)', tvarc: 'TV + Soundbar (HDMI)', opt: 'Optisch', tvopt: 'TV + optisch' }, aPaired: 'gekoppelt',
    aHelp: '↑ ↓ wählen · OK wechselt · Zurück schließt', aRead: 'Frage den Fernseher…', aSwitch: 'Wechsle…', aConn: function (n) { return 'Verbinde mit ' + n + '…'; }, aNo: 'Der Fernseher hat abgelehnt: ',
    settings: 'Einstellungen', sHelp: '↑ ↓ wählen · ← → ändern · Zurück schließt',
    sMore: 'Home Assistant, Ort und Entitäten: auf der Home-Seite in Vetro', sDl: 'Hintergründe werden geladen…',
    S: { style: 'Stil', set: 'Hintergrund', drift: 'Langsame Bewegung', crossfade: 'Überblenden der Tageszeiten', darkening: 'Abdunkeln', wsrc: 'Wetter', unit: 'Einheit',
      labels: 'Namen unter Symbolen', live: 'TV-Kachel', audio: 'Audio-Kachel', inputs: 'Zeile Eingänge', connectedOnly: 'Nur verbundene Eingänge', ha: 'Smart-Home-Karten', idle: 'Ruhe nach' },
    V: { glass: 'Glass', minimal: 'Minimal', hearth: 'Hearth', landscape: 'Landschaft', abstract: 'Abstrakt', own: 'Eigene Bilder', none: 'Keiner', internet: 'Internet', ha: 'Home Assistant', off: 'Aus',
      yes: 'Ein', no: 'Aus', never: 'Nie', min: ' Min.' },
    allHelp: '<b>OK gedrückt halten</b>: App <b>zum Home hinzufügen</b> oder <b>deinstallieren</b> (wenn der TV es erlaubt); auf dem Home <b>verschieben</b> oder <b>entfernen</b> · <i></i> schon auf dem Home'
  }
};
var L = T[LANG] || T.en;
var WXI = { 'clear-night': 'moon', sunny: 'sun', partlycloudy: 'partly', cloudy: 'cloud', rainy: 'rain', pouring: 'rain', snowy: 'snow', 'snowy-rainy': 'snow', hail: 'snow',
  fog: 'fog', lightning: 'storm', 'lightning-rainy': 'storm', windy: 'wind', 'windy-variant': 'wind', exceptional: 'dot' };
var CARD_ICON = { light: 'bulb', cover: 'blinds', climate: 'thermo', switch: 'power', input_boolean: 'power', fan: 'fan', lock: 'lock', scene: 'play', script: 'play' };

function $(id) { return document.getElementById(id); }
// CSP on Tizen 9 refuses inline handlers and style attributes: widths and icon fallbacks are set from here.
function afterRender(root) {
  var bars = root.querySelectorAll('.bar i[data-w]');
  for (var i = 0; i < bars.length; i++) bars[i].style.width = bars[i].getAttribute('data-w') + '%';
  var imgs = root.querySelectorAll('.ic img');
  for (var j = 0; j < imgs.length; j++) if (!imgs[j].dataset.hooked) { imgs[j].dataset.hooked = '1'; imgs[j].addEventListener('error', function () { this.parentNode.innerHTML = icon('tv'); }); }
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function api(path, body) {
  var o = body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {};
  return fetch(path, o).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status)); return d; }); });
}

// ---------- scale the 1920x1080 stage to the window ----------
var SCALE = 1;
function fit() {
  var s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  SCALE = s;
  $('stage').style.transform = 'scale(' + s + ')';
}
window.addEventListener('resize', fit); fit();

// ---------- state ----------
var S = { state: null, ha: null, rows: [], focus: { row: 0, idx: [0, 0, 0] }, adjusting: false, all: null, allIdx: 0, idle: false, lastKey: Date.now(), slot: null,
  menu: null, moving: null, set: null };

// ---------- clock & date & weather ----------
function pad(n) { return (n < 10 ? '0' : '') + n; }
function tick() {
  var d = new Date();
  $('clock').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
  $('date').textContent = L.date(d, L);
  wallTick(d);
  if (!S.idle && S.state && S.state.idleMinutes > 0 && Date.now() - S.lastKey > S.state.idleMinutes * 60000) setIdle(true);
}
function renderWeather() {
  var w = S.ha && S.ha.weather;
  if (!w || w.temp == null) { $('weather').className = ''; $('wxMini').innerHTML = ''; $('credit').textContent = ''; return; }
  var c = [WXI[w.condition] || 'dot', L.wx[w.condition] || w.condition];
  $('wxIcon').innerHTML = icon(c[0], ' stroke-width="1.4"');
  $('wxTemp').textContent = String(Math.round(w.temp)) + '°';
  $('wxLine').innerHTML = (w.city ? esc(w.city) + '<i>·</i>' : '') + esc(c[1]);
  $('weather').className = 'on';
  // the minimal look's one line under the date: icon, temperature and sky (no place: it is always the same one)
  $('wxMini').innerHTML = icon(c[0], ' stroke-width="1.6"') + '<span>' + esc(String(Math.round(w.temp)) + '° · ' + c[1]) + '</span>';
  $('credit').textContent = w.credit ? L.weather + w.credit : '';
}
function renderInfo() {
  var lines = (S.ha && S.ha.info) || [];
  if (!lines.length) { $('info').className = ''; return; }
  $('info').innerHTML = lines.map(function (l) {
    return '<div class="il">' + icon(l.icon) + '<span class="l">' + esc(l.label) + '</span><span class="v">' + esc(l.value) + '</span></div>';
  }).join('');
  $('info').className = 'on';
}

// ---------- wallpaper ----------
var bgFront = 'bgA';
function slotOf(h) { return h >= 6 && h < 11 ? 'morning' : h >= 11 && h < 17 ? 'afternoon' : h >= 17 && h < 21 ? 'evening' : 'night'; }
function wallTick(d) {
  if (!S.state) return;
  var v = S.state.wallpaper.versions || {}, slot = slotOf(d.getHours());
  var key = v[slot] ? slot + '@' + v[slot] : 'none';
  if (key === S.slot) return;
  var first = S.slot === null;
  S.slot = key;
  if (key === 'none') { $('bgA').className = 'bg'; $('bgB').className = 'bg'; return; }
  var url = '/wall/' + slot + '?v=' + v[slot], img = new Image();
  img.onload = function () {
    var back = bgFront === 'bgA' ? 'bgB' : 'bgA', fade = S.state.wallpaper.crossfade && !first;
    $(back).style.backgroundImage = 'url("' + url + '")';
    $(back).className = 'bg on' + (fade ? '' : ' nofade');
    $(bgFront).className = 'bg' + (fade ? '' : ' nofade');
    bgFront = back;
  };
  img.src = url;
}
var drift = 0, driftDir = 1;
setInterval(function () {
  if (!S.state || !S.state.wallpaper.drift) return;
  drift += driftDir;
  if (drift >= 16 || drift <= 0) driftDir = -driftDir;
  $('bgA').style.transform = $('bgB').style.transform = 'translateX(' + drift + 'px)';
}, 3750);

// ---------- rows ----------
// The All apps and Settings tiles travel in the app list, so they move like the apps do.
function special(a) { return a.special === 'all' ? L.all : a.special === 'settings' ? L.settings : a.special === 'live' ? L.tv : a.special === 'audio' ? L.audio : null; }
function appTile(a, cls) {
  var sp = a.special, ic = sp === 'all' ? icon('grid') : sp === 'settings' ? icon('gear', ' stroke-width="1.4"') : sp === 'live' ? icon('antenna', ' stroke-width="1.4"') : sp === 'audio' ? icon('speaker', ' stroke-width="1.4"') : null;
  return '<div class="tile app' + cls + '" data-slug="' + esc(a.slug) + '"' + (sp === 'all' ? ' data-all="1"' : sp === 'settings' ? ' data-set="1"' : sp === 'audio' ? ' data-audio="1"' : '') + '>' +
    (ic ? '<div class="ic all">' + ic + '</div>' : '<div class="ic"><img src="/api/icon/' + encodeURIComponent(a.slug) + '"></div>') +
    '<div class="nm">' + esc(special(a) || a.label) + '</div></div>';
}
// The minimal look keeps one row: the apps, then the inputs as square tiles of their own.
function srcTile(i) {
  var off = i.family === 'hdmi' && i.connected !== true, cur = S.state.currentSource === i.sourceType;
  return '<div class="tile app src' + (off ? ' off' : '') + (cur ? ' cur' : '') + '" data-src="' + i.sourceType + '"><div class="ic all">' + icon(devIcon(i), ' stroke-width="1.4"') + '</div>' +
    '<div class="nm">' + esc(i.name || i.label) + '</div></div>';
}
function buildRows() {
  var st = S.state, html = '', rows = [], mini = st.style === 'minimal';
  var restyled = S.mini !== undefined && S.mini !== mini;   // after a change of look the focus goes back to the apps
  S.mini = mini;
  if (mini) {
    // the Home cards, when shown, sit just above the tiles (Up from the row)
    if (st.haCards) { html += '<div class="row" data-r="ha"><h2>' + L.home + '<span id="hahint">' + L.hold + '</span></h2><div class="strip"><div class="track" id="hatrack"></div></div></div>'; rows.push('ha'); }
    var tiles = (st.rows.apps ? st.apps.map(function (a) { return appTile(a, ''); }) : []).concat(st.rows.inputs ? st.inputs.map(srcTile) : []);
    if (tiles.length) { html += '<div class="row" data-r="apps"><div class="strip"><div class="track">' + tiles.join('') + '</div></div></div>'; rows.push('apps'); }
    var was = S.rows[S.focus.row];
    $('rows').innerHTML = html;
    afterRender($('rows'));
    S.rows = rows;
    S.focus.row = Math.max(0, !restyled && rows.indexOf(was) >= 0 ? rows.indexOf(was) : rows.indexOf('apps'));
    renderCards();
    return;
  }
  if (st.rows.apps && st.apps.length) {
    var shown = st.appsShown, tot = st.appsTotal;
    html += '<div class="row" data-r="apps"><h2>' + L.apps + '<span>' + (tot > shown ? L.visible(shown, tot) : '') + '</span></h2><div class="strip"><div class="track">' +
      st.apps.map(function (a) { return appTile(a, ''); }).join('') +
      '</div></div></div>';
    rows.push('apps');
  }
  if (st.rows.inputs && st.inputs.length) {
    var ports = st.inputs.filter(function (i) { return i.family === 'hdmi' && i.connected; }).map(function (i) { return (i.label || '').replace(/^HDMI\s*/i, ''); });
    var note = ports.length ? L.on + ports.join(', ') : '';
    html += '<div class="row" data-r="inputs"><h2>' + L.inputs + '<span>' + esc(note) + '</span></h2><div class="strip"><div class="track">' +
      st.inputs.map(function (i) {
        var off = i.family === 'hdmi' && i.connected !== true, cur = st.currentSource === i.sourceType;
        var title = i.name || i.label, sub = i.name ? i.label : '';
        var state = i.family === 'tv' ? L.live : (i.connected ? L.connected : L.nothing);
        return '<div class="tile dev' + (off ? ' off' : '') + (cur ? ' cur' : '') + '" data-src="' + i.sourceType + '"><div class="dh"><div class="di">' + icon(devIcon(i), ' stroke-width="1.3"') + '</div>' +
          '<div class="dt"><div class="nm">' + esc(title) + '</div>' + (sub ? '<div class="path">' + esc(sub) + '</div>' : '') + '</div></div>' +
          '<div class="st"><em>' + (cur ? L.inUse : esc(state)) + '</em><span></span></div></div>';
      }).join('') + '</div></div></div>';
    rows.push('inputs');
  }
  if (st.haCards) {
    html += '<div class="row" data-r="ha"><h2>' + L.home + '<span id="hahint">' + L.hold + '</span></h2><div class="strip"><div class="track" id="hatrack"></div></div></div>';
    rows.push('ha');
  }
  $('rows').innerHTML = html;
  afterRender($('rows'));
  S.rows = rows;
  if (S.focus.row >= rows.length) S.focus.row = 0;
  if (restyled && rows.indexOf('apps') >= 0) S.focus.row = rows.indexOf('apps');
  renderCards();
  paintFocus();
}
function cardHtml(c, i) {
  var cls = 'card ' + (CARD_ICON[c.domain] ? c.domain : 'other') + (c.on ? ' on' : '') + (c.adjustable ? ' adj' : '') + (c.state === 'unavailable' ? ' na' : '');
  var bar = c.pct != null && c.adjustable ? '<div class="bar"><i data-w="' + Math.max(0, Math.min(100, c.pct)) + '"></i></div>' : '';
  return '<div class="tile ' + cls + '" data-card="' + i + '"><div class="ci">' + icon(CARD_ICON[c.domain] || 'dot') + '</div><div class="pm"><b>−</b><b>+</b></div>' +
    '<div class="cn">' + esc(c.name) + '</div><div class="cv">' + esc(c.value) + '</div>' + (c.sub ? '<div class="cs">' + esc(c.sub) + '</div>' : '') + bar + '</div>';
}
function renderCards() {
  var t = $('hatrack');
  if (!t) return;
  var cards = (S.ha && S.ha.cards) || [];
  if (S.ha && !S.ha.configured) { t.innerHTML = '<div class="tile card other"><div class="cn">Home Assistant</div><div class="cv">' + L.setup + '</div></div>'; paintFocus(); return; }
  t.innerHTML = cards.map(cardHtml).join('');
  afterRender(t);
  paintFocus();
}

function rowEl(r) { return document.querySelector('.row[data-r="' + S.rows[r] + '"]'); }
function items(r) { var el = rowEl(r); return el ? el.querySelectorAll('.track > *') : []; }
function paintFocus() {
  var old = document.querySelectorAll('.focus');
  for (var i = 0; i < old.length; i++) old[i].classList.remove('focus', 'adjusting', 'moving');
  var nb = document.querySelectorAll('.near');
  for (var q0 = 0; q0 < nb.length; q0++) nb[q0].classList.remove('near');
  if (S.all) return;
  var rws = document.querySelectorAll('#rows .row');
  for (var q = 0; q < rws.length; q++) rws[q].classList.toggle('active', rws[q].getAttribute('data-r') === S.rows[S.focus.row]);
  var r = S.focus.row, list = items(r), rn0 = S.rows[r];
  if (!list.length) return;
  var idx = Math.min(S.focus.idx[r] || 0, list.length - 1);
  S.focus.idx[r] = idx;
  var el = list[idx];
  el.classList.add('focus');
  if (S.adjusting) el.classList.add('adjusting');
  if (S.moving && rn0 === 'apps') el.classList.add('moving');
  // the Dock's swell: the neighbours grow a little with the focused icon
  if (rn0 === 'apps' && !document.body.classList.contains('minimal')) { if (list[idx - 1]) list[idx - 1].classList.add('near'); if (list[idx + 1]) list[idx + 1].classList.add('near'); }
  // keep the focused tile in view: the track slides so the tile sits within the stage's margins
  var track = el.parentNode, x = el.offsetLeft, w = el.offsetWidth, cur = -(parseFloat(track.dataset.x) || 0);
  var edge = document.body.classList.contains('minimal') ? 72 : 112, left = edge, right = 1920 - edge, shift = cur;
  if (x - shift + w > right) shift = x + w - right;
  if (x - shift < left) shift = x - left;
  shift = Math.max(0, shift);
  track.dataset.x = -shift;
  track.style.transform = 'translateX(' + (-shift) + 'px)';
  var hint = '';
  var rn = S.rows[r];
  if (rn === 'ha') {
    var c = S.ha && S.ha.cards && S.ha.cards[idx];
    if (S.adjusting) hint = (c ? c.name + ': ' : '') + L.adjust;
  }
  if (S.moving) hint = L.moving;
  $('hint').textContent = hint;
  $('hint').className = hint ? 'on' : '';
}
// moving between rows lands on the tile nearest to the same place on screen
function nearest(fromRow, toRow) {
  var a = items(fromRow)[S.focus.idx[fromRow] || 0], list = items(toRow);
  if (!a || !list.length) return 0;
  var ax = a.getBoundingClientRect().left + a.getBoundingClientRect().width / 2, best = 0, bd = 1e9;
  for (var i = 0; i < list.length; i++) { var b = list[i].getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - ax); if (d < bd) { bd = d; best = i; } }
  return best;
}

// ---------- actions ----------
var toastT = null;
function toast(msg, ms) { $('toast').textContent = msg; $('toast').className = 'on'; clearTimeout(toastT); toastT = setTimeout(function () { $('toast').className = ''; }, ms || 3200); }
function veil() { $('veil').className = 'on'; setTimeout(function () { $('veil').className = ''; }, 1600); }
function open(body) {
  veil();
  api('/api/open', body).catch(function (e) { $('veil').className = ''; toast(L.cant + e.message); });
}
function openApp(a) { return a.special === 'settings' ? openSettings() : a.special === 'audio' ? openAudio() : open({ slug: a.slug }); }
function activate() {
  var r = S.rows[S.focus.row], el = items(S.focus.row)[S.focus.idx[S.focus.row]];
  if (!el) return;
  if (r === 'apps' && el.dataset.src) return open({ sourceType: parseInt(el.dataset.src, 10) });
  if (r === 'apps') { if (el.dataset.all) return openAll(); if (el.dataset.set) return openSettings(); if (el.dataset.audio) return openAudio(); return open({ slug: el.dataset.slug }); }
  if (r === 'inputs') return open({ sourceType: parseInt(el.dataset.src, 10) });
  if (r === 'ha') {
    var c = S.ha && S.ha.cards && S.ha.cards[S.focus.idx[S.focus.row]];
    if (!c) return;
    if (!c.choosable) { if (c.adjustable) { S.adjusting = true; paintFocus(); } return; }
    act(c, 'toggle');
  }
}
var acting = false;
function act(c, op) {
  if (acting) return;
  acting = true;
  // show the change at once; the answer brings the real state
  if (op === 'toggle' && c.domain !== 'scene' && c.domain !== 'script') { c.on = !c.on; renderCards(); }
  api('/api/ha/act?lang=' + LANG, { entity: c.entity, op: op }).then(function (d) { S.ha = d; renderCards(); renderInfo(); })
    .catch(function (e) { toast(e.message); loadHa(); })
    .then(function () { acting = false; });
}
function adjust(dir) {
  var c = S.ha && S.ha.cards && S.ha.cards[S.focus.idx[S.focus.row]];
  if (c && c.adjustable) act(c, dir > 0 ? 'up' : 'down');
}

// ---------- all apps ----------
function gridHtml() {
  return '<div id="gt">' + S.all.map(function (a) {
    return appTile(a, a.inHome ? ' home' : '');
  }).join('') + '</div>';
}
function loadAll() {
  return api('/api/allapps').then(function (d) {
    var was = S.all && S.all[S.allIdx];
    S.all = d.apps || [];
    if (was) { for (var i = 0; i < S.all.length; i++) if (S.all[i].slug === was.slug) { S.allIdx = i; break; } }
    S.allIdx = Math.min(S.allIdx, Math.max(0, S.all.length - 1));
    $('allt').textContent = L.allApps;
    $('allc').textContent = S.all.length;
    $('grid').innerHTML = gridHtml();
    afterRender($('grid'));
    paintAll();
  });
}
function openAll() {
  S.allIdx = 0;
  S.all = [];
  $('allhelp').innerHTML = L.allHelp;
  loadAll().then(function () {
    $('all').className = 'on';
    document.body.classList.add('allon');
    paintAll();
  }).catch(function (e) { S.all = null; toast(e.message); });
}
function closeAll() { closeMenu(); S.all = null; $('all').className = ''; document.body.classList.remove('allon'); paintFocus(); }
var COLS = 10;
function paintAll() {
  var list = $('grid').querySelectorAll('.app');
  for (var i = 0; i < list.length; i++) {
    list[i].classList.toggle('focus', i === S.allIdx);
    // the Dock's swell, along the line of the focused icon
    list[i].classList.toggle('near', Math.abs(i - S.allIdx) === 1 && Math.floor(i / COLS) === Math.floor(S.allIdx / COLS));
  }
  var el = list[S.allIdx], gt = $('gt');
  if (!el || !gt) return;
  // keep the focused tile, outline included, inside the grid's window
  var view = $('grid').clientHeight, pad = 48, top = el.offsetTop, h = el.offsetHeight, y = parseFloat(gt.dataset.y) || 0;
  if (top - y < pad) y = top - pad;
  if (top + h - y > view - pad) y = top + h - view + pad;
  y = Math.max(0, y);
  gt.dataset.y = y;
  gt.style.transform = 'translateY(' + (-y) + 'px)';
}

// ---------- the hold-OK menu ----------
function homeApp() {
  var el = items(S.focus.row)[S.focus.idx[S.focus.row]];
  if (!el || !el.dataset.slug) return null;
  for (var i = 0; i < S.state.apps.length; i++) if (S.state.apps[i].slug === el.dataset.slug) return { app: S.state.apps[i], el: el };
  return null;
}
function openMenu(where) {
  var t, opts = [];
  if (where === 'home') {
    t = homeApp();
    if (!t) return;
    opts = [{ id: 'move', label: L.move }];
    if (!t.app.locked) opts.push({ id: 'hide', label: L.remove });
  } else {
    var a = S.all && S.all[S.allIdx];
    if (!a) return;
    t = { app: a, el: $('grid').querySelectorAll('.app')[S.allIdx] };
    opts = [{ id: 'open', label: L.open }];
    if (!a.inHome) opts.push({ id: 'add', label: L.add });
    else if (!a.locked) opts.push({ id: 'hide', label: L.remove });
    if (a.removable) opts.push({ id: 'uninstall', label: L.uninstall, warn: true });
  }
  S.menu = { where: where, app: t.app, el: t.el, opts: opts, idx: 0, title: special(t.app) || t.app.label };
  paintMenu();
}
function paintMenu() {
  var m = S.menu, box = $('menu');
  if (!m) { box.className = ''; return; }
  box.innerHTML = '<h3>' + esc(m.title) + '</h3>' + m.opts.map(function (o, i) {
    return '<div class="mi' + (i === m.idx ? ' focus' : '') + (o.warn ? ' warn' : '') + '">' + esc(o.label) + '</div>';
  }).join('');
  // beside the tile: under it when there is room, otherwise above it
  var r = m.el.getBoundingClientRect(), st = $('stage').getBoundingClientRect();
  var x = (r.left - st.left) / SCALE, y = (r.bottom - st.top) / SCALE + 10, top = (r.top - st.top) / SCALE;
  box.className = 'on';
  var w = box.offsetWidth, h = box.offsetHeight;
  if (y + h > 1060) y = top - h - 10;
  box.style.left = Math.max(40, Math.min(1880 - w, x)) + 'px';
  box.style.top = Math.max(40, y) + 'px';
}
function closeMenu() { S.menu = null; paintMenu(); }
function rowChange(body) { return api('/api/row', body).then(function () { return loadState(); }); }
function choose() {
  var m = S.menu, o = m && m.opts[m.idx], a = m && m.app;
  if (!o) return;
  if (o.id === 'cancel') return closeMenu();
  if (o.id === 'yes') {
    closeMenu();
    toast(L.removing(a.label), 180000);
    return api('/api/uninstall', { slug: a.slug }).then(function () { toast(L.gone(a.label)); return Promise.all([loadState(), S.all ? loadAll() : null]); })
      .catch(function (e) { toast(L.failed + e.message); });
  }
  if (o.id === 'uninstall') {   // ask once more: there is no undo
    S.menu = { where: m.where, app: a, el: m.el, opts: [{ id: 'cancel', label: L.cancel }, { id: 'yes', label: L.yes, warn: true }], idx: 0, title: L.sure(a.label) };
    return paintMenu();
  }
  closeMenu();
  if (o.id === 'open') { closeAll(); return openApp(a); }
  if (o.id === 'move') { S.moving = { slug: a.slug, before: S.state.apps.slice() }; return paintFocus(); }
  var name = special(a) || a.label;
  if (o.id === 'add') return rowChange({ op: 'add', slug: a.slug }).then(function () { toast(L.added(name)); return loadAll(); }).catch(function (e) { toast(L.failed + e.message); });
  if (o.id === 'hide') return rowChange({ op: 'hide', slug: a.slug }).then(function () { toast(L.removed(name)); if (S.all) return loadAll(); }).catch(function (e) { toast(L.failed + e.message); });
}
// moving an app along the row: the list changes at once, the order is kept on OK
function moveBy(dir) {
  var apps = S.state.apps, i = -1;
  for (var k = 0; k < apps.length; k++) if (apps[k].slug === S.moving.slug) i = k;
  var j = i + dir;
  if (i < 0 || j < 0 || j >= apps.length) return;
  var t = apps[i]; apps[i] = apps[j]; apps[j] = t;
  S.focus.idx[S.focus.row] = j;
  buildRows();
}
function endMove(keep) {
  var mv = S.moving;
  S.moving = null;
  if (!keep) { S.state.apps = mv.before; buildRows(); return; }
  paintFocus();
  var now = S.state.apps.map(function (a) { return a.slug; }), was = mv.before.map(function (a) { return a.slug; });
  if (now.join('\n') === was.join('\n')) return;
  api('/api/row', { op: 'order', slugs: now }).catch(function (e) { toast(L.failed + e.message); S.state.apps = mv.before; buildRows(); });
}

// ---------- quick settings ----------
var IDLE = [0, 1, 2, 5, 10, 15, 30, 60];
function settingRows() {
  var c = S.set.cfg, w = c.wallpaper, rows = [
    { k: 'style', opts: c.styles, val: c.style },
    { k: 'set', opts: c.sets, val: w.set },
    { k: 'drift', bool: true, val: w.drift },
    { k: 'crossfade', bool: true, val: w.crossfade },
    { k: 'darkening', opts: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100], val: c.darkening, fmt: function (v) { return v + '%'; } },
    { k: 'wsrc', opts: c.weatherSources, val: c.weather.source }
  ];
  if (c.weather.source !== 'off') rows.push({ k: 'unit', opts: ['c', 'f'], val: c.weather.unit, fmt: function (v) { return v === 'f' ? '°F' : '°C'; } });
  rows.push({ k: 'labels', bool: true, val: c.labels });
  rows.push({ k: 'live', bool: true, val: c.liveTile });
  rows.push({ k: 'audio', bool: true, val: c.audioTile });
  rows.push({ k: 'inputs', bool: true, val: c.rows.inputs });
  if (c.rows.inputs) rows.push({ k: 'connectedOnly', bool: true, val: c.inputs.connectedOnly });
  if (c.hasCards) rows.push({ k: 'ha', bool: true, val: c.rows.ha });
  rows.push({ k: 'idle', opts: IDLE, val: c.idleMinutes, fmt: function (v) { return v ? v + L.V.min : L.V.never; } });
  return rows;
}
function showVal(r) { return r.bool ? (r.val ? L.V.yes : L.V.no) : r.fmt ? r.fmt(r.val) : (L.V[r.val] || r.val); }
function openSettings() {
  api('/api/settings').then(function (d) { S.set = { cfg: d, idx: 0, busy: '' }; paintSettings(); $('sets').className = 'on'; })
    .catch(function (e) { toast(L.failed + e.message); });
}
function closeSettings() { S.set = null; $('sets').className = ''; paintFocus(); }
function paintSettings() {
  var rows = settingRows();
  S.set.idx = Math.min(S.set.idx, rows.length - 1);
  $('sets').innerHTML = '<h1>' + L.settings + '</h1><div class="sl">' + rows.map(function (r, i) {
    var opts = r.bool ? [true, false] : r.opts, n = opts.indexOf(r.val);
    return '<div class="si' + (i === S.set.idx ? ' focus' : '') + '"><span class="sk">' + L.S[r.k] + '</span><span class="sv">' +
      (n > 0 || r.bool ? '<b>‹</b>' : '<b class="no">‹</b>') + '<em>' + esc(showVal(r)) + '</em>' + (n < opts.length - 1 || r.bool ? '<b>›</b>' : '<b class="no">›</b>') + '</span></div>';
  }).join('') + '</div><p class="sh">' + (S.set.busy || L.sHelp) + '</p><p class="sm">' + L.sMore + '</p>';
  keepInView($('sets').querySelector('.sl'), S.set.idx, S.set);
}
// a list longer than the pane scrolls so that the focused row stays in it
// (the list is drawn again on every key, so where it was scrolled is kept on the panel's state)
function keepInView(list, idx, st) {
  var row = list && list.children[idx];
  if (!row) return;
  var top = row.offsetTop, h = list.clientHeight, y = st.scroll || 0;
  if (top < y) y = top;
  else if (top + row.offsetHeight > y + h) y = top + row.offsetHeight - h;
  list.scrollTop = st.scroll = y;
}
var setTimer = null, setPatch = {};
function changeSetting(dir) {
  var rows = settingRows(), r = rows[S.set.idx], c = S.set.cfg, v;
  if (!r) return;
  if (r.bool) v = !r.val;
  else {
    var i = r.opts.indexOf(r.val), j = i + dir;
    if (r.k === 'set' || r.k === 'style' || r.k === 'wsrc' || r.k === 'unit') j = (j + r.opts.length) % r.opts.length;   // short lists go round
    if (j < 0 || j >= r.opts.length) return;
    v = r.opts[j];
  }
  // the change shows at once on the panel and, where it can, on the Home behind it
  var P = setPatch;
  if (r.k === 'style') { c.style = v; P.style = v; document.body.classList.toggle('minimal', v === 'minimal'); }
  else if (r.k === 'set') { c.wallpaper.set = v; P.wallpaper = P.wallpaper || {}; P.wallpaper.set = v; }
  else if (r.k === 'drift' || r.k === 'crossfade') { c.wallpaper[r.k] = v; P.wallpaper = P.wallpaper || {}; P.wallpaper[r.k] = v; }
  else if (r.k === 'darkening') { c.darkening = v; P.darkening = v; $('shade').style.opacity = v / 100; }
  else if (r.k === 'wsrc' || r.k === 'unit') { c.weather[r.k === 'wsrc' ? 'source' : 'unit'] = v; P.weather = P.weather || {}; P.weather[r.k === 'wsrc' ? 'source' : 'unit'] = v; }
  else if (r.k === 'labels') { c.labels = v; P.labels = v; document.body.classList.toggle('nolabels', !v); }
  else if (r.k === 'live') { c.liveTile = v; P.liveTile = v; }
  else if (r.k === 'audio') { c.audioTile = v; P.audioTile = v; }
  else if (r.k === 'inputs' || r.k === 'ha') { c.rows[r.k] = v; P.rows = P.rows || {}; P.rows[r.k] = v; }
  else if (r.k === 'connectedOnly') { c.inputs.connectedOnly = v; P.inputs = { connectedOnly: v }; }
  else if (r.k === 'idle') { c.idleMinutes = v; P.idleMinutes = v; }
  if (P.wallpaper && P.wallpaper.set) S.set.busy = L.sDl;
  paintSettings();
  clearTimeout(setTimer);
  setTimer = setTimeout(saveSettings, 500);
}
function saveSettings() {
  var p = setPatch; setPatch = {};
  api('/api/settings', p).then(function (d) {
    if (S.set) { S.set.cfg = d; S.set.busy = ''; paintSettings(); }
    S.slot = null;   // the wallpaper is read again
    return loadState().then(loadHa);
  }).catch(function (e) { if (S.set) { S.set.busy = L.failed + e.message; paintSettings(); } });
}

// ---------- sound output ----------
// The panel opens at once and asks the TV (the helper takes a second or two); OK on a row sends the sound there.
function audioName(o) { return o.kind === 'bt' || o.kind === 'other' ? o.name : L.aOut[o.kind]; }
function openAudio() {
  S.aud = { list: null, idx: 0, busy: L.aRead };
  paintAudio(); $('sets').className = 'on';
  api('/api/audio').then(function (d) { if (S.aud) gotAudio(d, true); })
    .catch(function (e) { if (S.aud) { S.aud.busy = L.failed + e.message; paintAudio(); } });
}
function gotAudio(d, place) {
  S.aud.list = d.outputs; S.aud.busy = d.result ? L.aNo + d.result : '';
  if (place) { for (var i = 0; i < d.outputs.length; i++) if (d.outputs[i].active) { S.aud.idx = i; break; } }
  paintAudio();
}
function closeAudio() { S.aud = null; $('sets').className = ''; paintFocus(); }
function paintAudio() {
  var A = S.aud, list = A.list || [];
  A.idx = Math.max(0, Math.min(A.idx, list.length - 1));
  $('sets').innerHTML = '<h1>' + L.aTitle + '</h1><div class="sl">' + list.map(function (o, i) {
    return '<div class="si au' + (i === A.idx ? ' focus' : '') + (o.active ? ' on' : '') + '"><span class="sk">' + icon(o.kind === 'bt' ? 'headphones' : o.kind === 'tv' ? 'tv' : o.kind === 'other' ? 'speaker' : 'audio', ' stroke-width="1.6"') +
      '<span>' + esc(audioName(o)) + (o.kind === 'bt' && !o.connected ? '<small>' + L.aPaired + '</small>' : '') + '</span></span><span class="ck">' + (o.active ? icon('check', ' stroke-width="2.2"') : '') + '</span></div>';
  }).join('') + '</div><p class="sh">' + (A.busy || L.aHelp) + '</p>';
  keepInView($('sets').querySelector('.sl'), A.idx, A);
}
function chooseAudio() {
  var A = S.aud, o = A && A.list && A.list[A.idx];
  if (!o || o.active || o.fixed || A.working) return;
  A.working = true; A.busy = o.kind === 'bt' && !o.connected ? L.aConn(o.name) : L.aSwitch; paintAudio();
  api('/api/audio', { id: o.id }).then(function (d) { if (S.aud) gotAudio(d, false); })
    .catch(function (e) { if (S.aud) { S.aud.busy = L.failed + e.message; paintAudio(); } })
    .then(function () { if (S.aud) S.aud.working = false; });
}

// ---------- keys ----------
var K = { LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, OK: 13, BACK: 10009, ESC: 27, BS: 8, CHUP: 427, CHDN: 428 };
var okDown = 0, okTimer = null, okLong = false;
function setIdle(on) {
  S.idle = on;
  document.body.classList.toggle('idle', on);
  $('shade').style.opacity = on ? 1 : (S.state ? S.state.darkening / 100 : 1);
}
function isBack(k) { return k === K.BACK || k === K.ESC || k === K.BS; }
// OK is read on release: a short press opens, a long one (650 ms) does what the place offers
function okPress(e, onLong) {
  e.preventDefault();
  if (e.repeat || okDown) return;
  okDown = Date.now(); okLong = false;
  if (onLong) okTimer = setTimeout(function () { okLong = true; onLong(); }, 650);
}
document.addEventListener('keydown', function (e) {
  var k = e.keyCode;
  S.lastKey = Date.now();
  if (S.idle) { setIdle(false); e.preventDefault(); return; }
  if (S.aud) {
    e.preventDefault();
    var na = S.aud.list ? S.aud.list.length : 0;
    if (k === K.UP) S.aud.idx = Math.max(0, S.aud.idx - 1);
    else if (k === K.DOWN) S.aud.idx = Math.min(na - 1, S.aud.idx + 1);
    else if (k === K.OK) { if (!e.repeat && !okDown) chooseAudio(); return; }
    else if (isBack(k)) return closeAudio();
    else return;
    if (S.aud.list) paintAudio();
    return;
  }
  if (S.set) {
    e.preventDefault();
    var nr = settingRows().length;
    if (k === K.UP) S.set.idx = Math.max(0, S.set.idx - 1);
    else if (k === K.DOWN) S.set.idx = Math.min(nr - 1, S.set.idx + 1);
    else if (k === K.RIGHT) return changeSetting(1);
    else if (k === K.LEFT) return changeSetting(-1);
    else if (k === K.OK) { if (!e.repeat && !okDown) changeSetting(1); return; }
    else if (isBack(k)) return closeSettings();
    paintSettings(); return;
  }
  if (S.menu) {
    e.preventDefault();
    if (k === K.UP) S.menu.idx = Math.max(0, S.menu.idx - 1);
    else if (k === K.DOWN) S.menu.idx = Math.min(S.menu.opts.length - 1, S.menu.idx + 1);
    else if (k === K.OK) { if (!e.repeat && !okDown) choose(); return; }
    else if (isBack(k)) return closeMenu();
    paintMenu(); return;
  }
  if (S.moving) {
    e.preventDefault();
    if (k === K.RIGHT) moveBy(1);
    else if (k === K.LEFT) moveBy(-1);
    else if (k === K.OK) { if (!e.repeat && !okDown) endMove(true); }
    else if (isBack(k)) endMove(false);
    return;
  }
  if (S.all) {
    var n = S.all.length;
    if (k === K.RIGHT) S.allIdx = Math.min(n - 1, S.allIdx + 1);
    else if (k === K.LEFT) S.allIdx = Math.max(0, S.allIdx - 1);
    else if (k === K.DOWN) S.allIdx = Math.min(n - 1, S.allIdx + COLS);
    else if (k === K.UP) { if (S.allIdx < COLS) return closeAll(); S.allIdx -= COLS; }
    else if (k === K.OK) return okPress(e, function () { openMenu('all'); });
    else if (isBack(k)) return closeAll();
    else return;
    e.preventDefault(); paintAll(); return;
  }
  if (S.adjusting) {
    if (k === K.RIGHT || k === K.UP || k === K.CHUP) adjust(1);
    else if (k === K.LEFT || k === K.DOWN || k === K.CHDN) adjust(-1);
    else if (k === K.OK || isBack(k)) { if (k === K.OK) okLong = true; S.adjusting = false; paintFocus(); }
    e.preventDefault(); return;
  }
  var r = S.focus.row, n2 = items(r).length;
  if (k === K.OK) {
    if (S.rows[r] === 'ha') return okPress(e, function () {
      var c = S.ha && S.ha.cards && S.ha.cards[S.focus.idx[S.focus.row]];
      if (c && c.adjustable) { S.adjusting = true; paintFocus(); }   // a long press never switches: it adjusts, or does nothing
    });
    if (S.rows[r] === 'apps') return okPress(e, function () { openMenu('home'); });
    return okPress(e, null);
  }
  if ((k === K.CHUP || k === K.CHDN) && S.rows[r] === 'ha') { adjust(k === K.CHUP ? 1 : -1); e.preventDefault(); return; }
  if (k === K.RIGHT) S.focus.idx[r] = Math.min(n2 - 1, (S.focus.idx[r] || 0) + 1);
  else if (k === K.LEFT) S.focus.idx[r] = Math.max(0, (S.focus.idx[r] || 0) - 1);
  else if (k === K.DOWN && r < S.rows.length - 1) { S.focus.idx[r + 1] = nearest(r, r + 1); S.focus.row = r + 1; }
  else if (k === K.UP && r > 0) { S.focus.idx[r - 1] = nearest(r, r - 1); S.focus.row = r - 1; }
  else if (isBack(k)) { e.preventDefault(); return; }   // Home stays: Back has nowhere to go
  else return;
  e.preventDefault();
  paintFocus();
});
document.addEventListener('keyup', function (e) {
  if (e.keyCode !== K.OK || !okDown) return;
  clearTimeout(okTimer);
  okDown = 0;
  if (okLong) { okLong = false; return; }
  if (S.menu || S.moving || S.set || S.aud) return;
  if (S.all) { var a = S.all[S.allIdx]; closeAll(); if (a) openApp(a); return; }
  activate();
});

// ---------- data ----------
function loadState() {
  return api('/api/state').then(function (d) {
    if (S.state && d.build && S.state.build && d.build !== S.state.build) { location.reload(); return; }
    var first = !S.state, st0 = S.state;
    var sig = JSON.stringify([d.apps, d.inputs, d.currentSource, d.rows, d.labels, d.haCards, d.style]);
    if (S.moving && st0) d.apps = st0.apps;   // the row being arranged stays as the user has it
    S.state = d;
    document.body.classList.toggle('nolabels', !d.labels);
    document.body.classList.toggle('minimal', d.style === 'minimal');
    if (!S.idle) $('shade').style.opacity = d.darkening / 100;
    if ((first || sig !== S.sig) && !S.moving && !(S.menu && S.menu.where === 'home')) { S.sig = sig; buildRows(); }
    tick();
  }).catch(function () { /* the server may be starting; the next round tries again */ });
}
function loadHa() {
  return api('/api/ha?lang=' + LANG).then(function (d) { S.ha = d; renderWeather(); renderInfo(); if (!S.adjusting && !acting) renderCards(); tick(); }).catch(function () {});
}
function refresh() { loadState().then(loadHa); }
refresh();
setInterval(tick, 1000);
setInterval(function () { if (!document.hidden) loadState(); }, 60000);
setInterval(function () { if (!document.hidden) loadHa(); }, 30000);
document.addEventListener('visibilitychange', function () {
  if (!document.hidden) { S.lastKey = Date.now(); setIdle(false); $('veil').className = ''; refresh(); }
});
})();
