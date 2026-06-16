-- ================================================================
-- Great Human Inventions — Seed Data
-- Run AFTER schema.sql in: Supabase Dashboard → SQL Editor
-- ================================================================

INSERT INTO products (slug, name, price, collection, image, alt, summary, description, benefits, details, rating, reviews, inventory, status, supplier, margin)
VALUES
  (
    'magnetic-cable-dock',
    'Magnetic Cable Dock',
    42,
    'Desk',
    '/products/magnetic-cable-dock.png',
    'Monochrome studio product photo of a magnetic charging cable dock.',
    'One precise home for the cables you reach for every day.',
    'A weighted magnetic dock that keeps charging tips visible, aligned, and ready without visual noise.',
    ARRAY['Reduces desk clutter', 'Weighted one-hand use', 'Works across common tips'],
    ARRAY['Matte polymer body', 'Machined metal accents', 'Ships in recyclable packaging'],
    4.9, 128, 86, 'active', 'Verified Supplier A', 58
  ),
  (
    'axis-task-light',
    'Axis Task Light',
    118,
    'Home Office',
    '/products/axis-task-light.png',
    'Monochrome studio product photo of a slim adjustable desk task light.',
    'A slim task light designed to disappear until focus is needed.',
    'A low-profile adjustable lamp with clear directional light, quiet movement, and a compact footprint.',
    ARRAY['Focused warm-white lighting', 'Folds flat after use', 'Stable metal base'],
    ARRAY['Three brightness levels', 'USB-C powered', 'Two-year quality promise'],
    4.8, 94, 34, 'active', 'Verified Supplier B', 46
  ),
  (
    'facet-insulated-bottle',
    'Facet Insulated Bottle',
    54,
    'Daily Carry',
    '/products/facet-bottle.png',
    'Monochrome studio product photo of a black faceted insulated bottle.',
    'A tactile bottle with a sculptural grip and day-long temperature control.',
    'A durable insulated bottle shaped for easier holding, cleaner bags, and quieter routines.',
    ARRAY['Keeps drinks cold for 24 hours', 'Textured grip surface', 'Leak-resistant cap'],
    ARRAY['Double-wall stainless steel', 'BPA-free interior', 'Dishwasher-safe cap'],
    4.7, 171, 112, 'active', 'Verified Supplier C', 51
  ),
  (
    'fold-flat-device-stand',
    'Fold-Flat Device Stand',
    38,
    'Travel',
    '/lifestyle/hero-products.png',
    'Monochrome editorial image with a foldable stand and useful lifestyle products.',
    'A pocketable stand that turns any surface into a better workstation.',
    'A rigid folding stand for phones and tablets, chosen for balance, viewing angle, and packability.',
    ARRAY['Seven viewing angles', 'Folds to 8mm', 'Holds phones and small tablets'],
    ARRAY['Brushed alloy construction', 'Silicone contact pads', 'Travel sleeve included'],
    4.9, 76, 18, 'draft', 'Sourcing Review', 49
  ),
  (
    'ceramic-pour-over-set',
    'Ceramic Pour-Over Set',
    76,
    'Home Office',
    '/products/magnetic-cable-dock.png',
    'Monochrome studio product photo of a ceramic pour-over coffee set.',
    'A minimal pour-over set that makes the morning ritual worth slowing down for.',
    'A matte ceramic dripper and server designed around the daily coffee ritual — quiet, tactile, and durable.',
    ARRAY['Even extraction geometry', 'Matte ceramic finish', 'Fits standard mugs'],
    ARRAY['Food-safe ceramic glaze', 'Heat-resistant handle', 'Dishwasher safe'],
    4.8, 43, 7, 'active', 'Verified Supplier D', 62
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  collection = EXCLUDED.collection,
  inventory = EXCLUDED.inventory,
  status = EXCLUDED.status;
