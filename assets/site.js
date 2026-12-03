// Runs on every page. Works out which link was opened and fills the page in.
(function () {
  const $ = function (id) { return document.getElementById(id); };
  const params = new URLSearchParams(location.search);

  // Invite: /j/<code> arrives here as /j/?code=<code>, see 404.html. The app's own scanner accepts
  // the same characters.
  if ($('invite')) {
    const j = (params.get('code') || '').match(/^([A-Za-z0-9-]{4,32})$/);
    if (j) {
      const code = j[1].toUpperCase();
      $('code').textContent = code;
      $('open').href = 'mubarakan://event/preview?code=' + encodeURIComponent(code);
      $('copy').onclick = function () {
        const done = function (text) { $('copy').textContent = text; };
        if (!navigator.clipboard) return done('Press and hold the code to copy it');
        navigator.clipboard.writeText(code).then(
          function () { done('Code copied'); },
          function () { done('Press and hold the code to copy it'); }
        );
      };
    } else {
      $('invite').hidden = true;
      $('bad').hidden = false;
    }
  }

  // Shared post: /p/<id> arrives here as /p/?id=<id>.
  if ($('post')) {
    const p = (params.get('id') || '').match(/^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i);
    if (p) $('open').href = 'mubarakan://post?id=' + p[1];
  }

  // Supabase sends people to the home page after an email link, with the result after # (or ?).
  if ($('mail')) {
    const q = new URLSearchParams(location.hash.slice(1));
    const get = function (k) { return q.get(k) || params.get(k); };
    let title, text;
    if (get('error') || get('error_code')) {
      title = 'This link did not work';
      text = 'It may have expired or been used already. Try signing in to the app first. If that does not work, ask for a new email from the app.';
    } else if (get('message')) {
      title = 'One more step';
      text = 'This address is confirmed. Now open the email we sent to your other address and confirm there too.';
    } else if (get('access_token') || get('code')) {
      title = 'Email confirmed';
      text = 'You can close this page and go back to the Mubarakan app.';
    }
    if (title) {
      // The link carries a sign-in token: take it out of the address bar and history.
      history.replaceState(null, '', '/');
      document.title = title + ' | Mubarakan';
      $('mail-title').textContent = title;
      $('mail-text').textContent = text;
      $('landing').hidden = true;
      $('mail').hidden = false;
      document.body.className = 'card-page';
      $('logo').src = '/assets/logo-red.png';
    }
  }
})();
