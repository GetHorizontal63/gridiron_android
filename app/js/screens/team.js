/* My Team: the league management tab (Roster / Matchup / Players / League along the top, ESPN-style), drawn by the
   shared js/fantasy.js against the league's Gridiron server. Routes: #/team/<view>/<panel>?query, e.g.
   #/team/roster/claims, #/team/matchup?week=5, #/team/league/board?post=3. */
(function () {
    // The league server. Empty until it is hosted: the sign-in screen then asks for the address
    // (and remembers it). Set it here to skip that field for everyone.
    const LEAGUE_SERVER = '';

    FT.init({ prefix: '#/team/', defaultServer: LEAGUE_SERVER, playerPage: id => `#/player/${id}` });

    APP.screen('team', {
        tab: 'team',
        render: () => '<div id="ft-root"></div>',
        after(route, el) {
            FT.render(el.querySelector('#ft-root'), { view: route.args[0] || 'roster', panel: route.args[1] || '', query: route.query });
        }
    });
})();
