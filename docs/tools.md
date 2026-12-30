# ViewGum connector: every tool, what it does and what it changes

ViewGum makes short videos for small businesses. Its Autopilot plans a week of videos for a business, makes them and posts them on the days the
person picked, and AI avatars can speak for the business in a video. This page is for people who review or build with ViewGum's MCP server.
Setup steps for each assistant: https://viewgum.com/agents

| | |
|---|---|
| Server | `https://viewgum.com/mcp` |
| Transport | Streamable HTTP |
| Sign-in | OAuth 2.1 with PKCE (S256). Clients register themselves (dynamic registration) or by a client ID metadata document |
| Permissions | `shorts:read` (read only), `shorts:edit` (free changes), `shorts:spend` (use credits; its box starts unticked) |
| Account | A ViewGum account, 18 or older. Creating one is free |
| Privacy | https://viewgum.com/privacy |
| Terms | https://viewgum.com/terms |
| Support | support@viewgum.com |
| Security reports | security@viewgum.com |

A connection with `shorts:read` alone can look at everything below marked Read and can change or spend nothing.

## The three classes

- **Read**: gives information or a price. Nothing in the account's videos, posts or credits changes.
- **Write**: a free change to the person's own saved work.
- **Sensitive write**: uses credits, or changes what is made or posted. Ask the person every time.

The server's own marks are stricter: a Write tool that changes saved work, like `save_kit` or `undo_edit`, is marked destructive too, so a client may ask first.

The connector takes no payment. Credits are bought on viewgum.com.

## Tools

Which ones a connection sees depends on the account: Autopilot's tools and `prepare_post` belong to the Pro and Studio plans.

### Make a video

| Tool | Class | Takes | Gives back |
|---|---|---|---|
| `get_credits` | Read | nothing | plan, renewal day, credits left |
| `list_formats` | Read | nothing | kinds, styles, formats and writers with the ids `quote_short` takes |
| `list_choices` | Read | `kind` (voices, ideas or avatars), optional filters | voices with a sample, topic ideas, or AI avatars with pictures and prices |
| `quote_short` | Read | `topic` or `narration`; optional format or style, length, voice, avatar and others | the price in credits and a `quote_id`, kept for two hours. Nothing is charged |
| `make_short` | Sensitive write | `quote_id` | starts the video and takes the quoted credits once, never more |
| `get_short` | Read | `short_id`, optional `wait_seconds` | status, step, script, links; after an export an MP4 link that works for one hour, and post texts |
| `list_shorts` | Read | optional `limit` | the account's recent videos with their status |

A video with an AI avatar usually needs one press on a ViewGum page before it starts. The answer then gives that page with everything filled in.

### Change it

| Tool | Class | Takes | Gives back |
|---|---|---|---|
| `quote_edit` | Write | `short_id`, `request` in plain words | what would change, the price and a `quote_id`. The request is added to the video's chat; the video stays as it is |
| `edit_short` | Sensitive write | `quote_id` | applies that plan and takes exactly the quoted credits, once |
| `get_short_view` | Read | `short_id`, optional tracks and seconds | the timeline: rows with ids and times, captions, revision |
| `list_capabilities` | Read | `short_id`, optional `ops` | the free edits and the fields each one takes |
| `propose_edits` | Read | `short_id`, `ops`, optional `revision` | a preview of free edits and a `session_id` that lasts 15 minutes. Nothing is saved |
| `apply_edit_session` | Write | `session_id` | saves the previewed edits as one step |
| `discard_edit_session` | Write | `session_id` | drops the preview |
| `undo_edit` | Write | `short_id`, `step`, `revision` | one step back or forward, or an earlier version |
| `set_caption_words` | Write | `short_id`, `caption_words` (1 to 6, or null for the default) | captions with that many words at once |

### Export it

| Tool | Class | Takes | Gives back |
|---|---|---|---|
| `quote_export` | Read | `short_id` | the price of the MP4 and a `quote_id` |
| `export_short` | Sensitive write | `quote_id` | starts the export and takes exactly the quoted credits, once |
| `check_export` | Write | `short_id`, optional `at_seconds` | still pictures from the finished file and its loudness. It keeps those pictures; the video stays as it is |

