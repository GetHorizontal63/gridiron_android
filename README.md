<p align="center">
  <img src="app/assets/logos/gridiron.png" width="96" alt="Gridiron logo">
</p>

<h1 align="center">Gridiron for Android</h1>

<p align="center"><b>The phone app for a self-hosted Gridiron fantasy football league.</b></p>

<p align="center">
  <img src="docs/img/connect.png" width="230" alt="The Connect screen: league address, email and password">
  &nbsp;
  <img src="docs/img/roster-tour.png" width="230" alt="My Team: the lineup for this week">
  &nbsp;
  <img src="docs/img/matchup.png" width="230" alt="The matchup: live score and win chance">
</p>

<p align="center"><i>Connect to your league, set your lineup, follow your matchup live.</i></p>

Each manager installs the app, enters the league's address, and signs in with their league account. That address can
be a web address like `league.example.com` or an IP like `203.0.113.10:8080`. The app remembers the league until they
sign out.

Everything is read live from the league's server. The app has its own layout made for phones: lineup, matchup,
players, the draft room, waivers, trades, chat, standings and the league's history.

| What | Where |
|---|---|
| Android app (this repository) | **https://github.com/GetHorizontal63/gridiron_android** |
| Download the app (APK) | **https://github.com/GetHorizontal63/gridiron_android/releases/latest** |
| League server and website | **https://github.com/GetHorizontal63/gridiron_web** |

---

## Contents

