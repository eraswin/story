/* Shared deck engine for every story.
   A story's script.js draws its own pictures with the helpers below, then calls
     Story.onLeave(fn)                    stop anything running when the reader changes slide
     Story.start({slug, names, recall})   slug: the story's folder, to link the stories before and after
                                          it (from assets/stories.js) beside the recall cards
                                          names: short label per slide for the progress bar
                                          recall: [[question, answer], ...] for the #qa cards
   It expects the markup in stories/<name>/index.html: #steps, #deck > .slide, #back, #next,
   #count, #nextName, optional #say, #qa, #revealAll, #restart and .tools.
   A previous year exam question is a <section class="slide xq"> placed after the slide that makes it
   answerable; the engine labels it, marks its progress step and wires up its options (see below). */
window.Story = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f1 = v => Math.round(v * 10) / 10;

  /* a smooth Catmull-Rom curve through points, as SVG "C" segments (prefix it with "M" + the first point) */
  const smooth = p => {
    let d = '';
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += `C${f1(b[0] + (c[0] - a[0]) / 6)},${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)},${f1(c[1] - (e[1] - b[1]) / 6)} ${c[0]},${c[1]}`;
    }
    return d;
  };
  /* a point in a viewBox [x, y, w, h] as % of the picture, to place HTML over an svg */
  const pct = (vb, [x, y]) => [(x - vb[0]) / vb[2] * 100, (y - vb[1]) / vb[3] * 100];
  const place = (el, vb, pt) => { const [x, y] = pct(vb, pt); el.style.left = x + '%'; el.style.top = y + '%'; };
  /* fill a note box with a heading and a paragraph (the story's own text) */
  /* optional: yr (a date above the heading), who (a small label), why (a "Why it mattered" box, labelled whyl),
     and ft, the one-line title over the slide's picture (.figt) */
  const note = (el, o) => {
    el.innerHTML = (o.yr ? `<span class="yr">${o.yr}</span>` : '') + (o.who ? `<span class="who">${o.who}</span>` : '') + `<h3>${o.h}</h3><p>${o.p}</p>` +
      (o.why ? `<p class="why"><b>${o.whyl || 'Why it mattered:'}</b> ${o.why}</p>` : '');
    const sl = o.ft && el.closest('.slide'), ft = sl && $('.figt', sl);
    if (ft) ft.textContent = o.ft;
  };

  const leave = [];
  const onLeave = fn => leave.push(fn);

  function start({ slug, names, recall } = {}) {
    const deck = $('#deck'), slides = $$('.slide', deck);
    /* previous year exam questions (.slide.xq) sit among the slides; a story's names list only its own
       slides, so each question slide gets its label here and the rest keep theirs */
    const isQ = slides.map(s => s.classList.contains('xq'));
    if (names && names.length !== slides.length) { let k = 0; names = slides.map((s, i) => isQ[i] ? 'Previous year question' : names[k++]); }
    names = names || slides.map(s => s.getAttribute('aria-label'));

    /* a note that starts blank says what the picture is (.figt) and what to do with it (.xp) */
    slides.forEach(sl => {
      const cap = $('.cap.note', sl), ft = $('.figt', sl), xp = $('.xp', sl);
      if (cap && !cap.innerHTML.trim() && ft && xp && ft.textContent.trim()) cap.innerHTML = `<h3>${ft.textContent}</h3><p>${xp.textContent}.</p>`;
    });

    /* a chain of events (.pic.chain holding a .track of steps): a Next button after the note leads to the
       next step and brings the picture back into view (the page scrolls, not the deck) */
    $$('.pic.chain', deck).forEach(pic => {
      const sl = pic.closest('.slide'), cap = $('.cap.note', sl), track = $('.track', pic);
      if (!cap || !track) return;
      const btn = document.createElement('button');
      btn.className = 'nextstep'; btn.type = 'button'; cap.after(btn);
      const next = () => { const c = $('button[aria-pressed=true]', track); return c && c.nextElementSibling; };
      const upd = () => { const n = next(); btn.hidden = !n; if (n) btn.innerHTML = `Next: ${[...n.childNodes].map(c => c.textContent.trim()).join(' ')} <span aria-hidden="true">→</span>`; };
      new MutationObserver(upd).observe(track, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
      upd();
      btn.addEventListener('click', () => {
        const n = next(); if (!n) return;
        n.click();
        const top = pic.getBoundingClientRect().top;
        if (top < 0) window.scrollBy({ top: top - 8, behavior: RM ? 'auto' : 'smooth' });
      });
    });

    /* read aloud: every .say element on the current slide */
    const sayBtn = $('#say'), synth = window.speechSynthesis;
    function hush() {
      try { synth && synth.cancel(); } catch (e) {}
      if (!sayBtn) return;
      sayBtn.setAttribute('aria-pressed', 'false');
      $('span', sayBtn).textContent = 'Listen';
    }
    if (sayBtn && synth && window.SpeechSynthesisUtterance) {
      sayBtn.hidden = false;
      sayBtn.addEventListener('click', () => {
        try {
          if (sayBtn.getAttribute('aria-pressed') === 'true') { hush(); return; }
          const txt = $$('.say', slides[cur]).map(e => e.textContent.replace(/\s+/g, ' ').trim()).join('. ');
          const u = new SpeechSynthesisUtterance(txt), vs = synth.getVoices();
          u.voice = vs.find(v => /en[-_]IN/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
          u.rate = .95;
          u.onend = u.onerror = hush;
          synth.cancel(); synth.speak(u);
          sayBtn.setAttribute('aria-pressed', 'true');
          $('span', sayBtn).textContent = 'Stop';
        } catch (e) { sayBtn.hidden = true; }
      });
    }

    /* recall cards */
    const qa = $('#qa');
    if (qa && recall) {
      qa.innerHTML = recall.map(([q], i) => `<button aria-expanded="false" data-i="${i}"><b>${q}</b><span>Tap to check</span></button>`).join('');
      const flip = (b, on) => { b.setAttribute('aria-expanded', on); $('span', b).textContent = on ? recall[+b.dataset.i][1] : 'Tap to check'; };
      qa.addEventListener('click', e => { const b = e.target.closest('button'); if (b) flip(b, b.getAttribute('aria-expanded') !== 'true'); });
      const all = $('#revealAll');
      if (all) all.addEventListener('click', () => {
        const open = $$('button', qa).every(b => b.getAttribute('aria-expanded') === 'true');
        $$('button', qa).forEach(b => flip(b, !open));
        all.textContent = open ? 'Show all answers' : 'Hide all answers';
      });
    }

    /* links to the stories before and after this one, in time order */
    const list = window.STORIES || [], at = list.findIndex(s => s.slug === slug), tools = $('.tools');
    if (tools && at >= 0) {
      const link = (s, label, cls) => `<a class="ghost ${cls}" href="../${s.slug}/index.html">${label}: ${s.title}</a>`;
      tools.insertAdjacentHTML('beforeend',
        (list[at - 1] ? link(list[at - 1], 'Before this', 'prev') : '') +
        (list[at + 1] ? link(list[at + 1], 'Next story', 'go') : ''));
    }

    /* previous year questions: each .pq holds one button.pqo per option (data-k = A, B, C, D) and one hidden
       .pqx per option with its explanation (an h3, then a p); data-ans names the right one and data-back the
       slides that teach it. Tapping an option marks it and explains it in the note; .pqshow gives the answer
       and why the others are wrong. A written question (.pq.essay) has one button per point of an answer
       (data-k = 1, 2, ...) and a .pqend conclusion; .pqshow lists every point. */
    $$('.slide.xq', deck).forEach(sl => {
      const pq = $('.pq', sl), cap = $('.cap.note', sl), show = $('.pqshow', sl);
      if (!pq || !cap) return;
      const essay = pq.classList.contains('essay'), xs = $$('.pqx', pq), ans = pq.dataset.ans;
      const back = (pq.dataset.back || '').split(/\s+/).map(id => slides.findIndex(s => s.id === id)).filter(i => i >= 0)
        .map(i => `<button class="pqback" type="button" data-go="${i}"><span aria-hidden="true">←</span> Slide ${i + 1}: ${names[i]}</button>`).join('');
      const foot = back ? `<p class="pqbk"><b>Learnt on</b> ${back}</p>` : '';
      const ex = k => $(`.pqx[data-k="${k}"]`, pq);
      const mark = b => {
        const ok = b.dataset.k === ans;
        b.classList.add(ok ? 'ok' : 'no');
        if (!$('.pqm', b)) b.insertAdjacentHTML('beforeend', `<i class="pqm">${ok ? 'Right' : 'Wrong'}</i>`);
        return ok;
      };
      $$('.pqo', pq).forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.k;
        if (essay) { b.classList.add('seen'); cap.innerHTML = `<span class="who">Point ${k} of ${xs.length}</span>${ex(k).innerHTML}${foot}`; return; }
        const ok = mark(b);
        cap.innerHTML = `<span class="who">Answer ${k}: ${ok ? 'right' : 'not this one'}</span>${ex(k).innerHTML}${foot}`;
      }));
      if (show) show.addEventListener('click', () => {
        if (essay) {
          $$('.pqo', pq).forEach(b => b.classList.add('seen'));
          const all = xs.map(x => `<li><b>${$('h3', x).textContent}.</b> ${$('p', x).innerHTML}</li>`).join(''), end = $('.pqend', pq);
          cap.innerHTML = `<span class="who">Points for your answer</span><ol class="pqrest">${all}</ol>${end ? end.innerHTML : ''}${foot}`;
          return;
        }
        $$('.pqo', pq).forEach(b => { if (b.dataset.k === ans) mark(b); });
        const rest = xs.filter(x => x.dataset.k !== ans).map(x => `<li><b>${x.dataset.k}</b> ${$('p', x).innerHTML}</li>`).join('');
        cap.innerHTML = `<span class="who">The answer is ${ans}</span>${ex(ans).innerHTML}<h4>Why not the others</h4><ul class="pqrest">${rest}</ul>${foot}`;
      });
    });
    deck.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });

    /* navigation */
    const steps = $('#steps');
    steps.innerHTML = names.map((n, i) => `<button data-i="${i}"${isQ[i] ? ' class="xq"' : ''}><span>${n}</span></button>`).join('');
    let cur = 0;
    const fitHeight = () => { deck.style.height = slides[cur].offsetHeight + 'px'; };
    const ro = new ResizeObserver(fitHeight);
    slides.forEach(s => ro.observe(s));
    function setCur(i) {
      if (i !== cur) { leave.forEach(fn => fn()); hush(); }
      cur = i; fitHeight();
      $$('button', steps).forEach((b, j) => {
        if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        b.classList.toggle('done', j < i);
      });
      slides.forEach((s, j) => { s.inert = j !== i; });
      $('#count').textContent = `${i + 1} / ${slides.length}`;
      $('#back').disabled = i === 0;
      $('#nextName').textContent = i < slides.length - 1 ? ': ' + names[i + 1] : '';
      $('#next').firstChild.textContent = i < slides.length - 1 ? 'Next ' : 'Finish ';
    }
    let target = null, tt = 0;
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      target = i; clearTimeout(tt); tt = setTimeout(() => { target = null; }, 1200);
      deck.scrollTo({ left: i * deck.clientWidth, behavior: RM ? 'auto' : 'smooth' });
      setCur(i);
      const top = $('.top').getBoundingClientRect().top;
      if (top < 0) window.scrollBy({ top, behavior: RM ? 'auto' : 'smooth' });
    }
    let raf = 0;
    deck.addEventListener('scroll', () => {
      /* focusing a control (Tab, scrollIntoView) can scroll the deck itself downwards and hide the
         top of the slide: move that scroll to the page instead, so the control stays where it is */
      const t = deck.scrollTop;
      if (t) { deck.scrollTop = 0; window.scrollBy(0, t); }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.round(deck.scrollLeft / deck.clientWidth);
        if (target !== null) { if (i !== target) return; target = null; }
        if (i !== cur) setCur(i);
      });
    });
    addEventListener('resize', () => { deck.scrollLeft = cur * deck.clientWidth; });
    $('#back').addEventListener('click', () => go(cur - 1));
    $('#next').addEventListener('click', () => go(cur < slides.length - 1 ? cur + 1 : 0));
    const restart = $('#restart');
    if (restart) restart.addEventListener('click', () => go(0));
    steps.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
    addEventListener('keydown', e => {
      if (e.target.closest('input,textarea,select')) return;
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
    });
    setCur(0);
  }

  return { $, $$, RM, f1, smooth, pct, place, note, onLeave, start };
})();
