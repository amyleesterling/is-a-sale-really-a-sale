const shopperReports = [
  {
    "store": "Old Navy",
    "url": "https://www.reddit.com/r/Oldnavy/comments/1y5lkyl/you_guys_are_lowkey_getting_scammed_on_black/",
    "summary": "On November 27, 2026, a shopper said some cart prices matched two weeks earlier and flannel shirts were about $5 cheaper. Another said their cart cost more that day."
  },
  {
    "store": "Aerie",
    "url": "https://www.reddit.com/r/Oldnavy/comments/1xzqxo3/old_navy_being_investigated/",
    "summary": "On November 19, 2026, a commenter said items in their Aerie cart had cost less the day before the Black Friday promotion. They did not identify products or amounts."
  },
  {
    "store": "Kohl's",
    "url": "https://www.reddit.com/r/womensfashion/comments/1tgbc7g/kohls_price_change/",
    "summary": "In May 2026, a shopper said a $24.99 reference-price sticker covered a $19.99 tag on an item sold for $19.99. The post does not establish what customers previously paid."
  },
  {
    "store": "Wayfair",
    "url": "https://www.reddit.com/r/wayfair/comments/1xebvv4/wayfairs_wayday_is_a_scam/",
    "summary": "In October 2026, a shopper reported that a Graco Teddi chest stayed at $299.99 when it gained a Way Day Deals label. The post did not specify its color."
  },
  {
    "store": "Gap",
    "url": "https://www.reddit.com/r/FrugalFemaleFashion/comments/1iaoxl3",
    "summary": "A January 2025 shopper reported a sweater dropped from $70 to $35 and a $30 top became $15 in the cart. This is a reported genuine reduction and serves as a comparison case."
  },
  {
    "store": "Macy's",
    "url": "https://www.reddit.com/r/MacysStores/comments/1s6moq1/macys_policy_results_in_lost_sale/",
    "summary": "In March 2026 a shopper said a Last Act dress scanned at roughly 80% off, then was offered at 65% off at checkout. Commenters described different practices at other stores. This was an in-store observation."
  },
  {
    "store": "Honey Birdette",
    "url": "https://www.reddit.com/r/LingerieAddiction/comments/1gzvqnk/",
    "summary": "In November 2024 commenters suspected prices had risen before a 40% promotion. The thread does not identify an exact SKU and price pair."
  },
  {
    "store": "Princess Polly",
    "url": "https://www.reddit.com/r/PrincessPolly/comments/102htb9/",
    "summary": "A Canadian shopper reported in January 2023 that the Lily set went from a listed C$75 to C$100 around Black Friday and remained higher into January. The US observations here concern different items and currency."
  },
  {
    "store": "Gymshark",
    "url": "https://www.reddit.com/r/Gymshark/comments/1wj1rwu/",
    "summary": "A shopper reported paying $11 for clearance leggings before the September 2026 sale and seeing the same pair listed for $15 during it. They did not supply a SKU."
  },
  {
    "store": "Fashion Nova",
    "url": "https://www.reddit.com/r/Anticonsumption/comments/1cmx7m9/",
    "summary": "Participants in a May 2024 discussion named Fashion Nova and Shein when questioning how often advertised discounts represent savings over usual prices. The thread supplies no SKU-level price history."
  },
  {
    "store": "Dolls Kill",
    "url": "https://www.reddit.com/r/dollskill/comments/1f94cbg/",
    "summary": "A shopper said items from a cancelled Labor Day sale order in 2024 remained listed at a higher price. Inventory status and the reason for cancellation are unknown."
  },
  {
    "store": "Halara",
    "url": "https://www.reddit.com/r/WomenofIreland/comments/1m3rnfr/",
    "summary": "In 2025 a shopper described routinely receiving new discount codes after ordering and questioned whether full price reflected what customers normally paid. This was an Irish-market discussion."
  },
  {
    "store": "The Oodie",
    "url": "https://www.reddit.com/r/AusFemaleFashion/comments/1dk0pun/",
    "summary": "Australian shoppers in June 2024 described frequent offers and advised against paying full price. The discussion gives no before-and-after price for a specific US item."
  },
  {
    "store": "WinkBeds",
    "url": "https://www.reddit.com/r/Mattress/comments/wq76v4/",
    "summary": "In August 2022 a shopper said the advertised $300 discount had run for some time. A commenter described it as year-round. No daily price series was supplied."
  },
  {
    "store": "Rugs USA",
    "url": "https://www.reddit.com/r/Frugal/comments/czdxqc/",
    "summary": "In 2019 a shopper advised using the Rugs USA promo code and described its sale as continually available. No SKU price comparison was supplied."
  },
  {
    "store": "Oliver Cabell",
    "url": "https://www.reddit.com/r/frugalmalefashion/comments/1i79gue/",
    "summary": "A commenter in January 2025 alleged that a pre-sale list-price increase left the sale price equal to the prior list price. They named the brand but gave no dated SKU evidence."
  },
  {
    "store": "Indochino",
    "url": "https://www.reddit.com/r/frugalmalefashion/comments/1i79gue/",
    "summary": "A commenter in January 2025 alleged that a pre-sale list-price increase left the sale price equal to the prior list price. They named the brand but gave no dated SKU evidence."
  },
  {
    "store": "Albany Park",
    "url": "https://www.reddit.com/r/SofaSnobs/comments/1xmwr6k/albany_park_6k_for_an_8piece_kova_box_modular/",
    "summary": "During the November 2026 fall sale, a shopper considering an eight-piece Kova Box modular sofa for about $6,000 said the price history they checked had been flat since October 28. They wondered whether waiting for Black Friday would save more."
  },
  {
    "store": "Juvia's Place",
    "url": "https://www.reddit.com/r/MakeupAddiction/comments/kalhqk/juvias_place/",
    "summary": "A shopper reported ordering two Wahala 2 palettes when a 2020 Black Friday flash sale opened and being charged full price. The post gives no dollar amounts or final resolution."
  },
  {
    "store": "Xero Shoes",
    "url": "https://www.reddit.com/r/BarefootRunning/comments/1fsxx7v/xero_sale_going_on_right_now/",
    "summary": "During a 2024 sale, one commenter questioned what a 70% markdown implied about regular pricing. Another said they had paid about $100 for the HFS II with a 20% discount a week earlier and thought they could now reorder for $49. They did not identify the size or color."
  },
  {
    "store": "Michaels",
    "url": "https://www.reddit.com/r/MichaelsEmployees/comments/1w4oc2z/70_custom_framing/",
    "summary": "In September 2026, commenters questioned when a 70% custom-framing promotion applied. Others described overlapping offers and store-specific terms. The watchlist follows separately priced retail products."
  }
];
