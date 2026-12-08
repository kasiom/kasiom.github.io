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
if (typeof module !== 'undefined') module.exports = {decodeProfile, profileInstallUrl, profileOpenUrl, parseProfilePayload};
