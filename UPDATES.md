# OMEGA updates

## Kevin's rules (every update must keep these)
- **Never make Kevin ask twice.** OMEGA goes straight to the info he asks for. No "busy, try again" messages: when the free cloud brain or a connector is busy, OMEGA keeps trying by itself, and if it still can't, it shows the real info it found as a clean card (never raw data).
- Everything stays free ($0), works on his iPhone (Safari), and no keys ever go in this repo.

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
