(function () {
  var $ = function (id) { return document.getElementById(id); };

  // award categories: moves one card every 4s; pauses on hover, focus or touch
  var track = $('catTrack'), paused = false;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function move(dir) {
    var step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    var max = track.scrollWidth - track.clientWidth, x = track.scrollLeft + dir * step;
    if (dir > 0 && track.scrollLeft >= max - 4) x = 0;
    if (dir < 0 && track.scrollLeft <= 4) x = max;
    track.scrollTo({ left: x, behavior: reduce ? 'auto' : 'smooth' });
  }
  $('catPrev').addEventListener('click', function () { move(-1); });
  $('catNext').addEventListener('click', function () { move(1); });
  var panel = track.parentElement;
  ['mouseenter', 'focusin', 'touchstart'].forEach(function (e) { panel.addEventListener(e, function () { paused = true; }, { passive: true }); });
  ['mouseleave', 'focusout'].forEach(function (e) { panel.addEventListener(e, function () { paused = false; }); });
  if (!reduce) setInterval(function () { if (!paused && !document.hidden) move(1); }, 4000);

  // partners: filter, tap to flip, details dialog
  var tabs = $('partnerTabs').querySelectorAll('button'), cards = $('partnerGrid').querySelectorAll('.partner-card');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) { t.classList.toggle('active', t === tab); t.setAttribute('aria-pressed', t === tab); });
      cards.forEach(function (c) { c.hidden = tab.dataset.type !== 'all' && c.dataset.type !== tab.dataset.type; });
    });
  });
  var modal = $('partnerModal');
  cards.forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (!e.target.closest('.partner-more')) card.classList.toggle('flipped');
    });
    var btn = card.querySelector('button.partner-more');
    if (btn) btn.addEventListener('click', function () {
      $('partnerModalLogo').src = card.querySelector('img').src;
      $('partnerModalName').textContent = card.querySelector('.partner-name').textContent;
      $('partnerModalType').textContent = card.querySelector('.partner-type').textContent;
      $('partnerModalDesc').innerHTML = card.querySelector('.partner-full').innerHTML;
      $('partnerModalLink').href = card.dataset.url;
      modal.showModal();
      modal.scrollTop = 0;
    });
  });
  modal.querySelector('.modal-close').addEventListener('click', function () { modal.close(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });

  // contact form: mail.php replies with JSON { success, message }
  var form = $('contactForm'), popup = $('formPopup'), submit = form.querySelector('.submit'), label = submit.querySelector('span');
  function say(text) { $('popupMessage').textContent = text; popup.showModal(); }
  $('closePopup').addEventListener('click', function () { popup.close(); });
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    label.textContent = 'Sending...';
    try {
      var res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok || !data.success) throw new Error(data.message || 'Your message could not be sent. Please try again.');
      form.reset();
      say(data.message || 'Thank you! Your message has been sent successfully.');
    } catch (err) {
      say(err instanceof TypeError ? 'Unable to connect to the server. Please try again.' : err.message);
    } finally {
      submit.disabled = false;
      label.textContent = 'Submit';
    }
  });

  // side dots
  var dots = document.querySelectorAll('.scroll-dots a');
  function mark() {
    var probe = scrollY + innerHeight * 0.35, current = dots[0];
    dots.forEach(function (d) { if ($(d.dataset.target).offsetTop <= probe) current = d; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = dots[dots.length - 1];
    dots.forEach(function (d) { d.classList.toggle('active', d === current); });
  }
  addEventListener('scroll', mark, { passive: true });
  mark();
})();
