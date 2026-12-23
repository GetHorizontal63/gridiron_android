/* Connect: the league's address (a web address or an IP and port) and the manager's sign-in. The app remembers the
   league and a session token; signing out forgets both. */
(function () {
    const { esc } = APP;

    // "league.example.com", "203.0.113.10:8080", "http://my-server:8080/" -> "http://203.0.113.10:8080"
    function normalize(raw) {
        let s = String(raw || '').trim();
        if (!s) throw new Error('Enter your league\'s address.');
        if (!/^https?:\/\//i.test(s)) s = (/^(\d{1,3}\.){3}\d{1,3}(:\d+)?(\/|$)|^localhost|:\d+(\/|$)/i.test(s) ? 'http://' : 'https://') + s;
        const u = new URL(s);
        return u.origin + u.pathname.replace(/\/+$/, '');
    }

    async function reach(server) {
        const tries = [server];
        if (server.startsWith('https://')) tries.push('http://' + server.slice(8));     // a home server without HTTPS
        for (const base of tries) {
            try {
                const r = await fetch(base + '/api/site', { headers: { Accept: 'application/json' } });
                if (r.ok) return { base, site: await r.json() };
            } catch (_) { /* try the next */ }
        }
        throw new Error('Couldn\'t reach a Gridiron league at that address. Check it, and that this phone can reach it (same network, VPN or a public address).');
    }

    APP.screen('connect', {
        tab: null,
        bar: () => ({ title: 'Connect to your league', connect: true }),
        async render() {
            let saved = '';
            try { saved = localStorage.getItem('gridiron.server') || ''; } catch (_) { /* private mode */ }
            return `<div class="connect">
                <img class="connect-logo" src="assets/logos/gridiron.png" alt="">
                <h1>Your league</h1>
                <p>Enter the address your commissioner gave you (a web address or an IP like 203.0.113.10:8080), then sign in with your league account.</p>
                <label>League address<input id="cx-server" type="url" inputmode="url" autocapitalize="off" autocomplete="url" spellcheck="false"
                    placeholder="league.example.com or 203.0.113.10:8080" value="${esc(saved.replace(/^https?:\/\//, ''))}"></label>
                <label>Email<input id="cx-email" type="email" autocapitalize="off" autocomplete="username"></label>
                <label>Password<input id="cx-pw" type="password" autocomplete="current-password"></label>
                <div class="connect-err" id="cx-err" hidden></div>
                <button class="connect-go" id="cx-go">Sign in</button>
                <p class="connect-note">No account yet? Open the invite link your commissioner sent you in a browser first, then sign in here.</p>
            </div>`;
        },
        after(route, el) {
            const err = el.querySelector('#cx-err'), go = el.querySelector('#cx-go');
            const fail = msg => { err.textContent = msg; err.hidden = false; go.disabled = false; go.textContent = 'Sign in'; };
            go.addEventListener('click', async () => {
                err.hidden = true; go.disabled = true; go.textContent = 'Connecting...';
                try {
                    const { base, site } = await reach(normalize(el.querySelector('#cx-server').value));
                    if (site.needs_setup) return fail('That league hasn\'t been set up yet: the commissioner finishes setup in a browser first.');
                    const r = await fetch(base + '/api/auth/login', {
                        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Gridiron-App': '1' },
                        body: JSON.stringify({ email: el.querySelector('#cx-email').value.trim(), password: el.querySelector('#cx-pw').value })
                    });
                    const body = await r.json().catch(() => ({}));
                    if (!r.ok) return fail(r.status === 429 ? 'Too many tries: wait a few minutes.' : (body.detail || 'Sign-in failed.'));
                    APP.connect(base, body.token, site.name);
                } catch (e) { fail(e.message || String(e)); }
            });
            el.querySelector('#cx-pw').addEventListener('keydown', e => { if (e.key === 'Enter') go.click(); });
        }
    });
})();
