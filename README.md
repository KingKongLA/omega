# OMEGA

Your own AI that runs **on your phone**, in the browser. No server, no account, no monthly bill.

## What it can do
- **Chat** like a friend, on your device and offline after the first download.
- **Picks the best brain for your device** automatically (iPhone, iPad, Android, computer), and uses every processor core (multi-core mode).
- **Brains** (open-source, download once):
  - Processor brains via [wllama](https://github.com/ngxson/wllama) (llama.cpp in WebAssembly): **LFM2.5 1.2B** (default on phones), Qwen3 0.6B, Qwen3.5 0.8B, LFM3 1.7B, Qwen3 1.7B, Qwen3 4B, Llama 3.2 1B.
  - Fast mode on a computer's graphics chip via [WebLLM](https://github.com/mlc-ai/web-llm): Qwen3 1.7B/4B, Llama 3.2 3B, Qwen2.5 Coder 3B.
  - **Free cloud brain, on by default**: when online, answers come from a big free model through [Pollinations](https://pollinations.ai) (no key, no signup). Offline or when it's busy, the phone brain answers. Optional: paste one free key (kept on your device) and OMEGA detects it: [Google Gemini](https://aistudio.google.com/apikey) (thinks out loud, sees photos), [Groq](https://console.groq.com/keys) (fastest), [OpenRouter](https://openrouter.ai) (DeepSeek) or Pollinations. If that brain hits its limit, the free cloud answers instead.
  - **See it think**: like ChatGPT and Claude, a live "💡 Thinking…" panel shows each step (searching, reading, testing, fixing) and the model's own thoughts; tap "Thought for Ns" later to read them.
  - **Deep research**: start a message with "research ..." and OMEGA runs several web searches, reads the top pages and writes a report with sources.
  - **Live sports**: "did the Lakers win?", "when do the Rams play next?" → exact scores, next game time, TV channel and record from ESPN's free scoreboard (NBA, NFL, MLB, NHL, WNBA).
  - **Video editor (on your phone, free)**: attach a video and say "cut the first 3 seconds", "make it vertical for TikTok" (or "…with a blurred background" so gameplay isn't cut off), "zoom in 1.5x", "add text \"DAY 1\"", "speed it up 2x", "slow motion", "mute it", "black and white", "turn it into a GIF", "just the audio as MP3", "add captions" (TikTok-style captions from what is said, using [Whisper](https://huggingface.co/onnx-community/whisper-base_timestamped) on the phone), "transcribe it", or attach 2–3 clips and say "merge these". Photos → "make a slideshow video". Uses [ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm); the editor (31 MB) downloads once. Save straight to Photos with the Save button.
  - **OMEGA tests the apps it builds**: every app or game runs in a hidden sandbox where OMEGA taps its buttons and the screen. If it finds an error, the cloud brain fixes it automatically (or you get a "Fix it" button).
  - **Long code from the free cloud**: the free cloud stops each answer early, so OMEGA asks it to continue and stitches the parts into one complete file.
  - **Auto memory**: facts you share about yourself ("I run a construction business in LA") are saved automatically ("🧠 Memory updated"). See or delete them in Settings.
  - **Never freezes in long chats**: a watchdog restarts a stuck brain and answers again; the chat window keeps a stable start so the brain can reuse what it already read.
- **Eyes:** looks at photos and videos with a small vision brain (LFM2-VL) running on your device.
- **Files:** attach PDFs and text files and ask about them. Limits keep the phone safe: 3 files per message, photos up to 25 MB, one video up to 200 MB / 10 minutes, PDFs up to 30 MB / 60 pages.
- **Live info:** time and weather for any city (Open-Meteo, wttr.in backup), news (Bing News, NYT), web search (DuckDuckGo via Jina Reader, Wikipedia), crypto (CoinGecko, Coinbase backup), currency (Frankfurter, ExchangeRate-API). All free, no keys.
- **Plug-ins** (☰ → Plug-ins: search, an "On" list with switches and an "Add more" list with one-tap Add; custom connectors under Advanced): one-tap free plug-ins (dictionary, recipes, 🍹 drinks, ❓ trivia, 🚀 rocket launches, 🏎️ Formula 1, 🚗 car recalls, 🌅 sunrise/sunset, 🚙 driving time, 🧮 Wolfram|Alpha (math, science, calories, distances), 🔮 predictions (Manifold odds), 🎁 free games (GamerPower), 🕹️ PC game prices (CheapShark), 🥫 food labels (Open Food Facts), books, TV, music, earthquakes…) and MCP connectors like Claude uses: Exa search, Hugging Face, DeepWiki, Context7, ✈️ **Kiwi.com flights**, 🏨 **Trivago hotels**, 🛒 **AgentDeals price comparison** and 🎟️ **What's Up In events** and 🏈 **Sports Live** injuries, odds and league news (no key), plus Firecrawl, Tavily and Zapier with your own key. Ask "cheap flights from LA to Tokyo Dec 15" or "hotels in Paris Dec 18-20".
- **Browse**: "go to espn.com", "what's on theverge.com" or any pasted link: OMEGA reads the page for real (free Jina Reader), shows up to 4 of its pictures as small thumbnails (free wsrv.nl copies), and keeps the page for 10 minutes so follow-ups ("what's in the pictures on that page?") answer right away. A key that can see (Gemini, ChatGPT, Pollinations) looks at the pictures for real; otherwise OMEGA uses the site's own captions and says so. The agent has a matching look_at_pictures tool (asks first).
- **Agent (works in steps)**: start a message with "agent:" (or "go to nytimes.com and tell me the top story"). OMEGA plans, uses its tools one step at a time and shows each step. It asks before it reads a website or uses a connector (Allow once / Always allow / Deny), asks "Are you sure?" before anything risky (delete, send, buy, post), and Stop = deny. Always-allowed items and a log of every action are in ☰ → 🧩 Plug-ins.
- **Exact answers** for math, unit conversions, and the time (no guessing).
- **Pictures:** "draw a…" makes an image with the free Pollinations service.
- **Code:** writes apps and games you can play right away (built-in games: Flappy Bird, Snake, Pong, Breakout, Tic-Tac-Toe), runs JavaScript and Python in a locked sandbox. Like Claude Code: it tests its own apps and fixes bugs, and when you ask for a change ("make the button blue") it changes only those lines (quick edit, about 13× faster on the free cloud), shows "Edited · v2 · +1 −1 lines" with Show changes and Undo, and has a Download button for the .html file.
- **Think mode, redo, edit, read aloud, chat search, export, light/dark themes.**
- **Memory and learning:** profile, facts ("remember that…"), lessons from 👎 feedback, and exportable training data. Stored only on your device.

## Use it
Open the site in **Safari on iOS 26+** (or Chrome/Edge on a computer), tap **Download OMEGA's brain**, then chat. Tap Share → **Add to Home Screen** to use it like an app and keep the brain saved.

## Files
`UPDATES.md` history of changes and Kevin's rules · `index.html` page · `style.css` look · `app.js` everything else · `games.js` built-in games · `play.html` shareable game links · `worker.js` fast-mode brain worker · `sw.js` offline support and multi-core mode · `evals/quiz.json` fixed test questions for comparing brains.
