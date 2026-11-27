'use strict';
// The fragment is never sent in the HTTP request. No analytics, storage or network calls.
function decodeProfile(fragment) {
  if (!/^#v1\.[A-Za-z0-9_-]+$/.test(fragment) || fragment.length > 1550) throw Error('format');
  const value = fragment.slice(4).replaceAll('-', '+').replaceAll('_', '/');
  const bytes = Uint8Array.from(atob(value), c => c.charCodeAt(0));
  if (bytes.length > 1024) throw Error('size');
  const root = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes));
  const p = root.profile;
  if (root.format !== 'io.github.kasiom.gatecall.profile' || root.version !== 1 || !p
      || typeof p.name !== 'string' || !p.name.trim() || p.name.trim().length > 24
      || typeof p.phoneNumber !== 'string' || p.phoneNumber.length < 3 || p.phoneNumber.length > 32
      || !/^\+?[0-9]+$/.test(p.phoneNumber) || !Number.isInteger(p.durationSeconds)
      || p.durationSeconds < 1 || p.durationSeconds > 120) throw Error('profile');
  return {name:p.name.trim(),number:p.phoneNumber,duration:p.durationSeconds};
}
if (typeof module !== 'undefined') module.exports = {decodeProfile};
if (typeof document !== 'undefined') {
  const strings = {
    en:{title:'Add a profile to GateCall',intro:'QR profile sharing is available in the GateCall 3.0 internal test. Sign in with an invited tester account, install or update the app through Google Play, then scan the same QR code again. The public version does not include this feature yet.',review:'Review the details in the app and choose your local SIM before saving.',open:'Open GateCall',install:'GateCall test on Google Play','preview-label':'Preview feature',invalid:'This link does not contain a valid GateCall profile. Request a new QR code.',privacy:'Settings are read only in this browser. This page does not send or store them. GitHub Pages may log ordinary website visits.',support:'Support','number-label':'Phone number','duration-label':'Call duration'},
    de:{title:'Profil zu GateCall hinzufügen',intro:'Die QR-Profilfreigabe ist im internen Test von GateCall 3.0 verfügbar. Melden Sie sich mit einem eingeladenen Testkonto an, installieren oder aktualisieren Sie die App über Google Play und scannen Sie denselben QR-Code erneut. Die öffentliche Version enthält diese Funktion noch nicht.',review:'Prüfen Sie die Angaben in der App und wählen Sie vor dem Speichern Ihre lokale SIM.',open:'GateCall öffnen',install:'GateCall-Test bei Google Play','preview-label':'Testfunktion',invalid:'Dieser Link enthält kein gültiges GateCall-Profil. Fordern Sie einen neuen QR-Code an.',privacy:'Die Einstellungen werden nur in diesem Browser gelesen. Diese Seite sendet und speichert sie nicht. GitHub Pages kann gewöhnliche Websitebesuche protokollieren.',support:'Support','number-label':'Telefonnummer','duration-label':'Anrufdauer'}
  };
  const language = navigator.language.slice(0,2);
  if (strings[language]) {
    document.documentElement.lang = language;
    for (const [id,text] of Object.entries(strings[language])) document.getElementById(id).textContent = text;
  }
  function showFragment() {
    const fragment = location.hash;
    document.getElementById('profile').hidden = true;
    document.getElementById('invalid').hidden = true;
    // Avoid leaving a phone number in the current browser history entry. Keep the link only in memory.
    if (fragment) history.replaceState(null, '', location.pathname);
    try {
    const p = decodeProfile(fragment);
    for (const [id,text] of Object.entries({name:p.name,number:p.number,duration:p.duration+' s'}))
      document.getElementById(id).textContent = text;
    document.getElementById('profile').hidden = false;
    document.getElementById('open').href = 'intent://kasiom.github.io/gatecall/'+fragment+
      '#Intent;scheme=https;package=io.github.kasiom.gatecall;end';
    } catch (_) { if (fragment) document.getElementById('invalid').hidden = false; }
  }
  showFragment();
  window.addEventListener('hashchange', showFragment);
}
