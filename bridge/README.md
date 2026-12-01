# OMEGA Bridge (for your Windows PC)

OMEGA Bridge is a small free helper. While it runs on your PC, OMEGA on your iPhone can **look at your PC**:

- list the files in a folder ("what files are in my OMEGA folder on my PC?")
- read a text file or show a picture ("read notes.txt from my PC")
- find a file by name ("find my budget file on my PC")
- take a screenshot of your screen ("take a screenshot of my PC")

**This version can only look. It cannot change, delete, run or install anything.**

## How it keeps you safe

- **It asks you first, every time.** OMEGA shows a card: *Allow once / Always allow / Deny*. Nothing happens until you tap.
- **The PC checks too.** The bridge refuses any action that does not carry a one-time "yes" from that card. A "yes" works once, for that exact file, for 60 seconds.
- **Only the folders you pick.** At first that is just one new folder: `C:\Users\<you>\OMEGA`. You choose more (see step 5).
- **A secret only your PC knows.** It is made on your PC the first time. It is never in OMEGA's code or on GitHub. Keep the pairing link and QR code private: they work like a password.
- **On only while you want it.** It runs only while its black window is open. Close the window and it is off.
- **Stop button.** In OMEGA: ☰ → Plug-ins → Advanced → **Stop everything on my PC**. The bridge then refuses everything until you restart it. You can also type `stop` in the black window (and `go` to allow again).
- **A log of everything.** The bridge writes every request, yes, no and result to `C:\Users\<you>\.omega-bridge\log.txt`. In OMEGA, tap **Show my PC's log**.

## Set it up (one time, about 10 minutes)

1. **Install Node.js** (free): go to https://nodejs.org, click the big **LTS** button, open the file you downloaded and click Next until it's done.
2. **Get OMEGA Bridge**: go to https://github.com/KingKongLA/omega, tap the green **Code** button, then **Download ZIP**. Open the ZIP and drag the `bridge` folder to your Desktop.
3. **Start it**: open the `bridge` folder and double-click **start-omega-bridge.bat**.
   - If Windows says "Windows protected your PC", click **More info**, then **Run anyway** (it's just this small script).
   - The first time it asks to install **cloudflared** (Cloudflare's free secure link, so your phone can reach your PC from anywhere, no account needed). Type **Y** and press Enter. When it's done, double-click **start-omega-bridge.bat** again.
4. **Pair your phone**: a page opens on your PC with a **QR code**. Point your iPhone **Camera** at it and tap the link. OMEGA opens and asks **"Connect OMEGA Bridge on your PC?"** Tap **OK**.
   - No QR code? Copy the long link from the black window, send it to yourself, open it on the phone. Or paste it in OMEGA: ☰ → Plug-ins → Add more → **My PC** → Add.
5. **Pick folders (optional)**: open `C:\Users\<you>\.omega-bridge\folders.txt` in Notepad. Each line is a folder OMEGA may look at. Remove the `#` in front of Desktop, Documents or Downloads to allow them, save, then close the black window and start the bridge again.

## Every day

- Double-click **start-omega-bridge.bat** when you want OMEGA to use your PC. Close the window when you're done.
- The free Cloudflare link changes each time you start the bridge, so **scan the new QR code** each time (it takes 5 seconds).
- Ask things like "what's in my Downloads folder on my PC" or "take a screenshot of my PC".

## Coming next (step by step, always with your permission)

- Run code and write files on your PC (with a second "Are you sure?" for anything risky).
- Open web pages in a real browser on your PC, click and type.

## For the curious

- `omega-bridge.js` is a tiny MCP server (the same kind of connector OMEGA already uses), listening only on your own PC (`127.0.0.1:8765`). The Cloudflare quick tunnel gives it a private https address.
- Settings live in `C:\Users\<you>\.omega-bridge\` (`secret.txt`, `folders.txt`, `log.txt`). Delete `secret.txt` and restart to make a new pairing code (the old one stops working).
- Tested with fake files and a fake phone in `tests/bridge.js` (wrong secret, other websites, missing or reused approvals, folders outside the list, shortcuts that point outside, Stop everything).
