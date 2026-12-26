# Night Shift

A cozy cartoon office at night that you just walk around in. Everyone in it is Claude under the hood.

![Susan puts a chart on the TV](screenshots/susan-puts-a-chart-on-the-tv.jpg)

## Open it

```bash
npm start
```

It opens http://127.0.0.1:4190. Nothing to install. The chats go through the `claude` CLI on your Mac, signed in with your Claude plan (`claude auth login`). They count toward the plan's usage limits, not API tokens. API keys are removed before the CLI starts, and if it still reports one, the office refuses to talk.

The private link, https://claude.ai/artifact/RUCgGaqGMHt8hW9hGYqbTb, is the same page. There it asks Claude directly on the plan of whoever is signed in, so it needs no Mac.

## What is in it

- **People:** Claude (anything), Greg (sales), Dale (fitness), Walter (big decisions), Todd (ideas), Linda (content), Susan (money), Carl (building), Priya (strategy), and a security guard. Each remembers their own chats with you, and only those.
- **The TV:** ask anyone for a projection or a comparison and a line or bar chart goes up. The numbers come from the chat. The office cannot see real accounts.
- **Levels (v0):** ideation, content, business, finance, building, fitness. Claude decides what a chat was worth, 5 to 30 XP. Kept in `~/.night-shift-levels.json` on the Mac, and in the page's own private storage on the link. The two do not sync.
- **Keys:** walk WASD or arrows, look with the mouse, use or talk E or click, Claude T, levels L, pose Q, jump space, run shift, cursor back Esc.

## Code

- `src/` is the page in three pieces. Edit there, then `npm run build` to make `index.html`.
- `server.js` serves the page and passes chats to the CLI. It only answers this page on this Mac, and Claude runs with every tool off in an empty folder. `OFFICE_MODEL` and `OFFICE_EFFORT` change the model (default: opus, low).
- `candy-version/` is the first one, a stealing game in a cake office.
