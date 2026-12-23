// Runs in the background (Capacitor Background Runner, about every 15 minutes, Android's minimum) while the app is
// closed: asks the league server for notifications newer than the last one shown and shows them as phone notifications.
// The app hands over the server, the session token and the last id with the "configure" event (js/notify.js).

function kv(key) {
    const r = CapacitorKV.get(key);
    return r && r.value != null ? r.value : '';
}

addEventListener('configure', (resolve, reject, args) => {
    try {
        const a = args || {};
        if (a.server !== undefined) CapacitorKV.set('server', String(a.server || ''));
        if (a.token !== undefined) CapacitorKV.set('token', String(a.token || ''));
        // both sides keep the newest id they have shown; the higher one wins, so nothing is shown twice
        const last = Math.max(Number(kv('last') || 0), Number(a.last || 0));
        CapacitorKV.set('last', String(last));
        resolve({ last });
    } catch (e) { reject(e); }
});

addEventListener('checkNotifications', async (resolve, reject) => {
    try {
        const server = kv('server'), token = kv('token');
        if (!server || !token) { resolve(); return; }
        let last = Number(kv('last') || 0);
        const r = await fetch(`${server}/api/notifications?after=${last}&limit=20`, {
            headers: { Accept: 'application/json', 'X-Gridiron-App': '1', Authorization: 'Bearer ' + token } });
        if (!r.ok) { resolve(); return; }
        const items = (await r.json()).items || [];
        if (!items.length) { resolve(); return; }
        const fresh = items.filter(n => !n.read).reverse();
        last = Math.max(last, ...items.map(n => n.id));
        CapacitorKV.set('last', String(last));
        if (fresh.length) {
            CapacitorNotifications.schedule(fresh.map(n => ({
                id: n.id % 2147483647, title: n.title, body: n.body || '', scheduleAt: new Date(Date.now() + 1000),
                extra: { link: n.link || '' }, autoCancel: true })));
        }
        resolve();
    } catch (e) { reject(e); }
});
