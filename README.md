# Freightworks games

Transport and logistics tycoon games. Every game is a single self-contained `index.html` with no build step: open it in a browser, or turn on GitHub Pages (Settings → Pages → branch `main`, folder `/ (root)`) and play at `https://tenstp10-maker.github.io/freightworks/`.

## Games

| Folder | Game | Mode |
| --- | --- | --- |
| [`/`](index.html) | Freightworks landing page | Links to every game |
| [`jetstream/`](jetstream/) | Jetstream Airline Tycoon | Air |
| [`freight-tycoon/`](freight-tycoon/) | Mile Marker Freight Tycoon | Trucking |
| [`rail-tycoon/`](rail-tycoon/) | Railhead Freight Tycoon | Rail |
| [`shipping-tycoon/`](shipping-tycoon/) | Deep Draft Freight Tycoon | Ocean shipping |
| [`textile-tycoon/`](textile-tycoon/) | Warp & Weft Tycoon | Textile mill |
| [`textile-tycoon/apparel/`](textile-tycoon/apparel/) | Warp & Weft Apparel | Apparel sourcing |

## Weekly turns or live clock

Jetstream, Mile Marker, Railhead and Deep Draft are each one game with a switch in the header: **Weekly turns** or **Live clock**. It is the same company and the same save in both modes, so you can switch whenever you like.

- **Live clock:** the game clock runs from January 1 with pause, 1×, 10× and 60× speeds. Every midnight the day settles at a seventh of the weekly rate; contracts, the market and events turn over every 7 days.
- **Weekly turns:** the clock stops and **Next week** plays the next 7 days at once, ending at 06:00 on the first day of the following week. If you switch part-way through a week, Next week finishes that week. The trucking, rail and shipping games also have **+4 weeks**.

The game remembers the last mode you picked. Trucking, rail and shipping start in weekly turns and Jetstream starts on the live clock, as each was first built. A save from the old weekly-only trucking, rail or shipping edition loads into the merged game if there is no newer save. The old `live/…` and `jetstream-weekly/` addresses now forward to the merged games; the earlier separate Jetstream weekly build is in the git history. The Jetstream copied here is from its own repo, [`jetstream-`](https://github.com/tenstp10-maker/jetstream-), with the mode switch added.

## Documents

| Folder | Contents |
| --- | --- |
| [`freight-family-pitch/`](freight-family-pitch/) | Freightworks family pitch (PDF plus HTML source) |
| [`modal-shift-concept/`](modal-shift-concept/) | Modal Shift game design concept (PDF plus HTML source) |
| [`assets/`](assets/) | Landing page hero art (`hero.jpg`) and self-hosted Barlow fonts (`fonts/`, SIL Open Font License) |

Games save progress in the browser's local storage.

## Paywall (browser version)

Every game page loads [`pay/fw-pay.js`](pay/fw-pay.js) first. It hides the game until the browser holds a valid unlock code, and shows a buy screen otherwise. Prices: $4 per game, $10 for all six.

- **Codes** look like `M-000123.<signature>`. The first letter is the product: `B` all six games, `J` Jetstream, `M` Mile Marker, `R` Railhead, `D` Deep Draft, `W` Warp & Weft, `A` Warp & Weft Apparel. School codes look like `B-S-SCHOOLNAME-20270630.<signature>` and stop working after that date.
- **Signing:** codes are signed with a private key that stays off this repository. The page only holds the public key, so it can check codes but not make them.
- **Making codes:** `node tools/make-codes.mjs store --key freightworks-private-key.pem --product B --count 1000 > codes-B.txt` makes a batch to upload to Payhip (product → Advanced options → license keys → *From a list*). `node tools/make-codes.mjs school --key … --name ACCLOGISTICS --expires 2027-06-30` makes one class code plus an unlock link.
- **Settings:** fill in the checkout links, the schools quote link and any cancelled codes at the top of `pay/fw-pay.js`.
- **Unlock page:** [`unlock/`](unlock/) takes codes by paste or by link (`unlock/#code=…`).

This is a browser-side check: it stops casual sharing, not a determined person reading the source.
