/* Fits each embedded kelp plot's iframe to the height of its content.
   On the host page, give the iframe the attribute data-kelp-embed and load this
   file once with a script tag. site/embed.html has a snippet to copy. */
(function () {
  'use strict';
  window.addEventListener('message', function (event) {
    var message = event.data;
    if (!message || message.type !== 'caloos-kelp:height' || !(message.height > 0)) return;
    var frames = document.querySelectorAll('iframe[data-kelp-embed]');
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow === event.source) frames[i].style.height = Math.ceil(message.height) + 'px';
    }
  });
  // A plot reports its height when it loads, which can be before this script is listening.
  // Ask every plot again now, and whenever one finishes loading.
  function ask(frame) {
    try { frame.contentWindow.postMessage({ type: 'caloos-kelp:measure' }, '*'); } catch (error) { /* frame not ready yet */ }
  }
  function askAll() {
    var frames = document.querySelectorAll('iframe[data-kelp-embed]');
    for (var i = 0; i < frames.length; i++) {
      ask(frames[i]);
      if (!frames[i].kelpAsked) { frames[i].kelpAsked = true; frames[i].addEventListener('load', function () { ask(this); }); }
    }
  }
  askAll();
  document.addEventListener('DOMContentLoaded', askAll);
  window.addEventListener('load', askAll);
})();
