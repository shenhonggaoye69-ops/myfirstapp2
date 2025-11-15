// Simple client-side helper to interact with Better Auth endpoints
// Tries a few common endpoint names used by Better Auth and displays session state.

async function tryFetch(path, options) {
  try {
    const res = await fetch(path, options);
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch(e) { json = { ok: text }; }
    return { ok: res.ok, status: res.status, body: json };
  } catch (e) {
    return { ok: false, status: 0, body: { error: String(e) } };
  }
}

function el(id) { return document.getElementById(id); }

async function renderAuth() {
  const container = el('auth-area');
  if (!container) return;

  // Try to get session from the auth handler
  const sessionRes = await tryFetch('/api/auth/session');
  if (!sessionRes.ok) {
    // also try alternative path
    await tryFetch('/api/auth/get-session');
  }

  let session = sessionRes.ok ? sessionRes.body : null;

  container.innerHTML = '';

  if (session && session.user) {
    const u = session.user;
    const div = document.createElement('div');
    div.innerHTML = `<span>ようこそ、${u.name || u.email}さん</span> <button id="signout">サインアウト</button>`;
    container.appendChild(div);
    el('signout').addEventListener('click', async () => {
      // try sign-out endpoints
      await tryFetch('/api/auth/sign-out', { method: 'POST' });
      await tryFetch('/api/auth/signout', { method: 'POST' });
      location.reload();
    });
    return;
  }

  // Not logged in: render sign-up and sign-in forms
  const signup = document.createElement('div');
  signup.innerHTML = `
    <h3>サインアップ</h3>
    <form id="signup-form">
      <input name="name" placeholder="表示名" />
      <input name="email" placeholder="メール" required />
      <input name="password" type="password" placeholder="パスワード" required />
      <button type="submit">サインアップ</button>
    </form>
    <div id="signup-result"></div>
  `;
  container.appendChild(signup);

  const signin = document.createElement('div');
  signin.innerHTML = `
    <h3>サインイン</h3>
    <form id="signin-form">
      <input name="email" placeholder="メール" required />
      <input name="password" type="password" placeholder="パスワード" required />
      <button type="submit">サインイン</button>
    </form>
    <div id="signin-result"></div>
  `;
  container.appendChild(signin);

  document.getElementById('signup-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body = { name: f.get('name'), email: f.get('email'), password: f.get('password') };
    // try a couple of endpoints in order
    let res = await tryFetch('/api/auth/sign-up', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) res = await tryFetch('/api/auth/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    el('signup-result').innerText = JSON.stringify(res.body);
    if (res.ok) location.reload();
  });

  document.getElementById('signin-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body = { email: f.get('email'), password: f.get('password') };
    let res = await tryFetch('/api/auth/sign-in', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) res = await tryFetch('/api/auth/signin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    el('signin-result').innerText = JSON.stringify(res.body);
    if (res.ok) location.reload();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderAuth();
});
