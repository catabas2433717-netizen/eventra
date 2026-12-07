(function () {
  const K = {
    users: 'tickora_users_v1',
    session: 'tickora_session_v1',
    events: 'tickora_events_v1',
    tickets: 'tickora_tickets_v1'
  };
  const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  async function hash(s) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const home = r => (r === 'organizer' ? 'organizer-dashboard.html' : 'customer-dashboard.html');

  window.Eventra = {
    keys: K, read, write, home,
    session: () => read(K.session, null),

    async signUp({ name, email, phone, org, password, role }) {
      const users = read(K.users, []);
      email = email.trim().toLowerCase();
      if (users.some(u => u.email === email && u.role === role))
        throw new Error('An account with this email already exists.');
      users.push({ id: 'U-' + Date.now().toString(36), name, email, phone: phone || '', org: org || '', role, pw: await hash(password), createdAt: new Date().toISOString() });
      write(K.users, users);
    },

    async signIn(email, password, role) {
      email = email.trim().toLowerCase();
      const u = read(K.users, []).find(x => x.email === email && x.role === role);
      if (!u || u.pw !== await hash(password)) throw new Error('Incorrect email, password, or role.');
      write(K.session, { id: u.id, name: u.name, email: u.email, role: u.role });
      return u;
    },

    signOut() { localStorage.removeItem(K.session); location.href = 'sign-in.html'; },

    requireRole(role) {
      const s = this.session();
      if (!s) { location.replace('sign-in.html'); return null; }
      if (s.role !== role) { location.replace(home(s.role)); return null; }
      return s;
    }
  };
})();