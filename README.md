# Night Shift

A cozy cartoon office at night that you just walk around in. Everyone in it is Claude or GPT under the hood.

![Susan puts a chart on the TV](screenshots/susan-puts-a-chart-on-the-tv.jpg)

## Open it

```bash
npm start
```

It opens http://127.0.0.1:4190. Nothing to install. Everyone is their own full Claude Code session: files, commands, the web, your connected apps. They work through the `claude` CLI on your Mac, signed in with your Claude plan (`claude auth login`). They count toward the plan's usage limits, not API tokens. API keys are removed before the CLI starts, and if it still reports one, the office refuses to talk.

**GPT instead:** the same thing works with Codex, signed in with your ChatGPT plan (`codex login`). Click **Switch to GPT** under any chat and everyone thinks with GPT from then on. Open chats carry on. API keys are refused there too. In auto mode Codex works in its folder and its own reviewer checks anything beyond that; in manual mode it asks before it changes or runs things.

The private link, https://claude.ai/artifact/RUCgGaqGMHt8hW9hGYqbTb, is the same page. There it asks Claude directly on the plan of whoever is signed in, so it needs no Mac, but it is chat, TV and levels only. No files, no commands.

## How the full access works

- They start in `~/github/poppy-lp-v2` (change it with `OFFICE_FOLDER`) and follow the same CLAUDE.md, settings and connected apps as any Claude Code session there.
- Permission mode is auto: routine things happen, and anything Claude Code wants a yes for shows up as Allow / No in that person's chat. `OFFICE_MODE=manual` asks far more often.
- Walk away and they keep working. They call out when they have an answer or need an OK. Reloading the page loses nothing. Closing the server stops them.
- Every chat is kept for good, one file each, in `~/.night-shift-chats`. New chat starts another one and keeps the old one. Press C or click **Chats** to see them all, search every word, open one and carry on where it stopped (each chat has its own Claude Code session).

![Susan asks before writing a file](screenshots/susan-asks-before-writing-a-file.jpg)

## Play with friends

1. Click **Friends**, put your name in, then **Open my office to friends**, and send them the link.
   The link is the room: it works even when you are not there, whoever comes first is in, and when somebody leaves the others carry on. Yours stays the same (`~/.night-shift-room.json`) until you press **Close my office**.
2. They tap it, type a name and walk in. Nothing to install, phones work too. Up to 8 people. Press Y to say something to everyone in the room.
3. When they talk to a coworker, the office offers to bring their own AI. **Open my Claude** or **Open my GPT** opens it with the message already typed (they press Enter), or **Copy for my agent** gives them the text to paste. Their AI runs `npx -y github:CleverProgrammer/qazi-office-game <code> claude` (or `gpt`), and a new tab puts them back in the same room with their AI connected. That part needs a computer with Node and Claude Code or Codex.

There is no "sign in" button on the link because neither company lets a website run on a visitor's plan without approval. Claude Code or Codex on their own computer needs none.

The link is https://cleverprogrammer.github.io/qazi-office-game/ (GitHub Pages, straight from main), so a push updates it.

The coworkers are always each player's own Claude or GPT, on their own plan. On a friend's computer they start in the home folder and ask before they do things. Players share only names, looks, movement, who is talking to which coworker, and what players say to each other. Claude chats, the TV and files are never sent. Each player also has their own coworkers walking around and their own light switch.

Players connect straight to each other, so they can see each other's IP address like in most peer-to-peer games. They find each other through ten public relays at once ([Trystero](https://github.com/dmotz/trystero)), so one being down or turning you away does not matter, and the relays only see an encrypted hello. When two networks cannot connect directly, PeerJS's free public server carries the traffic. The code is the key to the room: anyone who has it can walk in while the office is open. **Send home** removes someone, and closing and opening the office makes a new code.

## What is in it

- **People:** Claude (anything), Greg (sales), Dale (fitness), Walter (big decisions), Todd (ideas), Linda (content), Susan (money), Carl (building), Priya (strategy), and a security guard. Each remembers their own chats with you, and only those.
- **The TV:** ask anyone for a projection or a comparison and a line or bar chart goes up. On the Mac they can look the real numbers up. On the link, numbers come from the chat.
- **Levels (v0):** ideation, content, business, finance, building, fitness. Claude decides what a chat was worth, 5 to 30 XP. Kept in `~/.night-shift-levels.json` on the Mac, and in the page's own private storage on the link. The two do not sync.
- **Keys:** walk WASD or arrows, look with the mouse, use or talk E or click, Claude T, levels L, pose Q, jump space, run shift, cursor back Esc.

## Code

- `src/` is the page in three pieces. Edit there, then `npm run build` to make `index.html`.
- `server.js` serves the page and runs the CLI. It leads to full Claude Code, so it only answers this page on this Mac: it listens on 127.0.0.1 and checks host, origin and a header. `OFFICE_MODEL` and `OFFICE_EFFORT` change the model (default: claude-opus-5-6, medium).
- `gpt.js` runs one person on Codex (`codex app-server`). `OFFICE_GPT_MODEL` changes the model (default: whatever Codex is set to).
- `src/4-all-chats.js` is the Chats screen and how chats are loaded and kept.
- `src/5-friends.js` is everything about playing together. It checks all that comes in and never passes any of it to Claude or the server.
- `candy-version/` is the first one, a stealing game in a cake office.
