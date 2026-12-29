// Anonymous 💛 counts, shared by the site (index.html) and the app (appli/index.html).
// Saving a favourite adds one to a public total for that idea, book or game; removing it takes one away.
// Only the item key is sent (e.g. "a:3002", "b:gruffalo", "g:uno"): no identifier, no list of favourites.
// Favourites saved before this existed are never sent: only a tap made on this version counts.
(function(){
'use strict';
var URL_='https://playnow-counter.izutech-pau.workers.dev';
var SENT='play.hearts';// keys this device has already added to the totals, so each counts once at most
var counts={},queue=Promise.resolve();
function live(){return location.hostname==='play.izutech.fr';}
function sent(){try{var l=JSON.parse(localStorage.getItem(SENT)||'[]');return Array.isArray(l)?l:[];}catch(e){return [];}}
function save(l){try{localStorage.setItem(SENT,JSON.stringify(l));return true;}catch(e){return false;}}
// Favourites are stored as "age:id"; the same idea can appear under several ages, so its count ignores the age.
function key(fav){var p=String(fav).split(':');return (p[0]==='b'||p[0]==='g'?p[0]:'a')+':'+p[1];}
function set(fav,on){
  if(!live()||!window.fetch||String(fav).indexOf('m:')===0)return;// Ensemble questions and little ideas: saved on the device only
  var k=key(fav);
  queue=queue.then(function(){// one at a time, so quick taps on and off end in the right state
    var has=sent().indexOf(k)>=0;
    if(on===has||!save(sent()))return;// nothing to change, or storage blocked: we could not tell a second tap from a first
    return fetch(URL_+'/heart',{method:'POST',body:(on?'+':'-')+k,keepalive:true}).then(function(r){
      if(!r.ok)return;
      var l=sent().filter(function(x){return x!==k;});if(on)l.push(k);save(l);
    });
  }).catch(function(){});
}
function fill(e){var n=counts[e.getAttribute('data-heart')];if(!n)return;e.textContent=e.getAttribute('data-label').replace('{n}',n);e.hidden=false;}
// Small label, hidden until enough families have saved the item (the server only returns totals of 5 or more)
function badge(fav,label,cls){var e=document.createElement('span');e.className=cls||'hearts';e.hidden=true;e.setAttribute('data-heart',key(fav));e.setAttribute('data-label',label);fill(e);return e;}
if(live()&&window.fetch)fetch(URL_+'/hearts').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
  counts=(d&&d.hearts)||{};document.querySelectorAll('[data-heart]').forEach(fill);}).catch(function(){});
window.PNHearts={set:set,badge:badge,key:key};
})();
