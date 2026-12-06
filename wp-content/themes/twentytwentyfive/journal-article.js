/* Article page layout: content + sticky right sidebar, reading progress, reviews section. */
(function () {
  if (!document.body.classList.contains('single-post')) return;
  var ec = document.querySelector('.entry-content');
  if (!ec) return;

  var ARTICLES = [
    { t: 'Build a Website Without Coding: What Every Beginner Should Know', u: '/2026/12/05/build-a-website-without-coding/', c: 'Web Development' },
    { t: 'Off-Page SEO Techniques: How to Build a Strong Website Reputation', u: '/2026/12/05/off-page-seo-techniques/', c: 'SEO & Digital Marketing' },
    { t: '7 Canva Design Tips for Beginners to Create Professional Graphics', u: '/2026/12/05/canva-design-tips-for-beginners/', c: 'Digital Tools & Technology' }
  ];
  var TOPICS = [
    ['Web Development', '/category/web-development/'],
    ['SEO & Digital Marketing', '/category/seo/'],
    ['Digital Tools & Technology', '/category/digital-tools-technology/']
  ];
  var REVIEW_EMAIL = 'muqadas.freelance@gmail.com';
  var path = location.pathname.replace(/index\.html$/, '');
  var title = (document.querySelector('h1') || {}).textContent || document.title;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }

  /* ---- reading progress bar ---- */
  var bar = el('div', 'j-progress');
  document.body.appendChild(bar);
  function onScroll() {
    var r = ec.getBoundingClientRect();
    var total = r.height - window.innerHeight * 0.5;
    var done = Math.min(Math.max(-r.top + window.innerHeight * 0.3, 0), total);
    bar.style.width = (total > 0 ? (done / total) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- reading time chip ---- */
  var words = (ec.textContent || '').trim().split(/\s+/).length;
  var mins = Math.max(1, Math.round(words / 220));
  var meta = document.querySelector('h1');
  if (meta) {
    var chip = el('div', 'j-readtime', '<span>&#9201;</span> ' + mins + ' min read');
    meta.parentNode.insertBefore(chip, meta.nextSibling);
  }

  /* ---- two-column layout ---- */
  var wrap = el('div', 'j-article-wrap');
  var main = el('div', 'j-main');
  var aside = el('aside', 'j-aside');
  aside.setAttribute('aria-label', 'Article sidebar');
  var host = ec.closest('.wp-block-group') || ec.parentNode;
  host.parentNode.insertBefore(wrap, host);
  wrap.appendChild(main);
  wrap.appendChild(aside);
  main.appendChild(ec);
  host.style.display = 'none';

  /* ---- sidebar: author ---- */
  aside.appendChild(el('section', 'j-card j-author',
    '<div class="j-author-top"><div class="j-avatar">M</div>' +
    '<div><strong>Muqadas</strong><span>Writer &amp; learner</span></div></div>' +
    '<p>Practical guides to websites, SEO and digital tools, explained in plain language.</p>' +
    '<a class="j-link" href="/author/muqadas/">More from Muqadas &rarr;</a>'));

  /* ---- sidebar: table of contents ---- */
  var heads = Array.prototype.filter.call(ec.querySelectorAll('h2[id]'), function (h) {
    return h.id !== 'table-of-contents' && !/^(faq|frequently)/i.test(h.textContent);
  });
  if (heads.length) {
    var toc = el('section', 'j-card j-toc', '<h3>On this page</h3>');
    var ol = el('ol');
    heads.forEach(function (h) {
      var li = el('li', null, '<a href="#' + h.id + '">' + esc(h.textContent.replace(/^\d+\.\s*/, '')) + '</a>');
      ol.appendChild(li);
    });
    toc.appendChild(ol);
    aside.appendChild(toc);
    var links = toc.querySelectorAll('a');
    var spy = function () {
      var cur = 0;
      heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < 140) cur = i; });
      Array.prototype.forEach.call(links, function (a, i) { a.classList.toggle('on', i === cur); });
    };
    window.addEventListener('scroll', spy, { passive: true });
    spy();
  }

  /* ---- sidebar: share ---- */
  var url = encodeURIComponent(location.href.split('#')[0]);
  var ttl = encodeURIComponent(title.trim());
  var share = el('section', 'j-card j-share', '<h3>Share this article</h3>');
  share.appendChild(el('div', 'j-share-row',
    '<a href="https://wa.me/?text=' + ttl + '%20' + url + '" target="_blank" rel="noopener">WhatsApp</a>' +
    '<a href="https://www.linkedin.com/sharing/share-offsite/?url=' + url + '" target="_blank" rel="noopener">LinkedIn</a>' +
    '<button type="button" class="j-copy">Copy link</button>'));
  aside.appendChild(share);
  share.querySelector('.j-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject())
      .then(function () { b.textContent = 'Copied!'; })
      .catch(function () { b.textContent = 'Copy from address bar'; });
    setTimeout(function () { b.textContent = 'Copy link'; }, 2000);
  });

  /* ---- sidebar: more articles ---- */
  var more = el('section', 'j-card j-more', '<h3>More articles</h3>');
  ARTICLES.filter(function (a) { return a.u !== path; }).forEach(function (a) {
    more.appendChild(el('a', 'j-more-item', '<small>' + esc(a.c) + '</small><span>' + esc(a.t) + '</span>'));
    more.lastChild.href = a.u;
  });
  aside.appendChild(more);

  /* ---- sidebar: topics ---- */
  var topics = el('section', 'j-card j-topics', '<h3>Topics</h3>');
  var tl = el('div', 'j-tags');
  TOPICS.forEach(function (t) { var a = el('a', null, esc(t[0])); a.href = t[1]; tl.appendChild(a); });
  topics.appendChild(tl);
  aside.appendChild(topics);

  /* ---- reviews & comments (below the article) ---- */
  var rev = el('section', 'j-reviews');
  rev.id = 'reviews';
  rev.innerHTML =
    '<div class="j-reviews-head"><span class="eyebrow">Your voice</span><h2>Rate this article &amp; leave a comment</h2>' +
    '<p>Was it helpful? Tell Muqadas what worked and what you would like to read next.</p></div>' +
    '<form class="j-review-form" novalidate>' +
    '<div><span class="j-lbl">Your rating</span>' +
    '<fieldset class="j-stars"><legend class="screen-reader-text">Your rating</legend>' +
    [5, 4, 3, 2, 1].map(function (n) {
      return '<input type="radio" name="rating" id="star' + n + '" value="' + n + '"><label for="star' + n + '" title="' + n + ' star' + (n > 1 ? 's' : '') + '">&#9733;</label>';
    }).join('') + '</fieldset></div>' +
    '<div class="j-row"><label>Name<input type="text" name="name" maxlength="60" placeholder="Your name" required></label>' +
    '<label>Email <small>(optional, never shown)</small><input type="email" name="email" maxlength="80" placeholder="you@example.com"></label></div>' +
    '<label>Comment<textarea name="comment" rows="5" maxlength="1000" placeholder="Write your review or question..." required></textarea></label>' +
    '<button type="submit" class="wp-element-button">Send review</button>' +
    '<p class="j-note" role="status" aria-live="polite">Reviews are sent to the author by email, so no account is needed.</p>' +
    '</form>';
  main.appendChild(rev);

  var form = rev.querySelector('form');
  var note = rev.querySelector('.j-note');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var rating = (form.querySelector('input[name=rating]:checked') || {}).value;
    if (!rating) { note.textContent = 'Please choose a star rating first.'; note.className = 'j-note err'; return; }
    if (!f.name.value.trim() || f.comment.value.trim().length < 5) {
      note.textContent = 'Please add your name and a short comment.'; note.className = 'j-note err'; return;
    }
    if (f.email.value && !/^\S+@\S+\.\S+$/.test(f.email.value)) {
      note.textContent = 'That email address does not look right.'; note.className = 'j-note err'; return;
    }
    var body = 'Article: ' + title.trim() + '\n' + location.href.split('#')[0] +
      '\nRating: ' + rating + '/5\nName: ' + f.name.value.trim() +
      (f.email.value ? '\nEmail: ' + f.email.value.trim() : '') +
      '\n\nComment:\n' + f.comment.value.trim();
    location.href = 'mailto:' + REVIEW_EMAIL + '?subject=' + encodeURIComponent('Review: ' + title.trim()) +
      '&body=' + encodeURIComponent(body);
    note.textContent = 'Thank you! Your email app has opened. Press send to deliver your review.';
    note.className = 'j-note ok';
  });
})();
