# is-a-sale-really-a-sale
Is Black Friday scamming everyone

A US retail price tracker for Black Friday weekend, Cyber Monday and the following weekend in 2026. Search the watchlist, filter by retailer or select an item to see its dated observations.

Serve the site locally with `python3 -m http.server 8000 --directory dist` and open http://localhost:8000. No build step is required.

The catalog and price history are in `dist/data.js`. Each observation records a selling price in USD and the advertised reference price when available. A reference price alone does not establish how much the item typically sells for. The earliest observations are from November 29.

See [UPDATE.md](UPDATE.md) for collection and verification. The linked private Site runs scheduled checks. Cloning this repository gives you the source and recorded observations.
