# OMEGA Bridge (for your Windows PC)

OMEGA Bridge is a small free helper. While it runs on your PC, OMEGA on your iPhone can **use your PC**:

- list the files in a folder ("what files are in my OMEGA folder on my PC?")
- read a text file or show a picture ("read notes.txt from my PC")
- find a file by name ("find my budget file on my PC")
- take a screenshot of your screen ("take a screenshot of my PC")
- **new in 0.2:** save a text file ("save this shopping list as list.txt on my PC")
- **new in 0.2:** run a command or a program ("run node app.js on my PC", "run python hello.py on my PC") and show you what it printed
- **new in 0.3:** use a real browser window on your PC ("open youtube.com in my browser on my PC and search lofi beats"). OMEGA opens the page, reads it, sends you a picture of it, and can click and type for you
- **new in 0.4:** scroll long pages ("scroll down", "scroll to the reviews") and pick from dropdowns ("pick Large in the size menu"). Also: closing the bridge with Ctrl+C now really quits it and closes its browser
- **new in 0.5:** when a page in the PC browser asks you to sign in (a password or a code box), OMEGA stops and shows "Your turn": type it yourself in that browser window on the PC, then tap **I'm done, go on** on your phone. OMEGA never types passwords or codes. Your phone also shows a little status line for your PC (☰ → Plug-ins → Advanced → My PC): bridge version, browser add-on on/off, allowed folders.

**Saving, running, clicking, typing and picking from a dropdown always ask twice** (Allow once, then "Are you sure?"). They can never be "always allowed". It cannot delete files, and it never runs commands that could wreck a PC (format, shutdown, wiping a drive...).

## How it keeps you safe

- **It asks you first, every time.** OMEGA shows a card: *Allow once / Always allow / Deny*. Nothing happens until you tap.
- **The PC checks too.** The bridge refuses any action that does not carry a one-time "yes" from that card. A "yes" works once, for that exact file or command, for 60 seconds. For saving or running, the PC also needs your "Are you sure? Yes".
- **Nothing is lost.** Saving over a file you already have only happens if OMEGA asks for it, and the old file is copied to `C:\Users\<you>\.omega-bridge\backups` first. OMEGA shows you what changed (+ added lines, - removed lines).
- **Commands stay in your folders and stop by themselves.** A command runs inside one of your allowed folders and is stopped after 60 seconds.
- **Only the folders you pick.** At first that is just one new folder: `C:\Users\<you>\OMEGA`. You choose more (see step 5).
- **A secret only your PC knows.** It is made on your PC the first time. It is never in OMEGA's code or on GitHub. Keep the pairing link and QR code private: they work like a password.
- **On only while you want it.** It runs only while its black window is open. Close the window and it is off.
- **Stop button.** In OMEGA: ☰ → Plug-ins → Advanced → **Stop everything on my PC**. The bridge then refuses everything until you restart it. You can also type `stop` in the black window (and `go` to allow again).
- **The browser is kept apart.** It is Microsoft Edge in its own separate window and profile (`C:\Users\<you>\.omega-bridge\browser-profile`), so your normal logins, passwords and history are never touched. You can watch everything it does. It never opens addresses inside your PC or home network (so a web page can't reach the bridge or your router), and it **never types passwords, codes or card numbers**: type those yourself in the window.
- **A log of everything.** The bridge writes every request, yes, no and result to `C:\Users\<you>\.omega-bridge\log.txt`. In OMEGA, tap **Show my PC's log**.

## Set it up (one time, about 10 minutes)

1. **Install Node.js** (free): go to https://nodejs.org, click the big **LTS** button, open the file you downloaded and click Next until it's done.
2. **Get OMEGA Bridge**: go to https://github.com/KingKongLA/omega, tap the green **Code** button, then **Download ZIP**. Open the ZIP and drag the `bridge` folder to your Desktop.
3. **Start it**: open the `bridge` folder and double-click **start-omega-bridge.bat**.
   - If Windows says "Windows protected your PC", click **More info**, then **Run anyway** (it's just this small script).
   - The first time it asks to install **cloudflared** (Cloudflare's free secure link, so your phone can reach your PC from anywhere, no account needed). Type **Y** and press Enter. When it's done, double-click **start-omega-bridge.bat** again.
4. **Pair your phone**: a page opens on your PC with a **QR code**. Point your iPhone **Camera** at it and tap the link. OMEGA opens and asks **"Connect OMEGA Bridge on your PC?"** Tap **OK**.
   - No QR code? Copy the long link from the black window, send it to yourself, open it on the phone. Or paste it in OMEGA: ☰ → Plug-ins → Add more → **My PC** → Add.
5. **Browser add-on (optional)**: the first time, the black window asks "Install the free browser add-on now?" Type **Y** and press Enter (it takes about a minute). Say N if you don't want it; you can turn it on later by deleting `no-browser.txt` in the bridge folder.
6. **Pick folders (optional)**: open `C:\Users\<you>\.omega-bridge\folders.txt` in Notepad. Each line is a folder OMEGA may look at. Remove the `#` in front of Desktop, Documents or Downloads to allow them, save, then close the black window and start the bridge again.

## Every day

- Double-click **start-omega-bridge.bat** when you want OMEGA to use your PC. Close the window when you're done.
- The free Cloudflare link changes each time you start the bridge, so **scan the new QR code** each time (it takes 5 seconds).
- Ask things like "what's in my Downloads folder on my PC" or "take a screenshot of my PC".

## Already have the bridge? Update it (2 minutes)

1. Close the black OMEGA Bridge window.
2. Download the ZIP again (step 2 above) and replace the `bridge` folder on your Desktop with the new one. Your secret, folders and log stay (they live in `.omega-bridge`, not in this folder).
3. Double-click **start-omega-bridge.bat** (say Y to the browser add-on if you want it) and scan the QR code again.

## Using the browser

- Ask "open espn.com in my browser on my PC". Tap **Allow once**. A browser window opens on the PC, and OMEGA shows you a picture of it plus what the page says.
- Then ask for the next step: "search for Lakers in it", "click Scores". Clicking and typing ask **Allow once** and **"Are you sure?"** each time, and the card shows exactly what will be clicked or typed, and on which page.
- "close the browser on my PC" closes it. **Stop everything** closes it too.

## For the curious

- `omega-bridge.js` is a tiny MCP server (the same kind of connector OMEGA already uses), listening only on your own PC (`127.0.0.1:8765`). The Cloudflare quick tunnel gives it a private https address.
- Settings live in `C:\Users\<you>\.omega-bridge\` (`secret.txt`, `folders.txt`, `log.txt`). Delete `secret.txt` and restart to make a new pairing code (the old one stops working).
- Tested with fake files and a fake phone in `tests/bridge.js` (wrong secret, other websites, missing or reused approvals, folders outside the list, shortcuts that point outside, Stop everything), `tests/bridge2.js` (saving and running without the second yes, overwriting, a different command than the one approved, dangerous commands, commands that never end) and `tests/browserctl.js` (a real headless browser: clicking and typing without the second yes, opening the bridge itself or home-network addresses, typing into password boxes, Stop everything). Not yet tested on a real Windows PC.
