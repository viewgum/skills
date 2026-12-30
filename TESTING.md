# Testing the ViewGum plugin

For marketplace reviewers and anyone who wants to check the plugin before using it. The plugin is free to install. Its
connector signs in with OAuth on ViewGum's own sign-in page, so this repository holds no API key, password or test login.

## What you need

- Cursor (Grok Build) or Claude Code.
- A Google account, to sign in to ViewGum. A new ViewGum account is free and gets welcome credits once.
- Credits to make and export a short: see [Credits for the review](#credits-for-the-review).
- Node 18 or newer, only for `npm test` and the industry skills' optional claim checker.

## 1. Install the plugin from a local copy

### Cursor

```sh
git clone https://github.com/viewgum/skills ~/.cursor/plugins/local/viewgum
```

Restart Cursor, or run **Developer: Reload Window**. Open **Customize** and check that the plugin shows:

- the MCP server `viewgum` (`https://viewgum.com/mcp`), listed as `plugin-viewgum-viewgum`
- the skills: `viewgum-shorts`, `viewgum-autopilot`, twelve industry video plans (`food-drink-video-plan`, `home-trades-video-plan` and the
  others) and seven that need no account (`deslop-script`, `hook-check`, `short-form-script`, `post-copy`, `upload-preflight`,
  `ai-label-check`, `short-form-specs`)

If a marketplace copy of the plugin is installed too, both load. Remove one while you test.

### Claude Code

```sh
git clone https://github.com/viewgum/skills viewgum-skills
claude --plugin-dir ./viewgum-skills
```

The skills show as `/viewgum:<skill>`, for example `/viewgum:viewgum-shorts`. To install from GitHub instead, run
`claude plugin marketplace add viewgum/skills`, then `claude plugin install viewgum@viewgum`.

### Offline checks

`npm test` in the cloned folder needs no network and installs nothing. It checks every skill's frontmatter, that the manifests
agree, and that the industry skills match
[viewgum/business-video-skills](https://github.com/viewgum/business-video-skills) at the commit in
`scripts/business-skills.lock.json`.

## 2. Connect and sign in

1. In Cursor, open **Settings**, **MCP** and choose **Connect** next to the ViewGum server. In Claude Code, run `/mcp`, pick
   `viewgum` and authenticate.
2. ViewGum's sign-in page opens in the browser. Choose **Continue with Google**. A new account is made on the spot; accept the
   Terms and Privacy Policy when asked.
3. On the page that asks what the connection may do, tick **Make, change and export shorts with your credits**, then press
   **Allow**. The box starts unticked. Without it the connection can read, but cannot make or export a short.

## 3. Free calls first

Nothing in this step spends credits. Ask the agent, one at a time:

| Ask | Tool it calls |
|---|---|
| "What ViewGum formats can I use?" | `list_formats` |
| "How many ViewGum credits do I have?" | `get_credits` |
| "What would a 20-second TikTok for a bakery about Saturday sourdough cost?" | `quote_short`: a price in credits and a `quote_id`, nothing charged |

Autopilot and AI avatars, also free to ask about. Autopilot's tools show on an account with the Pro or Studio plan:

| Ask | Tool it calls |
|---|---|
| "What videos does Autopilot have planned for my business this week?" | `list_week` |
| "Set up a video for my bakery every Tuesday and Friday at 10 AM." | `set_autopilot`: the days, the credits a month and a link. One press on that page turns it on; nothing is saved before |
| "Which AI avatars could speak for my bakery?" | `list_choices` |
| "Price a video where the first one talks about our holiday hours." | `quote_short`: the price and a link where one press starts it |

## 4. Make, change and export a short

1. Ask: "Make a 20-second TikTok for a bakery about Saturday sourdough." The agent gives the price and asks first; say yes.
   It calls `make_short`, then `get_short` about every 25 seconds and tells you the step it is on until the short is ready.
   Then it shows the title and the script.
2. Optional and free, if the short takes it: "Show two words per caption." (`set_caption_words`)
3. Ask: "Export it and give me the TikTok caption." The agent calls `quote_export` and asks, then `export_short`, then
   `get_short` until the export is done. It gives you a download link to the MP4 and the post copy for each app.
   `check_export` shows stills and the loudness of the export, free.

The same `quote_id` never charges twice, and nothing is charged without a quote.

## Credits for the review

A new account's welcome credits cover the free calls and the quote, but not making and exporting a short this long; the
prices are on this page:

https://viewgum.com/pricing

Email support@viewgum.com from the Google address you signed in with and say you are reviewing the plugin. ViewGum adds
credits for the review to that account. No card or plan is needed.

## 5. An industry skill, no account needed

Ask: "Plan a month of short videos for a small bakery in a college town that sells sourdough, bagels and coffee, and wants
more weekend preorders." The agent loads `food-drink-video-plan` and returns 15 video ideas, a 30-day calendar and a check of
every line against the sourced ad and claim rules beside the skill. With Node 18 or newer it runs the skill's `check.mjs`,
which reads only those rule files and sends nothing anywhere.

## If something goes wrong

| What you see | What to do |
|---|---|
| `make_short` or `export_short` is missing, or refused for spending credits | The box in step 2 was left unticked. Disconnect ViewGum, connect again and tick it before **Allow**. |
| Out of credits | Nothing was charged. See [Credits for the review](#credits-for-the-review). |
| The daily cap was reached | Nothing was charged. Each new connection starts with a daily credit cap, which the account can raise in ViewGum under **Settings**, **Connected apps**. |
| Sign-in fails, or ViewGum is not connected | Connect again from the agent's MCP settings. |

## Privacy, terms and support

- Privacy policy: https://viewgum.com/privacy
- Terms: https://viewgum.com/terms
- Steps for each assistant: https://viewgum.com/agents
- Support: support@viewgum.com
