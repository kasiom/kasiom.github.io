'use strict';

const profileCodec = typeof module !== 'undefined' ? require('./profile-codec.js') :
  {parseProfilePayload, profileInstallUrl, profileOpenUrl};

function initProfilePage({document, location, history, navigator, events}) {
  const playUrl = 'https://play.google.com/store/apps/details?id=io.github.kasiom.gatecall';
  const copy = {
    cs: {language:'Jazyk', title:'Přidat profil', intro:'Zkontroluj údaje a pokračuj do aplikace.', review:'Profil uložíš až po potvrzení a výběru SIM v aplikaci.', open:'Přidat do GateCall', route:'Máš GateCall? Otevře se profil. Jinak přejdeš na Google Play k instalaci.', 'help-title':'Nedaří se pokračovat?', 'help-text':'Otevři stránku v běžném prohlížeči. Import vyžaduje GateCall 3.0.1 nebo novější. Tato verze je zatím v interním testování; v Google Play použij účet zařazený mezi testery.', install:'Přejít na Google Play', 'after-install':'Po instalaci klepni v Google Play na Otevřít. Aplikace nabídne profil ke kontrole bez dalšího skenování.', 'privacy-title':'Soukromí', privacy:'Profil v QR odkazu není šifrovaný. Údaje z profilu se neposílají GitHubu. Při instalaci přes tento odkaz je předáme Google Play, aby aplikace nabídla správný profil. Stránka nemá analytiku ani úložiště prohlížeče; GitHub Pages může zaznamenávat běžné údaje o návštěvě.', 'privacy-policy':'Zásady soukromí', support:'Podpora', invalid:'Odkaz neobsahuje platný profil. Požádej o nový QR kód.', profileLabel:'Náhled profilu', duration:'Hovor', homeTitle:'Ovládání na jedno klepnutí', homeIntro:'GSM brány, vrata a závory. V telefonu, na hodinkách Wear OS i v autě.', download:'Získat na Google Play', homeRoute:'Nainstaluj GateCall, vytvoř profil a nastav svou SIM.', invalidTitle:'Neplatný odkaz', invalidIntro:'Tento profil se nepodařilo načíst.', invalidRoute:'Aplikaci si můžeš nainstalovat i bez sdíleného profilu.'},
    en: {language:'Language', title:'Add a profile', intro:'Review the details and continue in the app.', review:'Save only after reviewing the profile and choosing your SIM in the app.', open:'Add to GateCall', route:'Have GateCall? The profile opens in the app. Otherwise, continue to Google Play to install it.', 'help-title':'Having trouble continuing?', 'help-text':'Open this page in your regular browser. Import requires GateCall 3.0.1 or later. This version is currently in internal testing; use your enrolled tester account in Google Play.', install:'Go to Google Play', 'after-install':'After installation, tap Open in Google Play. The app will offer this profile for review without another scan.', 'privacy-title':'Privacy', privacy:'The QR link contains an unencrypted profile. Profile details are not sent to GitHub. If you install through this link, we pass them to Google Play so the app can offer the correct profile. This page uses no analytics or browser storage; GitHub Pages may log ordinary visit information.', 'privacy-policy':'Privacy policy', support:'Support', invalid:'This link does not contain a valid profile. Request a new QR code.', profileLabel:'Profile preview', duration:'Call', homeTitle:'One-tap control', homeIntro:'GSM gates, garage doors and barriers. From your phone, Wear OS watch and car.', download:'Get it on Google Play', homeRoute:'Install GateCall, create a profile and choose your SIM.', invalidTitle:'Invalid link', invalidIntro:'This profile could not be loaded.', invalidRoute:'You can still install the app without a shared profile.'},
    de: {language:'Sprache', title:'Profil hinzufügen', intro:'Prüfe die Angaben und fahre in der App fort.', review:'Speichere erst nach der Prüfung und SIM-Auswahl in der App.', open:'Zu GateCall hinzufügen', route:'GateCall ist installiert? Das Profil öffnet sich in der App. Sonst geht es zur Installation bei Google Play.', 'help-title':'Klappt es nicht?', 'help-text':'Öffne diese Seite im normalen Browser. Der Import benötigt GateCall 3.0.1 oder neuer. Diese Version ist derzeit im internen Test; verwende bei Google Play dein angemeldetes Testkonto.', install:'Zu Google Play', 'after-install':'Tippe nach der Installation bei Google Play auf Öffnen. Die App bietet dieses Profil ohne erneutes Scannen zur Prüfung an.', 'privacy-title':'Datenschutz', privacy:'Der QR-Link enthält ein unverschlüsseltes Profil. Profildaten werden nicht an GitHub gesendet. Bei einer Installation über diesen Link geben wir sie an Google Play weiter, damit die App das richtige Profil anbieten kann. Diese Seite nutzt keine Analysefunktionen oder Browserspeicher; GitHub Pages kann übliche Besuchsdaten protokollieren.', 'privacy-policy':'Datenschutzhinweise', support:'Unterstützen', invalid:'Der Link enthält kein gültiges Profil. Bitte um einen neuen QR-Code.', profileLabel:'Profilvorschau', duration:'Anruf', homeTitle:'Steuerung mit einem Tippen', homeIntro:'GSM-Tore, Garagentore und Schranken. Auf dem Handy, der Wear OS Uhr und im Auto.', download:'Bei Google Play laden', homeRoute:'Installiere GateCall, erstelle ein Profil und wähle deine SIM.', invalidTitle:'Ungültiger Link', invalidIntro:'Dieses Profil konnte nicht geladen werden.', invalidRoute:'Du kannst die App auch ohne ein geteiltes Profil installieren.'}
  };
  const element = id => document.getElementById(id);
  let page = {type:'home'};
  const requested = (navigator.language || 'en').slice(0, 2).toLowerCase();
  let language = requested === 'sk' ? 'cs' : (copy[requested] ? requested : 'en');

  function render() {
    const text = copy[language];
    document.documentElement.lang = language;
    element('language').value = language;
    element('language').setAttribute('aria-label', text.language);
    element('profile').setAttribute('aria-label', text.profileLabel);
    for (const id of ['title','intro','review','open','route','help-title','help-text',
      'install','after-install','privacy-title','privacy','privacy-policy','support','invalid']) {
      element(id).textContent = text[id];
    }
    const valid = page.type === 'profile';
    element('profile').hidden = !valid;
    element('review').hidden = !valid;
    element('after-install').hidden = !valid;
    element('invalid').hidden = page.type !== 'invalid';
    element('open').href = valid ? page.openUrl : playUrl;
    element('install').href = valid ? page.installUrl : playUrl;
    element('name').textContent = valid ? page.profile.name : '';
    element('number').textContent = valid ? page.profile.number : '';
    element('duration').textContent = valid ? `${text.duration} ${page.profile.duration} s` : '';
    element('profile').dataset.color = valid ? page.profile.color : 'green';
    element('symbol').src = `assets/profile-${valid ? page.profile.icon : 'gate'}.svg`;
    if (!valid) {
      element('title').textContent = page.type === 'invalid' ? text.invalidTitle : text.homeTitle;
      element('intro').textContent = page.type === 'invalid' ? text.invalidIntro : text.homeIntro;
      element('open').textContent = text.download;
      element('route').textContent = page.type === 'invalid' ? text.invalidRoute : text.homeRoute;
    }
    document.title = `GateCall — ${element('title').textContent}`;
  }

  function readFragment() {
    const fragment = location.hash;
    // Keep profile data out of the browser history entry; only retain it in memory.
    if (fragment) history.replaceState(null, '', location.pathname);
    page = {type: fragment ? 'invalid' : 'home'};
    if (fragment) {
      try {
        page = {type:'profile', profile:profileCodec.parseProfilePayload(fragment),
          openUrl:profileCodec.profileOpenUrl(fragment), installUrl:profileCodec.profileInstallUrl(fragment)};
      } catch (_) { /* Invalid links never retain an earlier profile or its launch capability. */ }
    }
    render();
  }

  element('language').addEventListener('change', () => {
    language = copy[element('language').value] ? element('language').value : 'en';
    render();
  });
  events.addEventListener('hashchange', readFragment);
  readFragment();
}

if (typeof module !== 'undefined') module.exports = {initProfilePage};
if (typeof document !== 'undefined') initProfilePage({document, location, history, navigator, events:window});
