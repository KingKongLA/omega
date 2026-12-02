# OMEGA tests

Run these before every push. They use fake (mocked) AI servers, so no keys are needed.

```
cd tests && npm install
cd .. && python3 -m http.server 8766 &      # serve the site from the repo root
cd tests
node site_test.js http://localhost:8766/index.html   # main test: must say FAILS: 0
for t in route ui ui2 xss st3 vunit team mem follow keys3 conn2 plugtest travel shopevents sportsplug cloud stop2 wolfram agent look codeedit browse bridge bridge2 lotsurf quick alertscoin tides selffix backup browserctl fortnite appsafety downday codeplan flight scrollsel grouplinks usedcars takeover; do node $t.js http://localhost:8766/index.html; done
```

- `bridge.js` starts the real OMEGA Bridge (bridge/omega-bridge.js) in a temp folder, attacks it (wrong secret, other sites, no or reused approvals, paths outside the allowed folders) and then pairs OMEGA with it. It needs no internet.
- `bridge2.js` (3.24.0) runs the real bridge and checks that saving files and running commands need Allow once AND "Are you sure?", never escape the allowed folders, never run PC-wrecking commands, and stop after the time limit.
- `backup.js` (3.25.0) checks the free backup brains (ch.at, LLM7) answer right away when the free cloud is busy (never for long Code mode apps), and the GTA 6 Guide and OutfitMaker connectors (straight to the right tool). All mocked.
- `selffix.js` (3.25.0) checks that Code mode fixes bugs it finds with a small fix (only the broken lines), tests again and fixes a second bug, and falls back to the whole file.
- `browserctl.js` (3.26.0) runs the real bridge with a real headless browser (Playwright, already on this test computer) on a tiny test website: clicking and typing need Allow once AND "Are you sure?", it never opens the bridge itself, home-network or file: addresses (also after a redirect), never types passwords or card numbers, and Stop everything closes it. Then OMEGA's cards for opening and typing.
- `appsafety.js` (3.26.2) checks that every app Code mode makes gets the safety + legal check (secret keys taken out, Google Fonts and trackers removed, hard-coded or saved passwords, card forms, sign-up with no age box or privacy note, subscriptions with no renewal terms, websites with no description/h1 are sent to the fix loop) and that a normal game gets no false alarms.
- `downday.js` (3.27.0) checks the Is it down? connector (WhatsDownNow, straight to get_status, no false alarms on "calm down" or "is the market down"), the On this day plug-in (Wikipedia), that menus and tracking links are dropped from pages OMEGA reads, and that nested lists in answers stay nested. All mocked.
- `codeplan.js` (3.28.0) checks the TikTok connector (Viewoo, straight to the right tool, live numbers, no false alarms on "write a tiktok caption"), that Code mode builds skip web/plug-in lookups and the "which tool?" call (and still look things up for a real question), and that the short plan shows as a ticking to-do list (repeated plan lines shown once, plain answers starting with "Plan:" untouched). All mocked. `OLD=1 node codeplan.js <old site>` prints the old version's timing.
- `flight.js` (3.29.0) checks the Flight status connector (Airportia: "is AA100 on time" → flight_status, "LAX departures" → airport_board, straight there with no "which tool?" call, no false alarms on flight prices or "350 degrees"), and that after OMEGA is reopened a connector that keeps no session is called in 1 trip instead of 4 (each mocked trip takes 300 ms), while one that needs a session still works. `OLD=1 node flight.js <old site>` prints the old version's trips and timing.
- `scrollsel.js` (3.29.0) runs the real bridge 0.4 with a real headless browser: scroll down/up/to words/bottom (reads what is on screen, says how much was seen), dropdowns list their choices, picking needs Allow once AND "Are you sure?", wrong choices / non-dropdowns / card-expiry dropdowns are refused, and Ctrl+C really quits the bridge. Then OMEGA's cards for scroll and pick.
- `grouplinks.js` (3.30.0) checks the Group links connector (150ct: "make a secret santa for me, Mom, Dad and Ana, $30 limit", potluck sheet on a date, "date poll for this weekend", split the bill with names; straight to the right tool, card with the share link + private host link, gift-IDEA questions never make a link), that only messages saying something about you start a background memory call ("make me a game" doesn't, "my sister is Ana" does), the casual-tone note, and ~~strike~~ / - [ ] checklists. All mocked. `OLD=1 node grouplinks.js <old site>` prints the old memory-call numbers.
- `usedcars.js` (3.31.0) checks the Used cars connector (Everylot: "how much is a used honda civic" → market_prices, "used tacomas near me under 25k" → search_listings near your city, "car price drops near LA" → price_drops; straight there with no "which tool?" call, clean card, no false alarms on recalls, car washes, buying tips or AirPods prices) and that typing a question that fits a connector opens that connector's connection early (one `<link rel=preconnect>`, nothing for unrelated text). All mocked.
- `takeover.js` (3.31.0) runs the real bridge 0.5 with a real headless browser: a sign-in page says LOGIN NEEDED (a normal page with a small password box does not), OMEGA shows "Your turn on your PC" (never types the password), "I'm done, go on" continues and "Stop" ends the task, and Plug-ins shows the PC status line (connected / paused / can't reach).
- `fortnite.js` (3.26.0) checks the Fortnite plug-in (shop, "is X in the shop", news; mocked) and that the 1.3 MB shop is downloaded only once a day.
- `tides.js` (3.24.0) checks the Tides plug-in (NOAA, mocked) and that places are remembered (no second place lookup).
- Run them one at a time (ui.js and stop2.js share one Chrome profile).
- Set `CHROME=/path/to/chrome` if Chrome isn't at /usr/bin/google-chrome.
- Every test should end with `errors none` (or PASS / SAFE / n/n).
- `ui.js` and `cloud.js` use a mocked cloud brain too, so every test can pass on a test computer.
- If `ui.js` or `stop2.js` hangs at the start, delete `/tmp/chrome-profile-omega` (a leftover Chrome profile) and run it again.
- The free cloud AI (Pollinations) refuses requests from localhost; test live behaviour on
  https://kingkongla.github.io/omega/ after pushing.
