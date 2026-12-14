# Freightworks games

Transport and logistics tycoon games. Every game is a single self-contained `index.html` with no build step: open it in a browser, or turn on GitHub Pages (Settings → Pages → branch `main`, folder `/ (root)`) and play at `https://tenstp10-maker.github.io/freightworks/`.

## Games

| Folder | Game | Mode |
| --- | --- | --- |
| [`/`](index.html) | Freightworks landing page | Links to every game |
| [`jetstream/`](jetstream/) | Jetstream Airline Tycoon · Live clock | Air, real-time |
| [`jetstream-weekly/`](jetstream-weekly/) | Jetstream · Weekly | Air, week by week |
| [`freight-tycoon/`](freight-tycoon/) | Mile Marker Freight Tycoon | Trucking |
| [`rail-tycoon/`](rail-tycoon/) | Railhead Freight Tycoon | Rail |
| [`shipping-tycoon/`](shipping-tycoon/) | Deep Draft Freight Tycoon | Ocean shipping |
| [`live/freight-tycoon/`](live/freight-tycoon/) | Mile Marker Freight · Live clock | Trucking, real-time |
| [`live/rail-tycoon/`](live/rail-tycoon/) | Railhead Freight · Live clock | Rail, real-time |
| [`live/shipping-tycoon/`](live/shipping-tycoon/) | Deep Draft Freight · Live clock | Ocean shipping, real-time |
| [`textile-tycoon/`](textile-tycoon/) | Warp & Weft Tycoon | Textile mill |
| [`textile-tycoon/apparel/`](textile-tycoon/apparel/) | Warp & Weft Apparel | Apparel sourcing |

The live-clock editions run on a game clock from January 1 with pause, 1×, 10× and 60× speeds (Jetstream's method) instead of one turn per week. Every midnight the day settles at a seventh of the weekly rate; contracts, the market and events turn over every 7 days. Saves are kept separately from the weekly editions.

Every game page links to its other edition (weekly or live clock) and back to the landing page. The live Jetstream copied here is the latest from its own repo, [`jetstream-`](https://github.com/tenstp10-maker/jetstream-).

## Documents

| Folder | Contents |
| --- | --- |
| [`freight-family-pitch/`](freight-family-pitch/) | Freightworks family pitch (PDF plus HTML source) |
| [`modal-shift-concept/`](modal-shift-concept/) | Modal Shift game design concept (PDF plus HTML source) |
| [`freightworks-home/`](freightworks-home/) | Copy of the landing page source |
| [`assets/`](assets/) | Landing page hero art (`hero.jpg`) |

Games save progress in the browser's local storage.
