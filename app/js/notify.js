/* Phone notifications: the league server's notifications (trade offers, waiver results, score updates, messages...)
   shown as Android notifications. While the app is open it checks every 30 seconds; while it is closed the background
   runner (runners/background.js) checks about every 15 minutes. Tapping one opens the screen it is about.
   Needs the LocalNotifications and BackgroundRunner plugins (the APK has them; a browser preview just skips this). */
(() => {
    const P = (window.Capacitor && window.Capacitor.Plugins) || {};
    const LN = P.LocalNotifications, BR = P.BackgroundRunner;
    const read = k => { try { return localStorage.getItem(k) || ''; } catch (_) { return ''; } };
    const SERVER = read('gridiron.server'), TOKEN = read('gridiron.token');
    if (!SERVER || !TOKEN || !LN) return;
    const KEY = 'gridiron.notify.last', RUNNER = 'io.gridiron.league.check';
    let last = Number(read(KEY) || 0);
    const save = () => { try { localStorage.setItem(KEY, String(last)); } catch (_) { /* private mode */ } };

    // a notification's site link -> the app screen for it
    function screenFor(link) {
        const l = String(link || '');
        const mt = l.match(/my-team\.html#\/(.*)$/);
        if (mt) return '#/team/' + mt[1];
        if (/trades\.html/.test(l)) return '#/team/roster/trades';
        if (/lineup\.html/.test(l)) return '#/team/roster';
        if (/transactions\.html/.test(l)) return '#/team/league/activity';
        if (/standings\.html/.test(l)) return '#/team/league?show=standings';
        return '#/team/roster';
    }
    async function get(path) {
        const r = await fetch(SERVER + path, { headers: { Accept: 'application/json', 'X-Gridiron-App': '1' } });   // core.js adds the token
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
    }
    async function handOver() {
        if (!BR) return;
        try {
            const r = await BR.dispatchEvent({ label: RUNNER, event: 'configure', details: { server: SERVER, token: TOKEN, last: String(last) } });
            if (r && Number(r.last) > last) { last = Number(r.last); save(); }
        } catch (_) { /* the runner isn't there in this build */ }
    }
    async function check() {
        try {
            const r = await get(`/api/notifications?after=${last}&limit=20`);
            if (!r.items.length) return;
            const fresh = r.items.filter(n => !n.read).reverse();
            last = Math.max(last, ...r.items.map(n => n.id));
            save();
            handOver();
            if (fresh.length) await LN.schedule({ notifications: fresh.map(n => ({ id: n.id % 2147483647, title: n.title, body: n.body || '', extra: { link: n.link || '' }, autoCancel: true })) });
        } catch (_) { /* offline: next time */ }
    }
    async function start() {
        try {
            const p = await LN.checkPermissions();
            if (p.display !== 'granted') await LN.requestPermissions();
        } catch (_) { /* older Android: granted at install */ }
        LN.addListener('localNotificationActionPerformed', a => {
            const n = a && a.notification;
            location.hash = screenFor(n && n.extra && n.extra.link);
        });
        if (!last) {                                     // first start: only what arrives from now on
            try { last = (await get('/api/notifications/summary')).latest_id || 0; save(); } catch (_) { /* offline */ }
        }
        await handOver();
        check();
        setInterval(check, 30000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) { handOver().then(check); } });
    }
    start();
})();
