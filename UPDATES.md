# OMEGA updates

## Kevin's rules (every update must keep these)
- **Never make Kevin ask twice.** OMEGA goes straight to the info he asks for. No "busy, try again" messages: when the free cloud brain or a connector is busy, OMEGA keeps trying by itself, and if it still can't, it shows the real info it found as a clean card (never raw data).
- Everything stays free ($0), works on his iPhone (Safari), and no keys ever go in this repo.
- **Look and feel like ChatGPT / Apple, not "AI-made".** Apple system font, neutral greys, iOS blue, iOS bottom sheets, no emoji in status lines. Clean and plain: no emoji on buttons (simple line icons), no big logo tiles or heavy cards, quiet colors, one accent used sparingly. Every new screen must match this.

## Dec 2, 2026, 3:45 AM (LA) – 3.31.0 (OMEGA Bridge 0.5)
- New free connector: 🚘 **Used cars** (Everylot, no key). Ask "how much is a used honda civic" (median price, price range by year, cheapest one right now), "used tacomas near me under 25k", "any used trucks for sale near san diego", "2018 or newer used rav4 near 92101" or "car price drops near LA this week". Real cars at real dealers, with price, miles, where, and a link, as a clean card. "Near me" means your city (LA if OMEGA doesn't know it). It goes straight to the right tool (no extra "which tool?" brain call). Recalls, car washes, buying tips, car games and AirPods prices don't trigger it. ☰ → Plug-ins → Add more → Add on Used cars.
- Faster connectors: while you're still typing a question that fits one of your connectors ("is AA100 on time", "used tacomas near me"), OMEGA already opens the connection to that connector, the same trick it uses for the brain. Real test (Chrome, real Everylot server): first connector answer 618 ms → 212 ms (median of 5). Nothing extra is sent, no extra cost; unrelated typing opens nothing.
- OMEGA Bridge 0.5 (step 6 of "OMEGA uses your PC"), like Claude in Chrome's "take over": when a page in the browser on your PC asks you to **sign in** (password or a code), OMEGA stops and shows **"Your turn on your PC"**. Type it yourself in that browser window, then tap **I'm done, go on** and OMEGA carries on, or tap **Stop**. OMEGA still never types passwords or codes. A small password box in a corner of a normal page doesn't stop it, only real sign-in pages.
- New PC status line: ☰ → Plug-ins → Advanced → My PC now shows "Connected · OMEGA Bridge 0.5.0 · browser add-on on · 1 allowed folder", or "paused" after Stop everything, or "Can't reach your PC right now".
- Tests: new usedcars.js (25 checks) and takeover.js (19 checks, real bridge + real headless browser); scrollsel.js now checks the current bridge version instead of 0.4.0. All 41 tests pass, 0 failures.

## Dec 2, 2026, 12:45 AM (LA) – 3.30.0
- New free connector: 🎁 **Group links** (150ct.com, no key, no sign-up). Say "make a secret santa for me, Mom, Dad and Ana, $30 limit", "set up a potluck sign-up sheet for friendsgiving on dec 20", "make a date poll for this weekend" or "split the bill for our vegas trip with Jay, Lu and Max". OMEGA makes the link right away and shows it as a clean card: the link to send to the group, plus your private host link. For Secret Santa, the names are drawn and nobody sees the pairs, not even you. It only makes the link; nothing is sent to anyone. It goes straight to the right maker (no extra "which tool?" brain call). If names or the date are missing, OMEGA asks. "Secret santa gift ideas under $30" or "what is a potluck" don't make a link. ☰ → Plug-ins → Add more → Add on Group links.
- Faster: OMEGA only asks the memory brain when you say something about yourself ("my sister is Ana", "I run a construction business", "call me K"). Before, almost every message with "me" or "my" in it ("make me a game", "help me write an email to my boss") started a background memory call, and your next question could wait for it ("Saving a memory first…", 0.3 to 5 s on the free cloud, up to 12 s). Test with 13 everyday messages: 12 memory calls → 5, wasted calls 7 → 0, nothing worth saving was missed (also checked on 40 + 14 more messages: 0 missed).
- More like Claude: when you write casually ("yo", "bro", "ngl", "whats", "rn"), OMEGA now answers casually too, like a friend texting back, with the same facts and structure. Same 6 casual test questions on the real free brain: 482 → 375 words, contractions 11 → 18, textbook words 2 → 1. Example "yo whats the difference between a roth ira and a regular ira": before, 3 formal bullet points; now 2 short plain paragraphs ("The quick tradeoff: Roth means pay taxes now…").
- Answers can now show ~~crossed-out~~ text (like an old price) and checklists ("- [ ] milk" shows as a box ☐, done items as ☑).
- Tests: new grouplinks.js (39 checks). All 39 tests pass, 0 failures.
- 3.30.1 (found on the live site right after shipping): for a Secret Santa, the AI's answer under the card made up who got who ("You → Mom, Mom → Ana…"), which is wrong and spoils the secret. Now when Group links makes a link, OMEGA shows exactly what was made (the share link, your private host link, what it does) and the AI doesn't retell it. Also a bit faster: no AI answer needed after the link (live: done in about 2.4 s → about 0.3 s).

## Dec 1, 2026, 6:45 PM (LA) – 3.29.0 (OMEGA Bridge 0.4)
- New free connector: 🛫 **Flight status** (Airportia, no key). Ask "is AA100 on time", "has UA 920 landed", "what gate is AS 350 at LAX" or "LAX departures" / "arrivals at Heathrow". You get the live status, gate, terminal, delay and where the plane is right now, as a clean card. It goes straight to the right tool (no extra "which tool?" brain call). Questions about flight PRICES ("cheapest flights to Miami") still go to Kiwi.com. ☰ → Plug-ins → Add more → Add on Flight status.
- Faster connectors: most free connectors don't need a "hello" first. Before, the first question after opening OMEGA made 4 trips to the connector (hello, ok, list of tools, the real question). Now it's 1 trip. Test (each trip 300 ms, like a phone on cell data): card in 1.29 s → 0.37 s. Real servers: about 0.5 to 0.7 s saved on the first question. If a connector does need the hello, OMEGA notices, says hello by itself and remembers it.
- OMEGA Bridge 0.4 (step 6 of "OMEGA uses your PC"): in the browser on your PC, OMEGA can now **scroll** long pages ("scroll down", "scroll to the reviews") and **pick from dropdowns** ("pick Large in the size menu"). Scrolling only moves the view, so it asks once (Always allow is OK). Picking changes a form, so it asks **Allow once** and **"Are you sure?"**, and your PC refuses without that second yes. It never fills in card expiry or security dropdowns.
- Fix in the bridge: pressing Ctrl+C (or closing it) after the browser was used didn't really quit the bridge. Now it closes the browser and quits.
- Tests: new flight.js (22 checks) and scrollsel.js (28 checks); browserctl.js now waits for the bridge to close its browser and quit before starting it again. All 38 tests pass, 0 failures.

## Dec 1, 2026, 3:30 PM (LA) – 3.28.0
- New free connector: 🎵 **TikTok** (Viewoo, no key, no TikTok login). Ask "how many followers does mrbeast have on tiktok", "latest tiktoks from @khaby.lame" or "does charlidamelio have any tiktok stories up". You get the real live numbers (followers, likes, videos, bio) and the newest videos with views, as a clean card. Before, OMEGA could only say "TikTok blocks outside tools, these numbers may be old". It goes straight to the right tool (no extra "which tool?" brain call). "Write a tiktok caption", "tiktok video ideas" or "is tiktok down" don't trigger it. ☰ → Plug-ins → Add more → Add on TikTok.
- Faster Code mode: when you ask Code mode to build or change an app ("make a weather app", "build a crypto tracker", "make a fortnite shop app"), OMEGA no longer looks up the weather, crypto prices or the Fortnite shop first, and no longer asks the brain "which tool?". That data only slowed the build and got stuffed into the code prompt. Test with those 3 apps: 6 lookups + 1 extra brain call → 0. Real timing from the test computer: the weather app starts about 0.9 s sooner, the Fortnite app skips a 1.3 MB download, the crypto app skips a "which tool?" call (0.4 to 8 s on the free cloud). A real question with the Code chip on ("what's the weather in LA today") still looks it up.
- More like Claude Code: for a NEW app or game, OMEGA first shows a short **plan** (3 or 4 tiny steps) as a to-do list that ticks itself off as the app gets written, then builds it. Costs about 25 words, no extra brain call. Checked on 3 real free brains (Pollinations, ch.at): 3 out of 3 wrote a good plan. Changes to an app ("make the button blue") skip the plan. If a free brain repeats the plan line, it's shown once.
- Tests: new codeplan.js (32 checks). All 36 tests pass, 0 failures.

## Dec 1, 2026, 12:30 PM (LA) – 3.27.0
- New free connector: 🚦 **Is it down?** (WhatsDownNow, no key). Ask "is psn down", "is instagram down", "is it just me or is discord down". It checks the official status page, a live test and user reports for 280 apps, games and sites, and shows a clean card (🟢 up / 🟠 problems / 🔴 down). If it's up, it tells you it's probably your app or Wi-Fi. It goes straight to the right tool (no extra "which tool?" brain call): about 0.3 s in the test. "Calm down bro", "is the market down" or "are you down to play" don't trigger it. ☰ → Plug-ins → Add more → Add on Is it down?.
- New free plug-in, already on: 📜 **On this day** ("what happened on this day in history", "who was born on July 4", "famous birthdays today", "who died on this day"), from Wikipedia's own On this day list. Grown-ups first, newest first.
- Fix: "is fortnite down" used to show the Fortnite item shop. Now it goes to Is it down?.
- Smarter page reading: when OMEGA reads a website ("go to nasa.gov", the agent), it now skips the menus and long tracking links first, so the part it reads is the real stories. Real pages, sentences of real text OMEGA gets to read: NASA 3 → 17, The Verge 2 → 23, BBC News 13 → 18. (This fixes "top story on nasa.gov" answering that it couldn't find one.)
- More like Claude: lists inside lists now show properly (a numbered step with little bullets under it, like Claude's how-to answers; before, they broke into separate pieces). "Explain / how does it work" answers now start with one plain sentence, bold the key idea and use an everyday comparison. Caption asks always get 3 options. Same 8 test questions: 585 → 521 words, no filler, captions 3 options.
- Tests: new downday.js (24 checks). All 35 tests pass, 0 failures.

## Dec 1, 2026, 10:45 AM (LA) – 3.26.2 (Kevin's 3 videos: "make sure none of that happens")
- Every app or website Code mode makes now gets a **safety + legal check**, then OMEGA fixes what it finds by itself (same loop as bugs):
  - A secret key written in the code (OpenAI, Groq, Gemini, GitHub, Stripe...) is taken out right away, never shown, never sent anywhere. The app gets a "paste your key" box instead.
  - Google Fonts (fines in Europe) and visitor trackers / session recorders are removed.
  - Passwords written in the code or saved in the browser, home-made credit card forms: fixed (card forms become a Stripe/PayPal link).
  - Sign-up forms get an "I am 13 or older" box and a privacy line; subscription prices get "renews every month until you cancel" next to the button.
  - Websites get a title, description, phone screen setting and a main heading, so Google and AI search can read them.
- The AI is also told these rules before it writes the app. A normal game gets no false alarms and is not changed.
- Checked OMEGA itself too: no keys in the code, no trackers, no Google Fonts, the PC bridge already needs its secret + your OK and locks after wrong tries.
- Tests: new appsafety.js (13 checks). All 34 tests pass, 0 failures.

## Dec 1, 2026, 9:40 AM (LA) – 3.26.0 / 3.26.1 (OMEGA Bridge 0.3)
- OMEGA Bridge 0.3 (step 5 of "OMEGA uses your PC"): OMEGA can now **use a real browser window on your PC**. Ask "open youtube.com in my browser on my PC and search lofi". OMEGA opens the page, reads it, sends you a picture of it, and can click and type for you.
- Opening a page asks **Allow once** (or Always allow). Clicking and typing ask **Allow once** and **"Are you sure?"** every time, and the card shows exactly what will be clicked or typed and on which page. Your PC refuses clicks and typing without that second yes.
- Safe by design: it's Microsoft Edge in its own separate window (your normal logins and passwords are never touched), it never opens addresses inside your PC or home network (not even after a sneaky redirect), it never types passwords, codes or card numbers, and **Stop everything** closes it. Only the newest picture of the page is shown, so the chat doesn't fill up.
- It's an optional free add-on: when you start the bridge, the black window asks "Install the free browser add-on now?" Type Y.
- New free plug-in, already on: 🪂 **Fortnite**: today's item shop with V-Bucks prices and how long each item stays ("what's in the fortnite shop"), "is Peely in the shop" (and what the skin is if it's not), and the latest Fortnite news ("any fortnite news").
- Faster: when you ask the agent about a website ("agent: what's the top story on nasa.gov", "open espn.com in my browser on my PC"), OMEGA now does the first step (read or open that site) right away instead of first asking the AI what to do. The real free cloud took 5.4 s for that planning call; the first card now shows in about 0.01 s, and there is one AI call less per task (2 → 1 for a simple read).
- 3.26.1 (found on the live site): "is Peely in the shop" described Peely Whip (a back bling) instead of the Peely outfit. Now OMEGA looks for the exact name first.
- Faster: the Fortnite shop is big (1.3 MB), so OMEGA keeps it until it changes (once a day, 4 PM LA time). 2nd shop question: 1 download → 0.
- Tests: new browserctl.js (37 checks, a real headless browser + the real bridge, tries to break it) and fortnite.js (13 checks); agent.js has 3 new checks; bridge.js now tests the core tools without the browser add-on. All 33 tests pass, 0 failures.

## Dec 1, 2026, 7:30 AM (LA) – 3.25.0 / 3.25.1
- Faster when the free cloud brain is busy: OMEGA now has 2 free backup brains (ch.at, then LLM7), no key, no account. When the main free brain says "at my limit, retry after 31 s", a backup answers right away instead. Test (busy cloud mocked): answer 20.6 s → 0.25 s. While the main brain cools down, the next questions go straight to the backup. Backups are only used for normal answers (they cut long answers short), never for long Code mode apps, and if a backup stops early on a long answer OMEGA asks it for the rest.
- 3.25.1 (found on the live site): the 2nd question took 47 s because the free cloud quietly kept it in its line without saying "busy". Now if it hasn't said a word after 5 s, OMEGA asks the backup brain too and keeps whichever talks first. Test (stuck 30 s, mocked): 30 s → 5.2 s. If the free cloud starts within 5 s, nothing extra is asked.
- New free connector: 🎮 **GTA 6 Guide** (unofficial Tipline guide, every fact has its source): cheat codes with the button order, safe codes, missions, fastest cars, characters and release times. ☰ → Plug-ins → Add more → Add on GTA 6 Guide. Ask "gta 6 cheats for ammo" or "safe codes in gta 6".
- New free connector: 👕 **OutfitMaker**: what to wear today or tomorrow for the weather and where you're going (school, work, a date, a party). Temperatures in °F. Ask "what should I wear tomorrow for a date".
- Faster: when you clearly ask for one of these two, OMEGA goes straight to the right tool, skipping the "which tool?" brain call (that call takes 0.4 to 8 s on the free cloud).
- Code mode works more like Claude Code: when OMEGA tests an app it made and finds a bug, it now sends a small fix (only the broken lines), tests again, and fixes a second bug if one is left. It shows each fix in the steps ("Small fix: changed 2 lines"). If a small fix doesn't fit, it rewrites the file like before. Test with 2 bugs: 395 characters written instead of 4,418 (11× less, so the fix arrives much faster on the free cloud).
- Tests: new backup.js (33 checks) and selffix.js (13 checks); travel.js and agent.js now turn the backup brains off so they still test the "keep trying the busy cloud" path. All 31 tests pass, 0 failures.

## Dec 1, 2026, 3:15 AM (LA) – 3.24.0 to 3.24.2
- OMEGA Bridge 0.2 (step 4 of "OMEGA uses your PC"): OMEGA can now **save files** and **run commands or programs** on your PC ("save this shopping list as list.txt on my PC", "run node app.js on my PC"). Every time it asks **Allow once**, then **"Are you sure?"**. There is no "Always allow" for these, and your PC itself refuses without that second yes.
- The card shows exactly what you are saying yes to: the file name and its first lines, or the exact command and folder. If OMEGA replaces a file you already had, the old one is backed up first and OMEGA tells you what changed (+ added / - removed lines). Commands only run inside your allowed folders, stop after 60 seconds, and the bridge never runs PC-wrecking ones (format, shutdown, wiping a drive...).
- New free plug-in, already on: 🌊 **Tides** ("when is high tide in Santa Monica", "tides tomorrow in Huntington Beach"): high and low tide times and heights for today and the next 2 days at the closest official NOAA station. Honest when you're far from the ocean.
- Faster: OMEGA now remembers places you ask about (on your phone, 30 days). Looking up a city took about 0.6–1 s every time (weather, surf, tides, alerts...); now only the first time. Test: weather answer 815 ms → 308 ms, place lookups 1 → 0.
- 3.24.1 (found on the live site): "today", "tomorrow" and "next high tide" now use the beach's own time zone (an East Coast beach asked from LA is 3 hours ahead).
- Found while testing live: the free cloud brain (Pollinations "Classic") sometimes answers "at its limit right now, retry after 10 s" and then takes 35 s to say it again. The tide card showed in 1.6 s, but the written answer kept retrying for 137 s. 3.24.2: when the real info is already on screen as a clean card, OMEGA stops retrying the busy cloud after about 15 s and finishes with the card. Test (busy cloud mocked): 60 s and 4 tries → 27 s and 2 tries. OMEGA's own switchboard (omega-brain.vercel.app) is gone (404), so it can't help. Next run: look for a second free no-key brain to ask when Classic is at its limit.
- Tests: new bridge2.js (35 checks, runs the real bridge and tries to break it) and tides.js; bridge.js updated for the 2 new PC tools. All 29 tests pass, 0 failures.

## Dec 1, 2026, 12:45 AM (LA) – 3.23.0
- New free plug-in, already on: ⚠️ **Weather alerts** ("any weather alerts in LA?", "is there a flood warning in San Diego"). Official warnings, watches and advisories from the National Weather Service, worst first, with what each one means and until when. Says "no alerts" plainly when there are none, and is honest outside the US. (Today LA really has a Wind Advisory and a Flood Watch.)
- New free connector: 🪙 **CoinGecko** (no key). Trending coins, biggest gainers and losers, crypto news, the whole crypto market, and side-by-side comparisons ("btc vs eth"). Shows a clean list even when the brain is busy. ☰ → Plug-ins → Add more → Add on CoinGecko.
- Faster: OMEGA now opens the line to the AI brain while you type (and when the app opens), so your question doesn't wait for the "handshake". Test: connecting took about 450 ms before, about 45 ms now, every first question.
- More like Claude: OMEGA now matches your tone when you write casually, gives a clear pick first on "should I / is it worth it" questions, always gives a reason with a guess, and stops using long dashes (—), which look AI-made. Same 8 test questions: dashes 7 → 0, the LLC answer 133 → 95 words, the Super Bowl guess now says why.
- Found while testing: the free cloud brain only allows 1 reply every 45 seconds per internet connection when OMEGA's own switchboard is down. OMEGA already waits exactly as long as it says ("Retry after 31s"), so nothing changed there.
- Tests: new alertscoin.js (26 checks). All 27 tests pass, 0 failures.

## Nov 30, 2026, 11:40 PM (LA) – 3.22.3
- Found on the live site: the answer showed in 2 s but the spinner kept going for 52 s, because the free cloud sometimes never closes its stream. Now if no new words come for 6 s after the answer (25 s in Code mode), OMEGA finishes right there. Test: stuck stream → done in 6.1 s instead of waiting forever.
- All 26 tests pass, 0 failures.

## Nov 30, 2026, 11:15 PM (LA) – 3.22.2 (Kevin: "even if I pick a model it shouldn't take forever")
- OMEGA never waits forever on one brain anymore. If your saved/favorite brain hasn't said a word after about 4.5 s (8 s with Think on, 2.5 s for small talk), OMEGA asks a second brain at the same time (your next key, or the free cloud brain) and keeps whichever starts talking first. The slow one is cancelled.
- If your brain is already answering, nothing extra happens (no extra calls).
- Test: a favorite brain that takes 30 s → answer in 4.8 s (8.3 s with Think on).
- Tests: quick.js has 3 new checks. All 26 tests pass, 0 failures.

## Nov 30, 2026, 10:40 PM (LA) – 3.22.1 (Kevin's screenshot: "Hey what's up bro" took 24 s)
- Small talk ("hey what's up bro", "thanks", "lol", "good morning") now answers right away: one fast brain (Groq first), no team of 4 brains, no deep thinking, even with Think on. Test: 9 s → 0.3 s.
- Real questions still use the team, but the first answer shows the moment it arrives (no blank "Thinking…" after "Groq answered"), OMEGA waits only 5 s more for slow brains (was 12 s), and a combined answer replaces it in one go. Test: first words 9 s → 0.4 s, done 9 s → 5.4 s.
- Small talk replies are told to sound like a friend texting: one or two casual lines, no bold words, no "how can I assist you".
- Tests: new quick.js. All 26 tests pass, 0 failures.

## Nov 30, 2026, 9:25 PM (LA) – 3.22.0
- New: **OMEGA Bridge** (first step of "OMEGA uses your PC"). A free helper for your Windows PC, in the `bridge` folder on GitHub with a step-by-step guide. Once it runs and you scan its QR code, you can ask "what files are in my OMEGA folder on my PC", "read notes.txt from my PC", "find my budget file on my PC" or "take a screenshot of my PC".
- It can only **look** for now (no changing, deleting or running anything). OMEGA asks before every action (Allow once / Always allow / Deny), and the PC itself refuses anything without a fresh one-time yes from that card, without the long secret made on your PC, or outside the folders you picked.
- ☰ → Plug-ins → Advanced now has **Stop everything on my PC** and **Show my PC's log** (once a PC is connected).
- New free plug-ins, already on: 🎰 **Lottery numbers** ("what were the powerball numbers", "mega millions results": latest numbers + next drawing, official NY Lottery data) and 🌊 **Surf and waves** ("surf report Huntington Beach": wave height, period, direction, next 3 days).
- Faster when the free cloud is busy: if it says "wait 1 second", OMEGA now waits about that long instead of a fixed 4+ seconds. Test: busy answer 5.6 s before → 1.7 s now. If it doesn't say how long, OMEGA keeps the old safe wait.
- Tests: new bridge.js (51 checks, runs the real bridge and tries to break in) and lotsurf.js. All 25 tests pass, 0 failures.

## Nov 30, 2026, 6:40 PM (LA) – 3.21.0 / 3.21.1
- New: **Browse**. Say "go to espn.com" (or "what's on theverge.com", or paste any link). OMEGA reads the page for you, no "agent:" needed, and shows up to 4 of the page's pictures as small thumbnails under the answer. Tap one to open it.
- Ask about the pictures: "what's in the pictures on that page?" If you saved a key that can see (Gemini, ChatGPT, Pollinations), it really looks at them. Without one, OMEGA uses the captions the website gave them and says so honestly.
- The agent got a new "look at the pictures" tool. It asks first (Allow once / Always allow / Deny), like reading a page.
- New free plug-in, already on: 🥫 **Food labels** ("how much sugar in a Monster", "are Doritos bad for you") → calories, sugar, protein, salt, caffeine, Nutri-Score A–E and allergens from Open Food Facts.
- Faster: OMEGA keeps a page it read for 10 minutes, so follow-ups about it don't download it again (test: 1.6 s → 0.3 s). Thumbnails are small copies: the 4 NASA pictures I tried were 771 KB full size, 47 KB as thumbnails (16× less data on your phone).
- Safer: if the reader ever refuses the picture list, OMEGA still reads the page the plain way.
- 3.21.1 (found on the live site): after "go to nasa.gov" the brain said "I can't open websites". Now it's told it just opened the page and lists what's on it.
- Tests: new browse.js (27 checks); agent.js updated for the picture list. All 23 tests pass, 0 failures.

## Nov 30, 2026, 3:40 PM (LA) – 3.20.0
- Code mode works more like Claude Code. When you ask to change an app you already made ("make the button blue"), OMEGA now changes only those lines instead of writing the whole app again.
- Under the app you see what changed: "Edited · v2 · +1 −1 lines". Tap **Show changes** to see the old line in red and the new one in green, or **Undo** to go back (your next change builds on the undone version).
- New **Download** button on every app card: saves the app as an .html file (Files app on iPhone).
- If a quick change doesn't line up, OMEGA quietly rewrites the whole file the old way, so nothing is lost.
- Faster: real test on the free cloud brain, 5 changes to a to-do app: about 35 s each before, about 2.7 s each now (13× faster). Answers are also much shorter, so bigger apps don't get cut off.
- New free plug-ins, already switched on: 🎁 **Free games** ("any free games on Epic?" → games you can grab free now, normal price, how long it lasts, claim link; also Steam, PlayStation, Xbox, Switch, phone) and 🕹️ **PC game deals** ("cheapest price for Elden Ring on Steam" → best price, which store, lowest price ever).
- Tests: new codeedit.js. All 22 tests pass, 0 failures.

## Nov 30, 2026, 3:17 PM (LA) – 3.19.0
- Plug-ins screen made simple, like Claude's connectors (Kevin said adding a plug-in was confusing).
- ☰ → Plug-ins now shows just: a search box, **On** (everything you have, each with an on/off switch) and **Add more** (everything else, each with one blue Add button). Plug-ins and connectors are in one list.
- Connectors that need a key (Tavily, Zapier) open a small "Paste your key" box right in their row. No more scrolling to a form at the bottom.
- A small message pops up at the bottom when something is added or removed ("TV shows is on. Just ask normally.").
- The technical stuff (custom connector address, your own plug-in, agent settings and log, built-in skills) moved under **Advanced** at the bottom.
- Tests: look.js checks the new screen; ui.js now uses pretend weather so a busy weather site can't fail it. All 21 tests pass, 0 failures.

## Nov 30, 2026, 1:12 PM (LA) – 3.18.0
- New look, much closer to the ChatGPT iPhone app and Apple's own apps (Kevin said it still looked AI-made).
- Apple's font everywhere (no more fancy serif greeting, no Ω logo). Plain grey and white (black in dark mode), with Apple blue for links and buttons.
- Home screen: just "Good afternoon" and suggestion buttons. The big "One-time setup" box is now one small line ("Works offline too… Download").
- Message box: a soft grey pill like ChatGPT's, no outline or shadow.
- Answers: no emoji in the steps, "Worked for 3s ›" in plain grey like ChatGPT, the "Answered by…" line hides when the answer is done, live info sits in a soft grey card.
- Settings slide up from the bottom like an iPhone sheet, with a blue "Done" button, grouped lists and real iPhone on/off switches.
- Disclaimer now says "OMEGA can make mistakes. Check important info."
- Tests: new look.js. All 21 tests pass, 0 failures.

## Nov 30, 2026, 12:25 PM (LA) – 3.17.0 to 3.17.2
- New: **Agent mode**. Start a message with "agent:" (or say "go to nytimes.com and tell me the top story"). OMEGA makes a plan, uses its tools one step at a time and shows every step, like Claude.
- New: **permission cards**. Before OMEGA reads a website or uses a connector it asks: Allow once / Always allow / Deny. Risky things (delete, send, buy, post, install) can't be always-allowed and need a second "Are you sure?". Stop = Deny. Always-allowed items and a log of everything OMEGA did are in ☰ → 🧩 Plug-ins → Agent.
- New free plug-in: 🚙 **Driving time** ("how long is the drive from LA to Vegas" → about 270 miles, 4 h 59 min with no traffic, plus a Google Maps link). Already switched on.
- Faster: "Get a new answer" (and asking the same thing again within 90 s) reuses what OMEGA just looked up. Test: 2.0 s → 0.3 s.
- 3.17.1 (same day, found on the live site): the free brain sometimes writes 2 steps at once, which made the agent give up. Now it takes the first step and keeps going, and "go to <site>" reads that site first.
- 3.17.2: if the free brain is busy when writing the agent's final answer, OMEGA keeps trying by itself instead of showing raw results.
- Tests: new agent.js (32 checks). All 20 tests pass, 0 failures.

## Nov 30, 2026, 12:01 PM (LA) – 3.16.0
- New look, closer to the ChatGPT and Claude apps (Kevin said the old one looked AI-made).
- Home screen: no orange logo tile, no extra lines. Just a calm greeting in a classic font and small suggestion buttons.
- Message box: simple line icons instead of emoji (+, Search, Code, Think), and everything fits on one row.
- Answers: no orange "Ω" badge next to every answer, and the Copy / Read out loud / Try again / 👍 / 👎 buttons are now plain icons.
- Cleaner colors in light and dark mode; buttons are black/white instead of orange.
- All 19 tests pass, 0 failures.

## Nov 30, 2026, 9:31 AM (LA) – 3.15.0 to 3.15.2
- New free plug-in: 🧮 Wolfram|Alpha. Exact answers for math ("solve x^2 - 5x + 6 = 0"), science, calories ("calories in a Big Mac"), distances ("how far is LA from Tokyo"), populations and "how many days until…". Already switched on.
- New free plug-in: 🔮 Predictions. Live crowd odds from Manifold prediction markets ("what are the odds GTA 6 gets delayed again"). Already switched on.
- Faster: when you have connectors, OMEGA now starts the weather/web/news lookups right away instead of waiting for it to pick a connector first. Test: answer ready in 2.6 s instead of 4.6 s.
- More like Claude: new writing rules. Answer first, no filler, short paragraphs, bold only the key thing, 3 options for captions/ideas, an honest best guess when unsure, at most one question. Same 6 test questions: 463 words before, 295 after, with the same info.
- Fix: numbered steps with blank lines between them now count 1, 2, 3 (they used to all show "1.").
- 3.15.1: "what are the odds…" now always goes to Predictions, even right after a math question (found while checking the live site).
- 3.15.2: math answers show as normal math (x = 2, √, ×) instead of code like \\( x \\) or \\frac.
- Tests: new wolfram.js. All 19 tests pass, 0 failures.

## Agent / Bridge roadmap
Goal: OMEGA can use Kevin's PC, run code, browse and look at pages, always asking first (Allow once / Always allow / Deny, plus "Are you sure?" for risky things).
- [x] 1. Permission cards + agent loop in OMEGA (3.17.0): "agent:" messages, plan → tool → look → next (max 5 tools), Allow once / Always allow / Deny, risky = no always + "Are you sure?", Stop = deny, action log + always-allowed list in Plug-ins. Tools: web_search, read_page (asks per site), news, weather, every plug-in, connector tools (ask per tool). Code: AGENT_WHEN, askPermission, agentTools, agentRun in app.js; test tests/agent.js.
- [x] 2. Browse (3.21.0): "go to <site>" / links read the page (Jina Reader with X-With-Images-Summary), up to 4 thumbnails via wsrv.nl, 10-minute page cache (pageCache) + chat.lastPage for follow-ups, toolLookPics: a seeing key looks at 3 pictures (sent as 512 px data URLs), else site captions (honest). Agent tool look_at_pictures (asks first). No free no-key vision brain exists right now (Pollinations free text endpoint refuses images, Jina alt-text generation needs a key). Test: tests/browse.js.
- [x] 3. bridge/ (3.22.0): OMEGA Bridge, zero-dependency Node MCP server on 127.0.0.1:8765 (bridge/omega-bridge.js), start-omega-bridge.bat (checks Node, offers winget install of cloudflared), Cloudflare quick tunnel parsed from cloudflared output, pairing page /pair (only on the PC, never through the tunnel) with a QR of omega/#bridge=<base64url {u,s}> (secret only in the URL fragment). Secret: 32 random bytes in ~/.omega-bridge/secret.txt, Bearer on every request (timing-safe, 20 wrong = 1 min lock). Approval: omega/approve {name, arguments} -> one-time nonce bound to the exact tool + args, 60 s; tools/call needs _meta["omega/approval"]. Folder allow-list folders.txt (realpath, symlinks can't escape), log.txt, omega/stop (refuses all until restart), omega/log, typing stop/go in the window. Read-only tools: list_allowed_folders, list_files, read_file (text 100 KB, pictures 3 MB), search_files, screenshot (PowerShell on Windows). OMEGA side: "My PC" catalog entry (paste pairing link) + #bridge= link pairing with confirm, bridge tools only in the agent (pc__* tools, always a permission card, never in routedTools), PC_WHEN starts the agent ("on my PC", "screenshot of my PC"...), screenshots shown live (.pcshots), never saved, described only by a key that sees. Test: tests/bridge.js. NOT tested on Kevin's real PC or a real Cloudflare tunnel yet (the sandbox can't download cloudflared); a fake cloudflared checks the address parsing.
- [x] 4. Run code + write files (3.24.0, bridge 0.2.0): write_file (new file, or overwrite:true only; old file copied to ~/.omega-bridge/backups; result shows +/- line diff) and run_command (cmd /c on Windows, cwd must be an allowed folder, 60 s limit then taskkill /t, 20 KB output, NEVER_RUN blocklist: format, diskpart, shutdown, reg delete, rd /s on a drive root, rm -rf /...). Both annotated destructiveHint; omega/approve refuses them without confirmed:true; OMEGA sends confirmed only for risky tools, which always go through Allow once + "Are you sure?" (no Always allow, a forged saved "always" is ignored). Cards show file + first lines / exact command + folder (bridgeDetail). Test: tests/bridge2.js. Not tested on Kevin's real Windows PC (cmd.exe quoting with windowsVerbatimArguments is the part to watch).
- [x] 5. Browser control (3.26.0, bridge 0.3.0): optional playwright-core@1.65.1 (the .bat offers `npm install`, or no-browser.txt to skip), require.resolve at start + lazy require; launchPersistentContext in ~/.omega-bridge/browser-profile, channel msedge → chrome → bundled (OMEGA_BROWSER_CHANNEL), headed (OMEGA_HEADLESS for tests). Tools only listed when installed: browser_open, browser_look (read-only), browser_click, browser_type (risky = destructiveHint → Allow once + Are you sure, bridge refuses without confirmed), browser_close. Snapshot = title, address, up to 40 numbered clickables (data-omega-n), 4 KB text, jpeg screenshot. Safety: http/https only; ctx.route aborts localhost/127/10/192.168/172.16-31/169.254/::1/.local/number hosts (OMEGA_BROWSER_ALLOW_LOCAL=host:port for tests only); redirects slip past route, so pageSnapshot refuses + blanks any page whose final URL is blocked; /pair refuses Sec-Fetch-Site other than none; never types into password/cc/cvv/ssn/one-time-code fields; one browser step at a time; Stop everything closes it. OMEGA: BRIDGE_SAY + bridgeDetail for browser cards (page shown via bridgePageNow), PC_WHEN catches "in my browser on my PC", planner rule for numbered targets, browser pictures replace the previous one (.bshot), no vision call for browser pictures (page text is already there). Test: tests/browserctl.js. NOT tested on Kevin's real Windows PC / real Edge.
- [~] 6. (3.29.0, bridge 0.4.0; 3.31.0, bridge 0.5.0: take-over for sign-ins + PC status line) DONE: browser_scroll (read-only: down/up/top/bottom or to words; snapshot after a scroll lists only items not above the screen and text from the screen down, plus "Scrolled down: about N% of the page seen"), browser_select (risky/destructiveHint → Allow once + Are you sure; matches choice by exact/starts/contains; refuses non-<select> and SECRET_FIELD dropdowns like cc-exp), dropdowns list their choices in the snapshot (* = picked), findTarget falls back to getByLabel (works after scrolling), SIGINT/SIGTERM/SIGHUP handler (Playwright's own handler kept the bridge alive after Ctrl+C; now handleSIG*: false + ours closes the browser and exits). Test: tests/scrollsel.js. STILL NEXT: let OMEGA "watch" a page (look again every N minutes and tell Kevin when something changes), scroll (browser_scroll) and pick from dropdowns (browser_select), and a "take over" note when a site needs Kevin's login (he types it on the PC). Also: a tiny phone-side "PC status" line (bridge version, browser on/off) in Plug-ins.
- Code mode track (3.19.0): quick edits (only changed lines), Edited vN +/− with Show changes and Undo, Download. Next for Code mode: a short plan before big apps, multi-file projects, and running the app's own tests after each edit.
- Speed note (3.21.1 live check): a second question asked within ~5 s of the first waited ~40 s on the free cloud. 3.22.0: OMEGA now waits exactly as long as the cloud says on a 429 (Retry-After header, retryAfterSeconds in the JSON, or "try again in N s" text) instead of a fixed 4-12 s + 45 s cool-down. Could not reproduce a real Pollinations 429 from the sandbox (8 parallel and back-to-back calls all answered in <1 s), so the real 429 body format is unconfirmed; check on the live site.
- 3.23.0 note: this run did the writing style (C) + speed (warm-up) + plug-ins; step 4 is still next.
- 3.25.0 note: this run did Code mode (D: small self-fixes, 2 rounds) + speed (free backup brains ch.at / LLM7, direct connector routing) + GTA 6 Guide / OutfitMaker connectors. Step 5 (browser control) is still next. Code mode next: a short plan before big apps, multi-file projects.
- Code mode track 3.26.2: safety + legal check (safetyFixEasy / safetyIssues before testAndFix's fix loop). Next: a Supabase/Firebase-style app would need RLS + server-side keys; OMEGA apps are single files, so the check stays client-side.
- Quality note (3.26.1 live): "agent: top story on nasa.gov" read the page but the answer said it couldn't find it: Jina's text for nasa.gov is mostly menu links in the first 4.5 KB. Next: skip link-list menus in toolRead before clipping.
- 3.26.0 note: this run did E step 5 (browser control) + Fortnite plug-in + agent first step without a planner call. Next run: C (writing like Claude) or D (Code mode: short plan before big apps, multi-file projects) are due.
- 3.27.0 note: this run did C (nested lists, explain answers) + B (pageClean in toolRead: menus/link runs dropped before the 4,500-char clip, fixes the nasa.gov quality note) + Is it down? connector + On this day plug-in. Next run: E step 6 (watch a page / browser_scroll / browser_select) or D (short plan before big apps).
- 3.29.0 note: this run did E step 6 part 1 (scroll + dropdowns) + B (connectors that keep no session are called without the 3-step hello after OMEGA opens: c.nosid, fast path in mcpCall with fallback; 4 trips → 1) + Flight status connector (Airportia). Next run: C (writing like Claude) or D (Code mode: multi-file projects, running the app's own tests after each edit). E next: watch a page for changes, take-over note for logins, PC status line.
- 3.28.0 note: this run did D (Code mode plan shown as a ticking to-do list) + B (Code mode builds skip live lookups / which-tool / follow-up rewrite calls) + TikTok connector (Viewoo). Next run: E step 6 (watch a page / browser_scroll / browser_select) or C. Code mode next: multi-file projects, running the app's own tests after each edit, ticking plan steps by real test results.
- 3.30.0/3.30.1 note: this run did C (casual-tone note per message: toneFor/SLANG; ~~strike~~ and - [ ] checklists) + B (memWorthy: memory brain only for messages that say something about you, 12 → 5 calls on the test set) + Group links connector (150ct; final: true = a connector that MAKES something shows its own answer, no brain retelling). Next run: E (watch a page for changes, take-over note for logins, PC status line) or D (Code mode: multi-file projects, running the app's own tests after each edit).
- 3.31.0 note: this run did E step 6 part 2 (bridge 0.5.0: pageSnapshot adds "LOGIN NEEDED" only on sign-in pages = sign-in words in address/title/h1 + a visible password or one-time-code box; OMEGA takeOver() card "Your turn on your PC" with I'm done, go on / Stop, one card per page per task (tookOver), Stop pushes "did not sign in" and ends; pcStatusLine() reads omega/status into #pcStatus) + B (warmConn: <link rel=preconnect> to a connector's origin while typing text that matches its `when`, 200 ms debounce, 30 s per origin, max 6 links; real Everylot first call 618 → 212 ms) + Used cars connector (Everylot: carOf/USED_CAR_WHEN/carNear, market_prices / search_listings / price_drops; AgentDeals skips used-car questions). E STILL NEXT: watch a page for changes (look again every N minutes, tell Kevin when it changes). Next run: C (writing like Claude) or D (Code mode: multi-file projects, running the app's own tests after each edit).
Every step gets mocked tests (fake bridge server) before it ships. Never auto-approve anything.

## Nov 30, 2026, 5:45 AM (LA) – 3.14.0
- New free connector: 🏈 Sports Live. Injury reports ("any injuries on the Rams?"), betting odds and spreads ("what's the spread for the Lakers game"), and the latest league news (NFL, NBA, MLB, NHL, soccer, college, UFC). Shows a clean list.
- 6 new free plug-ins, already switched on: 🍹 Drinks (cocktail recipes), ❓ Trivia (OMEGA quizzes you one question at a time), 🚀 Rocket launches (next SpaceX/NASA launches), 🏎️ Formula 1 (last race, next race, standings), 🚗 Car recalls ("2019 Honda Civic recalls", official US data), 🌅 Sunrise and sunset (plus golden hour).
- New plug-ins from future updates now switch on by themselves, so you don't have to add them.
- Tests fixed (same day): ui.js and cloud.js were out of date. They now use a pretend cloud brain like the other tests. All 18 tests pass, 0 failures.

## Nov 30, 2026, 1:10 AM (LA) – 3.13.0 / 3.13.1
- New free connector: 🛒 AgentDeals (shopping). Compares prices at Amazon, Walmart, Target, Best Buy, Costco and 160+ stores, and shows today's best deals (good for Cyber Monday). Shows a clean list: product, price, store, old price, stars, buy link.
- New free connector: 🎟️ What's Up In (events). Concerts, comedy, festivals, food and free things to do in LA and 35+ big cities. Shows a clean list: name, day and time, place, price, link.
- Add them: ☰ → 🧩 Plug-ins & connectors → tap Add. Then ask "cheapest AirPods Pro" or "comedy shows in LA this weekend".
- Fix: connectors no longer send extra settings to tools that refuse them.
- 3.13.1: if the free brain is busy or breaks while picking, OMEGA goes straight to the shopping or events connector anyway (it guesses the product, city and dates by itself), so you never have to ask twice.

## Nov 29, 2026, 9:45 PM (LA) – 3.12.0
- No more "try again": if the free brain is busy, OMEGA keeps trying on its own (up to 3 more times) and still gets you the answer.
- Flights and hotels now show right away as a clean list (price, airline, times, booking link / hotel, stars, rating, cheapest deal), even before the brain writes its answer.
- If the brain is busy when picking flights or hotels, OMEGA asks it again by itself.

## Nov 29, 2026, 8:30 PM (LA) – 3.11.0 to 3.11.2
- New free connectors: ✈️ Kiwi.com (flights) and 🏨 Trivago (hotels). ☰ → 🧩 Plug-ins & connectors → Add.
- OMEGA knows today's date and your city when it searches.