| | |
|---|---|
| [Quick start](#quick-start) | Build the app in five commands |
| [What you need](#what-you-need) | For managers, and for whoever builds the app |
| [Connect to your league](#connect) | Signing in for the first time |
| [The app at a glance](#screen) | What each part of My Team does |
| [Using the app](#using) | Matchup, players, draft, league, waivers, your team, More |
| [Build it](#build) | Step by step, from clone to a signed APK |
| [Troubleshooting](#troubleshooting) | Fixes for common problems, step by step |
| [Reference](#reference) | Layout, how it signs in, network settings |

---

<a id="quick-start"></a>

## Quick start

To install the app, open the [latest release](https://github.com/GetHorizontal63/gridiron_android/releases/latest)
on the phone, download `Gridiron-<version>.apk`, open it, and allow installs from the browser when Android asks.
Updates install over the old version.

To build the app yourself instead:

| 1. Download | 2. Assemble the app | 3. Build in Android Studio |
|---|---|---|
| `git clone https://github.com/GetHorizontal63/gridiron_android.git`<br>`cd gridiron_android`<br>`npm install` | `python tools/build_web.py --version 1.0.0`<br>`npx cap add android` (first time only)<br>`npx cap sync android` | `npx cap open android`<br>then **Build → Generate Signed App Bundle / APK** |

> [!IMPORTANT]
> The app needs a running league to connect to. Set up the server first, using the guide at
> **https://github.com/GetHorizontal63/gridiron_web**.

---

<a id="what-you-need"></a>

## What you need

**Managers need:**

- **An account in the league.** A manager without one opens the invite link the commissioner sent them, in a browser,
  and makes their account there first.
- **A phone that can reach the league's server.** That means one of these:
  - the same Wi-Fi as the server;
  - a VPN such as Tailscale;
  - a public address, for example a tunnel or reverse proxy with HTTPS.

**Whoever builds the app needs:**

| Tool | Version | What it is for |
|---|---|---|
| Git | any | Downloading the code and updating it |
| Node.js | 20 or newer | Capacitor, which wraps the app for Android |
| Python | 3 | `tools/build_web.py`, which assembles the app |
| Android Studio | current, with JDK 21 and the Android SDK | Building and signing the APK |
| A Mac with Xcode | only for iOS | Building for iPhone |

---

<a id="connect"></a>

## Connect to your league

<table><tr>
<td width="250"><img src="docs/img/connect.png" width="230" alt="The Connect screen"></td>
<td>

1. Open the app. The first screen is **Your League**.
2. Under **League address**, enter the address your commissioner gave you. For example:
   - `league.example.com`;
   - `203.0.113.10:8080`.
3. Enter the **email** and **password** of your league account.
4. Tap **Sign in**.

The app checks the address first. A plain web address is tried with HTTPS and then plain HTTP, and an IP address or
an address with a port uses plain HTTP. If it can't find a league there, it says so. See
[Troubleshooting](#troubleshooting).

**No account yet?** Open the invite link your commissioner sent you in a browser first, make your account, then
sign in here.

</td></tr></table>

---

<a id="screen"></a>

## The app at a glance

<table><tr>
<td width="330"><img src="docs/img/roster-tour.png" width="310" alt="My Team with numbered callouts"></td>
<td>

| # | What it is | What it does |
|:-:|---|---|
| 1 | **Team header** | Your team's name, manager, record, place in the division and points for. The chat button is on the right. |
| 2 | **Team tabs** | **Roster**, **Matchup**, **Players**, **Draft** and **League**. |
| 3 | **Roster shortcuts** | **Chat**, **Achievements**, **News**, **Waivers**, **Trade Offers** and **Edit Team**. Swipe for more. |
| 4 | **This week** | The week, your live total and your projection. |
| 5 | **Lineup** | Your starters and bench. To move a player, tap his position, then tap where he should go. A lock means his game has started. |
| 6 | **Tab bar** | **Home**, **Scores**, **Stats**, **My Team** and **More**. |

</td></tr></table>

**Home**, **Scores** and **Stats** show the league's scoreboard, standings, stats and records. Before your league
plays its first week, they say **No games yet**. That is normal.

---

<a id="using"></a>

## Using the app

<table><tr>
<td width="33%" valign="top"><img src="docs/img/matchup.png" alt="Matchup"><br><b>Matchup</b><br>This week's games, with live scores, projections and the win chance. Pick a game from the chips at the top.</td>
<td width="33%" valign="top"><img src="docs/img/players.png" alt="Players"><br><b>Players</b><br>Search, filter by position, and switch between <b>Available</b>, <b>Free Agents</b>, <b>Waivers</b> and <b>Rostered</b>. Tap a player for their card.</td>
<td width="33%" valign="top"><img src="docs/img/draft.png" alt="Draft room"><br><b>Draft</b><br>The clock, the pick strip and the player list, with career points per season, average per game and games per season scored with your league's rules. <b>Rank</b>, <b>Queue</b>, <b>Board</b> and <b>Team</b> are the other views.</td>
</tr><tr>
<td width="33%" valign="top"><img src="docs/img/player-card.png" alt="Player card"><br><b>Player card</b><br>Tap any player for their card, with your league's scoring for him season by season. In the draft room it has a <b>Queue</b> button.</td>
<td width="33%" valign="top"><img src="docs/img/league.png" alt="League"><br><b>League</b><br><b>Standings</b> by division, with lines where the byes, play-in and other brackets begin, the <b>Scoreboard</b>, and the <b>Playoff Bracket</b>: one tab for each bracket in the league's playoff format. The chips above them open <b>Settings</b>, <b>Schedule</b>, <b>Recent Activity</b> and <b>Achievements</b>.</td>
<td width="33%" valign="top"><img src="docs/img/waivers.png" alt="Waivers"><br><b>Waivers</b><br>Your pending claims, the waiver rules, and the waiver order. Claims run on the days and at the hour your commissioner set.</td>
</tr><tr>
<td width="33%" valign="top"><img src="docs/img/edit-team.png" alt="Edit team"><br><b>Edit Team</b><br>Upload or remove your team's logo, and change your team name, abbreviation and your own name. Tap <b>Save</b>.</td>
<td width="33%" valign="top"><img src="docs/img/more.png" alt="More"><br><b>More: Explore</b><br>Managers, Past Seasons, Historic League Moments, Draft Grades, Trades & Free Agency, Players and the Record Book.</td>
<td width="33%" valign="top"><img src="docs/img/more-league.png" alt="More: appearance and league"><br><b>More: Appearance and League</b><br><b>Light</b>, <b>Dark</b> or <b>System</b>. The league you're connected to, <b>Open the league website</b>, the app version, and <b>Sign out</b>.</td>
</tr></table>

The commissioner's settings (scoring, lineup slots, FLEX positions, waivers, trades, invites) are on the website, in
**Manage League**. **More → Open the league website** opens it in the phone's browser.

---

<a id="build"></a>

## Build it

### Step 1: Download and install the tools

```bash
git clone https://github.com/GetHorizontal63/gridiron_android.git
cd gridiron_android
npm install
```

### Step 2: Assemble the app

```bash
python tools/build_web.py --version 1.0.0
```

This builds `www/`, the folder Capacitor packages, from `app/`. The first time, it downloads sql.js, ECharts and the
fonts into `vendor-cache/`. Later builds reuse them.

### Step 3: Make the Android project

```bash
npx cap add android      # first time only: creates the android/ project
npx cap sync android     # copies www/ into it
```

To change the app's name or ID, edit `capacitor.config.json` **before** `npx cap add`.

### Step 4: Build and sign

1. Run `npx cap open android`. Android Studio opens the project.
2. Go to **Build → Generate Signed App Bundle / APK**.
3. Choose **APK** to install it directly on phones, or **Android App Bundle** for the Play Store.
4. Create a keystore, or choose your existing one. **Keep it safe and never commit it.** `.gitignore` already
   excludes keystores. You need the same keystore for every update.
5. Choose **release** and finish. Android Studio shows where the file was saved.
6. Send the APK to your managers. Each one opens it on their phone and allows the install.

### App icon

Put a 1024 × 1024 PNG at `assets/icon.png`, then run:
```bash
npx @capacitor/assets generate --android
```

### Building a newer version

```bash
git pull
python tools/build_web.py --version 1.0.1
npx cap sync android
```
Then build in Android Studio again (Step 4), with the same keystore. Installing the new APK keeps the manager signed
in.

---

<a id="troubleshooting"></a>

## Troubleshooting

Find your problem below and follow the steps in order.

### 1. "Couldn't reach a Gridiron league at that address"

**Cause:** the address is wrong, or the phone can't reach the server.

1. Check the address with your commissioner. Include the port if there is one, for example `203.0.113.10:8080`.
2. Open the same address in the phone's browser. If the league's website doesn't open there either, the problem is
   the network, not the app:
   - at home, check that the phone is on the same Wi-Fi as the server;
   - away from home, turn on the VPN (such as Tailscale) the league uses, or use the league's public address.
3. If the website opens in the browser but the app still can't connect, try the address with `http://` or
   `https://` in front of it.

### 2. Signing in says the email or password is wrong

1. Check the email. It is the one you used when you made your account from the invite link.
2. Forgot the password? Ask your commissioner for a **password reset link**. Open it in a browser, choose a new
   password, then sign in here.

### 3. I don't have an account

Open the invite link your commissioner sent you in a browser, make your account and claim your team. Then sign in in
the app. Invite links work once and expire after two weeks by default. Ask for a new one if yours has expired.

### 4. Home, Scores and Stats say "No games yet"

**Cause:** your league hasn't played its first week. That is normal before the season starts.

Use **My Team** for your lineup, players and the draft in the meantime. **More** still has the appearance settings and
**Sign out**.

### 5. I want to connect to a different league

1. Go to **More** and tap **Sign out**.
2. Enter the other league's address and sign in.

### 6. The league uses HTTPS and the app won't connect

**Cause:** the server's certificate isn't trusted by the phone, for example a self-signed certificate.

1. Use a certificate the phone trusts. Tailscale and Cloudflare Tunnel both give you one.
2. Or connect over plain `http://` on your home network or VPN.

### 7. `npx cap sync` fails, or the app opens to a blank screen

**Cause:** `www/` is missing or out of date.

1. Run `python tools/build_web.py --version <version>` again, and check that it finishes with **www/ ready**.
2. Run `npx cap sync android` again, then rebuild in Android Studio.

### 8. Android Studio won't build the project

1. In **File → Settings → Build, Execution, Deployment → Build Tools → Gradle**, set **Gradle JDK** to JDK 21.
2. In **Tools → SDK Manager**, install the Android SDK the project asks for.
3. Run **File → Sync Project with Gradle Files**, then build again.

> [!NOTE]
> Still stuck? Note what the app says, and which address you entered, when you ask your commissioner or open an issue.

---

<a id="reference"></a>

## Reference

### Layout

| Path | What it is |
|---|---|
| `app/` | The app: one page (`index.html`), its screens (`js/screens/`), styles, and the shared league data code |
| `app/assets/` | Logos and icons |
| `tools/build_web.py` | Builds `www/` from `app/`, which Capacitor then packages |
| `capacitor.config.json` | App ID, name and network settings |
| `package.json` | Capacitor and its command-line tools |
| `docs/img/` | Pictures used in this guide |

`www/`, `vendor-cache/`, `node_modules/`, `android/`, `ios/` and keystores are made by the build and are not part of
the repository.

### How it signs in

1. The Connect screen checks the address with `GET /api/site`.
2. It signs in with `POST /api/auth/login`, sending the header `X-Gridiron-App: 1`.
3. That returns a session token. The app sends it as `Authorization: Bearer …` on every request to the league.
4. Signing out ends the session on the server.

The password is never stored on the phone. The server needs no extra settings for the app.

### Network settings

The app uses plain `http://` to talk to home servers, so `capacitor.config.json` allows cleartext traffic. If every
league you connect to uses HTTPS, set `"cleartext": false` and `"androidScheme": "https"` before you build.

### Licence

Gridiron is free software under the GNU Affero General Public License v3.0. See the
[league server's repository](https://github.com/GetHorizontal63/gridiron_web) for the full licence text.

<p align="center"><sub>Gridiron Fantasy Football · self-hosted</sub></p>
