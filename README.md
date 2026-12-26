# Night Shift

A cozy cartoon office at night that you just walk around in. Everyone in it is Claude under the hood.

![Susan puts a chart on the TV](screenshots/susan-puts-a-chart-on-the-tv.jpg)

## Open it

```bash
npm start
```

It opens http://127.0.0.1:4190. Nothing to install. Everyone is their own full Claude Code session: files, commands, the web, your connected apps. They work through the `claude` CLI on your Mac, signed in with your Claude plan (`claude auth login`). They count toward the plan's usage limits, not API tokens. API keys are removed before the CLI starts, and if it still reports one, the office refuses to talk.

The private link, https://claude.ai/artifact/RUCgGaqGMHt8hW9hGYqbTb, is the same page. There it asks Claude directly on the plan of whoever is signed in, so it needs no Mac, but it is chat, TV and levels only. No files, no commands.

## How the full access works

- They start in `~/github/poppy-lp-v2` (change it with `OFFICE_FOLDER`) and follow the same CLAUDE.md, settings and connected apps as any Claude Code session there.
- Permission mode is auto: routine things happen, and anything Claude Code wants a yes for shows up as Allow / No in that person's chat. `OFFICE_MODE=manual` asks far more often.
- Walk away and they keep working. They call out when they have an answer or need an OK. Reloading the page loses nothing. Closing the server stops them.
- Each person keeps one session until you press New chat. Session ids are in `~/.night-shift-sessions.json`.

![Susan asks before writing a file](screenshots/susan-asks-before-writing-a-file.jpg)

## What is in it

- **People:** Claude (anything), Greg (sales), Dale (fitness), Walter (big decisions), Todd (ideas), Linda (content), Susan (money), Carl (building), Priya (strategy), and a security guard. Each remembers their own chats with you, and only those.
- **The TV:** ask anyone for a projection or a comparison and a line or bar chart goes up. On the Mac they can look the real numbers up. On the link, numbers come from the chat.
- **Levels (v0):** ideation, content, business, finance, building, fitness. Claude decides what a chat was worth, 5 to 30 XP. Kept in `~/.night-shift-levels.json` on the Mac, and in the page's own private storage on the link. The two do not sync.
- **Keys:** walk WASD or arrows, look with the mouse, use or talk E or click, Claude T, levels L, pose Q, jump space, run shift, cursor back Esc.

## Code

- `src/` is the page in three pieces. Edit there, then `npm run build` to make `index.html`.
- `server.js` serves the page and runs the CLI. It leads to full Claude Code, so it only answers this page on this Mac: it listens on 127.0.0.1 and checks host, origin and a header. `OFFICE_MODEL` and `OFFICE_EFFORT` change the model (default: claude-opus-5-6, medium).
- `candy-version/` is the first one, a stealing game in a cake office.
