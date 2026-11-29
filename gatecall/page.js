'use strict';
// The QR fragment is not sent to GitHub. Only a deliberate install-link click sends it to Play.
function parseProfilePayload(fragment) {
  if (!/^#v1\.[A-Za-z0-9_-]+$/.test(fragment) || fragment.length > 1550) throw Error('format');
  const value = fragment.slice(4).replaceAll('-', '+').replaceAll('_', '/');
  const bytes = Uint8Array.from(atob(value), c => c.charCodeAt(0));
  if (bytes.length > 1024) throw Error('size');
  const root = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes));
  const p = root.profile;
  // Match Java String.trim(): do not silently remove NBSP/BOM from an existing profile name.
  const name = p && typeof p.name === 'string' ? p.name.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, '') : '';
  if (root.format !== 'io.github.kasiom.gatecall.profile' || root.version !== 1 || !p
      || typeof p.name !== 'string' || !name || name.length > 24
      || typeof p.phoneNumber !== 'string' || p.phoneNumber.length < 3 || p.phoneNumber.length > 32
      || !/^\+?[0-9]+$/.test(p.phoneNumber) || !Number.isInteger(p.durationSeconds)
      || (p.widgetColor !== undefined && typeof p.widgetColor !== 'string')
      || (p.widgetIcon !== undefined && typeof p.widgetIcon !== 'string')
      || p.durationSeconds < 1 || p.durationSeconds > 120) throw Error('profile');
  const color = ['green','blue','graphite','purple','burgundy','copper'].includes(p.widgetColor) ? p.widgetColor : 'green';
  const icon = ['gate','garage','barrier','door','parking','home','work','key'].includes(p.widgetIcon) ? p.widgetIcon : 'gate';
  return {name,number:p.phoneNumber,duration:p.durationSeconds,color,icon};
}
function decodeProfile(fragment) {
  const {name, number, duration} = parseProfilePayload(fragment);
  return {name, number, duration};
}
function profileInstallUrl(fragment) {
  const validated = parseProfilePayload(fragment);
  // A compact, versioned transfer of five fields keeps even the longest profile below Play's 512-character limit.
  const bytes = new TextEncoder().encode(JSON.stringify([
    validated.name, validated.number, validated.duration, validated.color, validated.icon
  ]));
  const encoded = btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
  const referrer = encodeURIComponent('gatecall_profile=p1.' + encoded);
  if (referrer.length > 512) throw Error('referrer-size');
  return 'https://play.google.com/store/apps/details?id=io.github.kasiom.gatecall&referrer=' +
    referrer;
}
function profileOpenUrl(fragment) {
  return 'intent://kasiom.github.io/gatecall/' + fragment +
    '#Intent;scheme=https;package=io.github.kasiom.gatecall;S.browser_fallback_url=' +
    encodeURIComponent(profileInstallUrl(fragment)) + ';end';
}
if (typeof module !== 'undefined') module.exports = {decodeProfile, profileInstallUrl, profileOpenUrl};
if (typeof document !== 'undefined') {
  const strings = {
    en:{title:'Add a profile to GateCall',intro:'Already have GateCall? Open the profile below. Otherwise install it using the Google Play button on this page, then tap Open in Play. The new test version offers this profile for review without another scan. An invited tester account is required; the public version does not support this yet.',review:'Review the details in the app and choose your local SIM before saving.',open:'Open profile in GateCall',install:'Install from Google Play','test-access':'Join the internal test','preview-label':'Preview feature',invalid:'This link does not contain a valid GateCall profile. Request a new QR code.',privacy:'The QR profile is not sent to GitHub. If you choose to install, the profile name, phone number, call duration and appearance are passed to Google Play to continue in the app. This page uses no analytics or browser storage. GitHub Pages may log ordinary website visits.',support:'Support','number-label':'Phone number','duration-label':'Call duration'},
    de:{title:'Profil zu GateCall hinzufügen',intro:'GateCall bereits installiert? Öffne das Profil unten. Andernfalls installiere die App über die Google-Play-Schaltfläche auf dieser Seite und tippe danach in Play auf Öffnen. Die neue Testversion zeigt dieses Profil ohne erneutes Scannen zur Prüfung an. Ein eingeladenes Testkonto ist erforderlich; die öffentliche Version unterstützt dies noch nicht.',review:'Prüfe die Angaben in der App und wähle vor dem Speichern deine lokale SIM.',open:'Profil in GateCall öffnen',install:'Über Google Play installieren','test-access':'Am internen Test teilnehmen','preview-label':'Testfunktion',invalid:'Dieser Link enthält kein gültiges GateCall-Profil. Fordere einen neuen QR-Code an.',privacy:'Das QR-Profil wird nicht an GitHub gesendet. Wenn du die Installation wählst, werden Profilname, Telefonnummer, Anrufdauer und Darstellung an Google Play übergeben, um in der App fortzufahren. Diese Seite verwendet weder Analysen noch Browserspeicher. GitHub Pages kann gewöhnliche Websitebesuche protokollieren.',support:'Support','number-label':'Telefonnummer','duration-label':'Anrufdauer'}
  };
  const language = (navigator.language || 'en').slice(0,2).toLowerCase();
  const locale = language === 'cs' || language === 'sk' ? null : (strings[language] ? language : 'en');
  if (locale) {
    document.documentElement.lang = locale;
    for (const [id,text] of Object.entries(strings[locale])) document.getElementById(id).textContent = text;
  }
  function showFragment() {
    const fragment = location.hash;
    document.getElementById('profile').hidden = true;
    document.getElementById('invalid').hidden = true;
    document.getElementById('install').href = 'https://play.google.com/store/apps/details?id=io.github.kasiom.gatecall';
    // Avoid leaving a phone number in the current browser history entry. Keep the link only in memory.
    if (fragment) history.replaceState(null, '', location.pathname);
    try {
    const p = decodeProfile(fragment);
    for (const [id,text] of Object.entries({name:p.name,number:p.number,duration:p.duration+' s'}))
      document.getElementById(id).textContent = text;
    document.getElementById('profile').hidden = false;
    document.getElementById('install').href = profileInstallUrl(fragment);
    document.getElementById('open').href = profileOpenUrl(fragment);
    } catch (_) { if (fragment) document.getElementById('invalid').hidden = false; }
  }
  showFragment();
  window.addEventListener('hashchange', showFragment);
}
