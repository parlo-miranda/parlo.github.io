// Top-right profile button + "words to review" button, shared by all Parlo pages.
(function () {
  // ---- Wrong-words store (shared helper on window.ParloWrong) ----
  if (!window.ParloWrong) {
    const KEY = 'parlo.wrongWords';

    function read() {
      try {
        const list = JSON.parse(localStorage.getItem(KEY) || '[]');
        return Array.isArray(list) ? list.filter(w => w && w.fr) : [];
      } catch (e) { return []; }
    }
    function write(list) {
      try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    }
    window.ParloWrong = {
      list: read,
      add: function (word) {
        if (!word || !word.fr) return;
        const list = read();
        const id = word.audio || word.fr;
        const found = list.find(w => (w.audio || w.fr) === id);
        if (found) {
          found.count = (Number(found.count) || 1) + 1;
          found.lastSeen = Date.now();
        } else {
          list.push({
            fr: word.fr,
            en: word.en || '',
            audio: word.audio || '',
            count: 1,
            lastSeen: Date.now()
          });
        }
        write(list);
        if (window.ParloWrong._refreshBadge) window.ParloWrong._refreshBadge();
      },
      remove: function (word) {
        if (!word) return;
        const list = read().filter(w => (w.audio || w.fr) !== (word.audio || word.fr));
        write(list);
        if (window.ParloWrong._refreshBadge) window.ParloWrong._refreshBadge();
      },
      count: function () { return read().length; }
    };
  }

  // ---- My Words store (window.ParloWords) ----
  if (!window.ParloWords) {
    const MY_KEY = 'parlo.myWords';
    function readMy() {
      try {
        const list = JSON.parse(localStorage.getItem(MY_KEY) || '[]');
        return Array.isArray(list) ? list.filter(w => w && w.fr) : [];
      } catch (e) { return []; }
    }
    function writeMy(list) {
      try { localStorage.setItem(MY_KEY, JSON.stringify(list)); } catch (e) {}
    }
    const keyOf = w => (w.audio || w.fr);
    window.ParloWords = {
      list: readMy,
      has: function (word) { return readMy().some(w => keyOf(w) === keyOf(word)); },
      add: function (word) {
        if (!word || !word.fr) return;
        const list = readMy();
        if (list.some(w => keyOf(w) === keyOf(word))) return;
        list.push({ fr: word.fr, en: word.en || '', audio: word.audio || '', added: Date.now() });
        writeMy(list);
      },
      remove: function (word) {
        writeMy(readMy().filter(w => keyOf(w) !== keyOf(word)));
      },
      count: function () { return readMy().length; }
    };
  }

  if (document.getElementById('parloProfileLink')) return;
  if (location.pathname.endsWith('/profile.html')) return;

  function makeBtn(id, href, icon, bg, title, top) {
    const a = document.createElement('a');
    a.id = id;
    a.href = href;
    a.setAttribute('aria-label', title);
    a.title = title;
    a.innerHTML = '<span style="font-size:20px;line-height:1;">' + icon + '</span>';
    a.style.cssText = [
      'position:fixed',
      'top:' + top + 'px',
      'right:20px',
      'width:46px',
      'height:46px',
      'border-radius:50%',
      'background:' + bg,
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'text-decoration:none',
      'box-shadow:0 2px 0 rgba(37,40,50,0.15)',
      'z-index:1000',
      'transition:box-shadow 0.15s ease'
    ].join(';');
    a.addEventListener('mouseenter', () => {
      a.style.boxShadow = '0 6px 14px rgba(37,40,50,0.18)';
    });
    a.addEventListener('mouseleave', () => {
      a.style.boxShadow = '0 2px 0 rgba(37,40,50,0.15)';
    });
    document.body.appendChild(a);
    return a;
  }

  makeBtn('parloProfileLink', 'profile.html', '👤', '#DE94A6', 'Your profile', 16);

  // ---- Second icon: My words + words to review (combined) ----
  const wrongBtn = makeBtn(
    'parloWordsLink', 'my-words.html', '⭐', '#8E3D56',
    'My words · Words to review', 72
  );

  const badge = document.createElement('span');
  badge.style.cssText = [
    'position:absolute',
    'top:-4px',
    'right:-4px',
    'min-width:20px',
    'height:20px',
    'padding:0 5px',
    'border-radius:10px',
    'background:#8E3D56',
    'color:#FAF5E0',
    'font:700 12px Georgia, serif',
    'display:none',
    'align-items:center',
    'justify-content:center',
    'box-shadow:0 2px 0 rgba(37,40,50,0.15)'
  ].join(';');
  wrongBtn.appendChild(badge);

  function refreshBadge() {
    const n = window.ParloWrong.count();
    if (n > 0) {
      badge.textContent = n > 99 ? '99+' : String(n);
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  }
  window.ParloWrong._refreshBadge = refreshBadge;
  refreshBadge();
})();
