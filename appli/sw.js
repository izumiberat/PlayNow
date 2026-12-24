// Play Now (web app) — keeps the app and the activities available offline.
// Bump VERSION whenever appli/ files or activity files change.
var VERSION = 'playnow-appli-v115';
var SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png', '../assets/js/hearts.js'];
// Activities in the main languages (FR/EN/JA), moments and songs. German, Spanish, Arabic, Ukrainian and Dari files are cached the first time they are used.
var DATA = [
  '../assets/json/activities-0-2-en.json',
  '../assets/json/activities-0-2-fr.json',
  '../assets/json/activities-0-2-jp.json',
  '../assets/json/activities-13-16-en.json',
  '../assets/json/activities-13-16-fr.json',
  '../assets/json/activities-13-16-jp.json',
  '../assets/json/activities-3-5-en.json',
  '../assets/json/activities-3-5-fr.json',
  '../assets/json/activities-3-5-jp.json',
  '../assets/json/activities-6-8-en.json',
  '../assets/json/activities-6-8-fr.json',
  '../assets/json/activities-6-8-jp.json',
  '../assets/json/activities-9-12-en.json',
  '../assets/json/activities-9-12-fr.json',
  '../assets/json/activities-9-12-jp.json',
  '../assets/json/moments.json',
  '../assets/json/songs.json',
  '../assets/json/books.json',
  '../assets/json/games.json',
  '../assets/json/birthday.json',
  '../assets/json/stuck.json'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL).then(function () { return Promise.all(DATA.map(function (u) { return c.add(u).catch(function () {}); })); }); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Network first (so updates show up), cache as fallback when offline.
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    // no-cache: always ask the server if the file changed, so updates show up at once
    fetch(req, { cache: 'no-cache' }).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()); });
    })
  );
});
