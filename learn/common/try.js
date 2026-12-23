/* Kramavriddhi Learn: "Try one question" on the public skill pages (built by learn/_src/skill_pages.py).
   The page works without this file: the options are a plain list and the answer is folded. Here the options become buttons.
   Analytics gets only "someone tried the question of this skill": never the card or whether the answer was right (owner decision D6 is open). */
(function () {
  'use strict';
  var box = document.querySelector('[data-try]'), list = box && box.querySelector('.skopts'), fold = box && box.querySelector('details'), start = document.querySelector('.skgo');
  if (!list || !fold || !start) return;
  var row = document.createElement('div');
  row.className = 'choices';
  row.setAttribute('role', 'group');
  row.setAttribute('aria-labelledby', 'try-q');
  [].forEach.call(list.children, function (li, n) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'choice';
    b.innerHTML = '<span class="key" aria-hidden="true">' + 'ABCD'.charAt(n) + '</span><span class="opt"></span>';
    b.lastChild.innerHTML = li.innerHTML;
    if (li.hasAttribute('data-ok')) b.kvOk = true;
    row.appendChild(b);
  });
  list.parentNode.replaceChild(row, list);
  fold.hidden = true;
  row.addEventListener('click', function (e) {
    var hit = e.target.closest('.choice');
    if (!hit || hit.disabled) return;
    [].forEach.call(row.children, function (b) {
      b.disabled = true;
      if (!b.kvOk && b !== hit) return;
      b.className += b.kvOk ? ' right' : ' wrong';
      b.setAttribute('aria-label', (b.kvOk ? 'Correct answer: ' : 'Your answer, wrong: ') + b.lastChild.textContent);
    });
    var res = document.createElement('div'), go = start.cloneNode(true);
    res.className = 'dres';
    res.innerHTML = '<p class="verdict" tabindex="-1">' + (hit.kvOk ? '✓ Correct!' : '✗ Not quite.') + '</p>';
    res.appendChild(fold.querySelector('.skwhy'));
    go.className = 'btn go';
    res.appendChild(go);
    box.className += hit.kvOk ? ' is-right' : ' is-wrong';
    box.replaceChild(res, fold);
    res.firstChild.focus({ preventScroll: true });
    res.scrollIntoView({ block: 'nearest', behavior: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (window.gtag) try { gtag('event', 'skill_try', { skill: box.getAttribute('data-try') }); } catch (err) { /* ignore */ }
  });
})();