### The business and its look

| Tool | Class | Takes | Gives back |
|---|---|---|---|
| `get_business` | Read | optional `study_id` | the saved business details, facts read from its website, competitor studies |
| `confirm_business` | Write | `findings_id`, `keep`, `drop` | keeps or drops facts, as the person decided |
| `quote_research` | Read | `about` (ideas, website or competitor) and its details | the price and a `quote_id` |
| `run_research` | Sensitive write | `quote_id` | reads the public page or channel the person named, takes the quoted credits, once |
| `list_kits` | Read | nothing | the person's brand kits and presets |
| `save_kit` | Write | optional `kit_id` and colors, fonts, name | a new or changed brand kit |

### Posts and Autopilot

| Tool | Class | Takes | Gives back |
|---|---|---|---|
| `list_posts` | Read | optional `from`, `days` | connected apps and the posts of those days: scheduled, sent or failed and why |
| `prepare_post` | Write | `short_id`, `apps`, optional words and time | a ViewGum page with the post filled in. One press there posts or schedules it. This tool posts nothing |
| `move_post` | Sensitive write | `post_id` with `at` or new words, then `quote_id` for the words | the new time of a scheduled post; new words come back to read first and are saved after the person's yes. Same apps |
| `stop` | Sensitive write | a video, a scheduled post or `all_posts` | what was stopped, what was charged and what came back |
| `get_autopilot` | Read | nothing | whether Autopilot is on, its days, formats, time, limit and next videos, and what is missing |
| `set_autopilot` | Sensitive write | days with formats, time, length, monthly limit, the model that writes, the AI label | the credits a month first. Turning Autopilot on, or a higher limit, is one press on a ViewGum page |
| `list_week` | Read | optional `week` | the week's videos: day, time, apps, state, credits and what waits for the person |
| `approve_item` | Sensitive write | `item_id`, then `quote_id` | the first call only says the day and the credits; the second makes that video. A video approved in a chat is posted only after the person watched it and said yes in ViewGum. One that was already approved in ViewGum, by the person or by the Autopilot they turned on, is posted at its planned time once it is made |
| `change_day` | Sensitive write | `change` (skip, take_back, topic or pause) and its day | the changed day. Where Autopilot would then make and post that video, it first says the credits and what happens after, and waits for the person's yes |

Connecting a social account, the yes that lets Autopilot post to an app, and starting again after a pause are always pressed in ViewGum, never in a chat.

## States

A quote is priced, then used once. A video is being made, ready or failed; an export is queued, rendering, done or failed. Read `get_short` before trying
again: the same `quote_id` never charges twice. If a video or an export fails before anything usable is made, its credits come back on their own.

## Errors

A refused call answers with `isError: true`, one plain sentence, and a `reason`. The ones a client meets most:

| Reason | Meaning | What to do |
|---|---|---|
| `bad_request` | an argument was not valid; the sentence names it | correct it |
| `insufficient_scope` | the connection may not change or spend | connect again and tick the box |
| `insufficient_credits` | not enough credits; nothing was charged | tell the person |
| `daily_cap` | the connection's daily credit limit is reached; nothing was charged | the person can change it in ViewGum under Settings, Connected apps |
| `needs_plan` | the account's plan does not include this | tell the person |
| `quote_not_found`, `quote_changed` | the quote ran out or the video changed since | ask for a new price |
| `not_found` | no such video, post or item on this account | list again |
| `rate_limited` | too many requests | wait a minute |

## Limits

- 120 messages a minute for each connection, 60 tool calls a minute for each person. Above that: HTTP 429 with `Retry-After: 60`, or `rate_limited`.
- `get_short` waits up to 50 seconds for a step to move on.
- A new connection starts with a limit of 2,000 credits a day.
- Videos run 15 to 90 seconds; a few formats reach further.
- Files dropped into a chat do not reach ViewGum.
- AI avatars speak in single videos, not on Autopilot's days yet. They speak English. They come with the Creator, Pro and Studio plans, for most trades, and are not open in Illinois, Texas and some countries.
