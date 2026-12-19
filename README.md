# Freightworks games

Transport and logistics tycoon games. Every game is a single self-contained `index.html` with no build step: open it in a browser, or turn on GitHub Pages (Settings → Pages → branch `main`, folder `/ (root)`) and play at `https://tenstp10-maker.github.io/freightworks/`.

## Games

| Folder | Game | Mode |
| --- | --- | --- |
| [`/`](index.html) | Freightworks landing page | Links to every game, plans for students and colleges |
| [`pricing/`](pricing/) | Plans and pricing | Free sample, Full unlock ($12, $6 students), Classroom, Campus |
| [`checkout/`](checkout/) | Checkout | Test mode, no money taken |
| [`activate/`](activate/) | Enter a code | Unlocks the games with a licence or class code |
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

## Control Tower interface

Mile Marker, Railhead and Deep Draft use the shared Control Tower shell in [`shell/`](shell/),: a top bar with four key numbers, one clock dock with seven day cells (Next week or pause/play in the same place), a left rail with Map, Fleet, Crew, Work and Money (a bottom tab bar on phones), the map with an inspector beside it, Money for margins, cash and the ledger, and the wire as an Inbox drawer. Keys: 1–9 sections, Space for the main clock action, I for the Inbox. The shell only rearranges the game's own screen, so rules and saves are unchanged.

## Documents

| Folder | Contents |
| --- | --- |
| [`freight-family-pitch/`](freight-family-pitch/) | Freightworks family pitch (PDF plus HTML source) |
| [`modal-shift-concept/`](modal-shift-concept/) | Modal Shift game design concept (PDF plus HTML source) |
| [`freightworks-home/`](freightworks-home/) | Copy of the landing page source |
| [`assets/`](assets/) | Landing page hero art (`hero.jpg`) |

Games save progress in the browser's local storage.

## Free sample and paid plans

Every game is free to the end of week 8. One payment unlocks full seasons in all of them: $12, or $6 with a student email, and free for UConn students and alumni (@uconn.edu). Instructors can buy a Classroom licence at $6 a student and share one class code. The paywall is in [`access/`](access/) and currently runs in **test mode** (mock checkout, licences checked in the browser). See [`access/README.md`](access/README.md) for how it works and what is needed to take real payments.
