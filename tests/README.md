# OMEGA tests

Run these before every push. They use fake (mocked) AI servers, so no keys are needed.

```
cd tests && npm install
cd .. && python3 -m http.server 8766 &      # serve the site from the repo root
cd tests
node site_test.js http://localhost:8766/index.html   # main test: must say FAILS: 0
for t in route ui ui2 xss st3 vunit team mem follow keys3 conn2 plugtest travel shopevents sportsplug cloud stop2 wolfram agent look codeedit browse bridge bridge2 lotsurf quick alertscoin tides; do node $t.js http://localhost:8766/index.html; done
```

- `bridge.js` starts the real OMEGA Bridge (bridge/omega-bridge.js) in a temp folder, attacks it (wrong secret, other sites, no or reused approvals, paths outside the allowed folders) and then pairs OMEGA with it. It needs no internet.
- `bridge2.js` (3.24.0) runs the real bridge and checks that saving files and running commands need Allow once AND "Are you sure?", never escape the allowed folders, never run PC-wrecking commands, and stop after the time limit.
- `tides.js` (3.24.0) checks the Tides plug-in (NOAA, mocked) and that places are remembered (no second place lookup).
- Run them one at a time (ui.js and stop2.js share one Chrome profile).
- Set `CHROME=/path/to/chrome` if Chrome isn't at /usr/bin/google-chrome.
- Every test should end with `errors none` (or PASS / SAFE / n/n).
- `ui.js` and `cloud.js` use a mocked cloud brain too, so every test can pass on a test computer.
- If `ui.js` or `stop2.js` hangs at the start, delete `/tmp/chrome-profile-omega` (a leftover Chrome profile) and run it again.
- The free cloud AI (Pollinations) refuses requests from localhost; test live behaviour on
  https://kingkongla.github.io/omega/ after pushing.
