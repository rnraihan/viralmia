const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const POSTS_DIR = path.join(__dirname, 'posts');
const DIST_DIR = path.join(__dirname, 'dist');
const SITE_URL = 'https://viralmia.me';
const SITE_NAME = 'Viral Mia Kitchen';
const SITE_TAGLINE = 'Quick 15-Minute Meals & Smart US Kitchen Hacks';
const SITE_DESC = 'Quick weeknight dinners, viral air fryer favorites, cozy comfort food, and money-saving kitchen hacks made with everyday US grocery staples.';
const DEFAULT_OG_IMAGE = 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80';

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function shortHash(str) {
  return crypto.createHash('sha256').update(String(str)).digest('hex').slice(0, 8);
}

function getImageDimensions(url) {
  if (String(url || '').includes('themealdb.com')) {
    return { width: 700, height: 700 };
  }
  return { width: 1200, height: 800 };
}

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function parseMinutes(timeStr) {
  if (!timeStr) return 0;
  const s = String(timeStr).toLowerCase();
  let total = 0;
  const hrMatch = s.match(/(\d+(?:\.\d+)?)\s*(?:hr|hour)/);
  const minMatch = s.match(/(\d+(?:\.\d+)?)\s*(?:min|m\b)/);
  if (hrMatch) total += Math.round(parseFloat(hrMatch[1]) * 60);
  if (minMatch) total += Math.round(parseFloat(minMatch[1]));
  if (!hrMatch && !minMatch) {
    const num = s.match(/(\d+)/);
    if (num) total = parseInt(num[1], 10);
  }
  return total;
}

function formatTotalTime(minutes) {
  const m = Math.max(1, Math.round(minutes || 15));
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  if (hrs > 0 && rem > 0) return `${hrs} hr ${rem} min`;
  if (hrs > 0) return `${hrs} hr${hrs > 1 ? 's' : ''}`;
  return `${rem} mins`;
}

function toIsoDuration(minutes) {
  const m = Math.max(0, Math.round(minutes || 0));
  const hrs = Math.floor(m / 60);
  const rem = m % 60;
  if (hrs > 0 && rem > 0) return `PT${hrs}H${rem}M`;
  if (hrs > 0) return `PT${hrs}H`;
  return `PT${rem}M`;
}

function formatUsDate(dateStr) {
  if (!dateStr) return 'Recently Updated';
  const d = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}


// Editorial corrections applied at build time so legacy bot posts and future
// bot posts render honestly without mass-editing every JSON file:
// hero-photo overrides (visually verified), time-claim normalization,
// calorie/nutrition single-source-of-truth, and removal of unbacked
// "tested" / "reader-rated" claims.
const HERO_OVERRIDES = {
  "15-minute-french-onion-ground-beef-rice-skillet": {
    "image": "https://images.pexels.com/photos/17308546/pexels-photo-17308546/free-photo-of-a-bowl-of-rice-with-meat-and-green-onions.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of seasoned beef and rice garnished with green onions",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "stop-air-fryer-parchment-paper-flying-up": {
    "image": "https://images.pexels.com/photos/19417959/pexels-photo-19417959.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Air fryer basket filled with golden potato wedges",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "20-minute-cheeseburger-soup-ground-beef": {
    "image": "https://images.pexels.com/photos/8551534/pexels-photo-8551534.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of creamy orange cheese soup topped with shredded cheese beside a grilled sandwich",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "sheet-pan-trader-joes-gnocchi-chicken-sausage-broccolini": {
    "image": "https://images.pexels.com/photos/6659625/pexels-photo-6659625.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Close-up of golden crispy pan-fried gnocchi with herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "20-minute-one-pan-philly-cheesesteak-skillet-provolone": {
    "image": "https://images.pexels.com/photos/37624172/pexels-photo-37624172/free-photo-of-delicious-melted-cheese-steak-sub-close-up.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Philly cheesesteak sandwich with melted cheese, peppers and onions",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "keep-guacamole-green-overnight-water-trick": {
    "image": "https://images.pexels.com/photos/5737254/pexels-photo-5737254.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of bright green guacamole with a tortilla chip, avocado and lime",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "ground-turkey-egg-roll-in-a-bowl-coleslaw-mix": {
    "image": "https://images.pexels.com/photos/36608305/pexels-photo-36608305.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of shredded cabbage stir-fry",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "one-pot-garlic-parmesan-chicken-and-orzo-skillet": {
    "image": "https://images.pexels.com/photos/25749300/pexels-photo-25749300/free-photo-of-osoba-ruka-lzice-jidlo.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of chicken and orzo pasta with herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "15-minute-creamy-lasagna-soup-shortcut": {
    "image": "https://images.pexels.com/photos/31109625/pexels-photo-31109625.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of tomato soup with pasta and herbs beside fresh tomatoes",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "high-protein-cottage-cheese-alfredo-pasta-blender-sauce": {
    "image": "https://images.pexels.com/photos/11220208/pexels-photo-11220208.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of creamy fettuccine Alfredo pasta",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "thaw-ground-beef-fast-without-microwave": {
    "image": "https://images.pexels.com/photos/7284305/pexels-photo-7284305.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Close-up of raw ground beef",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "15-minute-boursin-cheese-pasta-spinach": {
    "image": "https://images.pexels.com/photos/4730689/pexels-photo-4730689.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Fork lifting creamy pasta with spinach",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-fix-curdled-cream-sauce": {
    "image": "https://images.pexels.com/photos/7696508/pexels-photo-7696508.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Hand stirring a pan of white cream sauce on a stovetop",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-fix-watery-mac-and-cheese-fast": {
    "image": "https://images.pexels.com/photos/5107163/pexels-photo-5107163.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Two bowls of creamy mac and cheese",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "trader-joes-orange-chicken-crispy-skillet-hack": {
    "image": "https://images.pexels.com/photos/35081826/pexels-photo-35081826.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Glazed orange chicken pieces over rice with green onions and chopsticks",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "trader-joes-soup-dumplings-broth-bowl-hack": {
    "image": "https://images.pexels.com/photos/6189293/pexels-photo-6189293.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of dumplings in broth with chopsticks",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "costco-rotisserie-chicken-white-enchilada-skillet": {
    "image": "https://images.pexels.com/photos/35081817/pexels-photo-35081817.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Baking dish of cheesy chicken enchiladas with melted cheese and herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "frozen-chicken-breast-in-air-fryer-juicy": {
    "image": "https://images.pexels.com/photos/7538056/pexels-photo-7538056.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Sliced cooked chicken breast on a plate with vegetables",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "15-minute-leftover-costco-rotisserie-chicken-buffalo-wraps": {
    "image": "https://images.pexels.com/photos/5779423/pexels-photo-5779423.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Hands holding a halved chicken wrap showing the filling",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "air-fryer-crispy-rice-spicy-tuna-shortcut": {
    "image": "https://images.pexels.com/photos/13065176/pexels-photo-13065176.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Topped crispy sushi rice bites on a rectangular plate",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "15-minute-hot-honey-air-fryer-salmon-bites-rice-bowls": {
    "image": "https://images.pexels.com/photos/36481289/pexels-photo-36481289.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Rice bowl topped with salmon slices, greens and seaweed with soy sauce",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "air-fryer-baked-cinnamon-apples-oat-crumble-15-mins": {
    "image": "https://images.pexels.com/photos/8465261/pexels-photo-8465261.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Baked apple crumble in a dish beside green apples and cinnamon",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "air-fryer-crispy-smashed-baby-potatoes-garlic-herb-butter": {
    "image": "https://images.pexels.com/photos/17461583/pexels-photo-17461583.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Plate of crispy roasted baby potatoes with herbs and a dollop of sauce",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "air-fryer-frozen-salmon-no-thaw": {
    "image": "https://images.pexels.com/photos/8964280/pexels-photo-8964280.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Grilled salmon fillet with lemon and herbs on a white plate",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "aldi-red-bag-chicken-air-fryer-time": {
    "image": "https://images.pexels.com/photos/16353204/pexels-photo-16353204/free-photo-of-makanan-hidangan-ayam-daging.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Crispy breaded chicken sandwich with lettuce, tomato and cheese",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "trader-joes-cauliflower-gnocchi-air-fryer-crispy": {
    "image": "https://images.pexels.com/photos/6659690/pexels-photo-6659690.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Close-up of golden crispy gnocchi with herbs and a wooden spoon",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "cozy-creamy-garlic-parmesan-tortellini-soup": {
    "image": "https://images.pexels.com/photos/17750146/pexels-photo-17750146.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of creamy tomato tortellini soup with herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "15-minute-korean-ground-beef-rice-bowls": {
    "image": "https://images.pexels.com/photos/5774000/pexels-photo-5774000.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of rice topped with Korean-style beef, greens and shredded carrots",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-soften-hard-brown-sugar": {
    "image": "https://images.pexels.com/photos/19123122/pexels-photo-19123122.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Wooden bowl of brown sugar with a small spoon of sugar beside it",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "10-minute-mediterranean-tuna-salad-avocado-no-mayo": {
    "image": "https://images.pexels.com/photos/28896659/pexels-photo-28896659.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Mediterranean tuna salad bowl with flaked tuna, cherry tomatoes, olives and egg",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "crispy-air-fryer-salmon-bites-spicy-mayo": {
    "image": "https://images.pexels.com/photos/15913503/pexels-photo-15913503.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of diced salmon in a creamy sauce with avocado, tomato and sesame seeds",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-clean-wooden-cutting-boards": {
    "image": "https://images.pexels.com/photos/6123318/pexels-photo-6123318.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Wooden cutting boards hanging on a tiled kitchen wall beside scrub brushes",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-bake-juicy-chicken-breast": {
    "image": "https://images.pexels.com/photos/5713768/pexels-photo-5713768.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Sliced juicy baked chicken breast plated with greens and mushrooms",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "cozy-spiced-cinnamon-roll-apple-cobbler": {
    "image": "https://images.pexels.com/photos/31874453/pexels-photo-31874453.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Baking dish of glazed cinnamon rolls",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "air-fryer-crispy-brussels-sprouts-balsamic-glaze": {
    "image": "https://images.pexels.com/photos/3510155/pexels-photo-3510155.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Halved Brussels sprouts roasted until golden in a cast iron skillet",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-store-fresh-herbs-cilantro-parsley-month": {
    "image": "https://images.pexels.com/photos/10434722/pexels-photo-10434722.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Fresh bunch of cilantro with long stems on a light surface",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "15-minute-sweet-chili-glazed-meatballs": {
    "image": "https://images.pexels.com/photos/29872932/pexels-photo-29872932.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Glazed meatballs in sauce on a dark plate with crispy chips",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "creamy-white-chicken-chili-25-minutes": {
    "image": "https://images.pexels.com/photos/10338450/pexels-photo-10338450.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of chicken soup with chicken, carrots and potatoes in a golden broth",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "3-ingredient-cloud-bread": {
    "image": "https://images.pexels.com/photos/4495798/pexels-photo-4495798.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Round golden cloud bread loaf with a scored grid top beside a striped cloth",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-test-egg-freshness": {
    "image": "https://images.pexels.com/photos/4837033/pexels-photo-4837033.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Brown egg floating at the surface of water in a clear square glass",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "crispy-baked-tortilla-pizza-under-10-minutes": {
    "image": "https://images.pexels.com/photos/11400975/pexels-photo-11400975.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Hands lifting a slice of thin-crust tortilla pizza topped with tomato and cheese",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "greek-chickpea-salad-feta-dressing": {
    "image": "https://images.pexels.com/photos/6066051/pexels-photo-6066051.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Chickpea salad bowl with greens, roasted vegetables and herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "air-fryer-garlic-butter-steak-bites": {
    "image": "https://images.pexels.com/photos/4669250/pexels-photo-4669250.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Seared steak bites on skewers in a small cast iron skillet",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-clean-cast-iron-skillet": {
    "image": "https://images.pexels.com/photos/30537297/pexels-photo-30537297.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Empty cast iron grill skillet over an outdoor fire",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "sunday-night-baked-macaroni-cheese": {
    "image": "https://images.pexels.com/photos/38103947/pexels-photo-38103947.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Baked mac and cheese with a golden browned cheesy top in a skillet",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "2-ingredient-protein-bagels-science": {
    "image": "https://images.pexels.com/photos/3957500/pexels-photo-3957500.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Four sesame bagels on slate boards with chives and an egg",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "foil-trick-for-crisp-celery-and-carrots": {
    "image": "https://images.pexels.com/photos/34227778/pexels-photo-34227778.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Close-up of crisp celery sticks beside carrot sticks",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "air-fryer-crispy-sweet-potato-cubes": {
    "image": "https://images.pexels.com/photos/3233282/pexels-photo-3233282.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Roasted sweet potato chunks seasoned with herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "easy-beef-and-broccoli-stir-fry": {
    "image": "https://images.pexels.com/photos/35648025/pexels-photo-35648025.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Beef and broccoli stir fry bowl with peppers and sesame seeds",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-keep-apples-from-browning-lunchbox-hack": {
    "image": "https://images.pexels.com/photos/12181302/pexels-photo-12181302.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Cut apple slices with whole red apples in a container",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "one-pot-creamy-chicken-and-wild-rice-soup": {
    "image": "https://images.pexels.com/photos/28896610/pexels-photo-28896610.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of creamy soup topped with chicken and mushroom pieces",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "one-pan-creamy-pesto-chicken-penne": {
    "image": "https://images.pexels.com/photos/34326275/pexels-photo-34326275.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Pesto penne pasta topped with a fresh basil leaf",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "air-fryer-french-toast-sticks": {
    "image": "https://images.pexels.com/photos/15820912/pexels-photo-15820912.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Golden French toast slices with syrup and cinnamon sticks on a plate",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-reheat-rice-in-microwave-ice-cube-hack": {
    "image": "https://images.pexels.com/photos/18491210/pexels-photo-18491210.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of fluffy cooked white rice",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "grandmas-fluffy-buttermilk-biscuits-25-minutes": {
    "image": "https://images.pexels.com/photos/4103373/pexels-photo-4103373.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Stack of three golden fluffy biscuits on a wooden board",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-clean-burnt-pots-baking-soda-vinegar": {
    "image": "https://images.pexels.com/photos/4440618/pexels-photo-4440618.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Hands in pink gloves scrubbing a pot in a kitchen sink",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "crispy-air-fryer-green-bean-fries": {
    "image": "https://images.pexels.com/photos/9408166/pexels-photo-9408166.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of cooked garlic green beans",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "creamy-tuscan-gnocchi-skillet": {
    "image": "https://images.pexels.com/photos/7213095/pexels-photo-7213095.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Pan of gnocchi with cherry tomatoes, greens and grated cheese",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "sheet-pan-fall-sausage": {
    "image": "https://images.pexels.com/photos/38085020/pexels-photo-38085020.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Sliced sausage cooked with peppers and onions",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "cranberry-brie-bread-skillet": {
    "image": "https://images.pexels.com/photos/29578915/pexels-photo-29578915.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Baked brie with sliced bread and a small bowl of berry jam",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "fast-caramelized-onions-baking-soda-hack": {
    "image": "https://images.pexels.com/photos/2732443/pexels-photo-2732443.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Sliced onions saut\u00e9ing in a skillet with a wooden spatula",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "15-minute-sweet-potato-casserole-pecan-streusel": {
    "image": "https://images.pexels.com/photos/3233282/pexels-photo-3233282.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Roasted orange sweet potato cubes with herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "brown-butter-mashed-potatoes": {
    "image": "https://images.pexels.com/photos/30635680/pexels-photo-30635680.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of swirled mashed potatoes drizzled with melted butter",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "juicy-air-fryer-turkey-breast-hack": {
    "image": "https://images.pexels.com/photos/5848069/pexels-photo-5848069.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Sliced roasted turkey being served onto a plate",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "15-minute-loaded-baked-potato-soup": {
    "image": "https://images.pexels.com/photos/28286209/pexels-photo-28286209.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Two bowls of creamy potato soup garnished with herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "crispy-parmesan-zucchini-fries": {
    "image": "https://images.pexels.com/photos/36939721/pexels-photo-36939721.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Plate of fried zucchini rounds with herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "20-minute-creamy-tomato-basil-soup": {
    "image": "https://images.pexels.com/photos/4451860/pexels-photo-4451860.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Bowl of smooth creamy tomato soup garnished with herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "how-to-peel-hard-boiled-eggs-water-hack": {
    "image": "https://images.pexels.com/photos/38499709/pexels-photo-38499709.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Peeled hard-boiled eggs on a plate, one halved",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  },
  "15-minute-creamy-garlic-butter-pasta": {
    "image": "https://images.pexels.com/photos/262961/pexels-photo-262961.jpeg?auto=compress&cs=tinysrgb&w=1200",
    "alt": "Penne pasta in creamy white sauce topped with chopped herbs",
    "caption": "Photo: Pexels (stock photo, not this exact batch)."
  }
};

// Per-post data corrections where prep/cook/category/title component claims
// cannot be fixed by generic normalization alone.
const POST_OVERRIDES = {
  'how-to-soften-hard-brown-sugar': { prepTime: '1 min', cookTime: '0 mins' },
  'high-protein-cottage-cheese-alfredo-pasta-blender-sauce': {
    title: 'High-Protein Cottage Cheese Alfredo Pasta (Silky Blender Sauce)'
  },
  'reheat-costco-pizza-air-fryer-crispy': {
    title: 'How to Get That Costco Pizza Crust Crunchy Again in the Air Fryer'
  },
  'homemade-cranberry-sauce': { category: 'Desserts & Sweets' },
  'how-to-bake-juicy-chicken-breast': { category: 'Quick Dinners' }
};

function cleanClaimText(text) {
  if (typeof text !== 'string') return text;
  return text
    .replace(/\bkitchen-tested\b/gi, 'practical')
    .replace(/\bAldi-tested\b/gi, 'Aldi')
    .replace(/\btested for maximum crunch\b/gi, 'made for maximum crunch')
    .replace(/\bthe first time I tested\b/gi, 'the first time I made')
    .replace(/\bfirst time I tested\b/gi, 'first time I made')
    .replace(/\bwhen I first tested\b/gi, 'when I first made')
    .replace(/\buntil I tested\b/gi, 'until I tried')
    .replace(/\bmy tested\b/gi, 'my go-to')
    .replace(/\btested skillet method\b/gi, 'skillet method')
    .replace(/\breader-rated\b/gi, 'reader-favorite')
    .replace(/\btesting\b/gi, 'trying')
    .replace(/\btested\b/gi, 'tried');
}

// Make minute claims in titles/descriptions agree with prep+cook total.
// "under X minutes" stays only when it is actually true.
function normalizeTimeClaims(text, total) {
  if (typeof text !== 'string' || !total) return text;
  const keep = [];
  let out = text.replace(/\bunder\s+(\d+)([- ])minutes?\b/gi, (m, n, sep) => {
    if (total <= Number(n)) { keep.push(m); return `\u0001${keep.length - 1}\u0002`; }
    return `${total}${sep}minutes`;
  });
  out = out.replace(/\bunder\s+(\d+)-minute\b/gi, (m, n) =>
    total <= Number(n) ? m : `${total}-minute`);
  out = out.replace(/\b(\d+)([- ])(minutes?|mins?)\b/gi, (m, n, sep, unit) => {
    if (Number(n) === total) return m;
    let u = sep === '-' ? 'minute' : (total === 1 ? 'minute' : 'minutes');
    if (/^[A-Z]/.test(unit)) u = u[0].toUpperCase() + u.slice(1);
    return `${total}${sep}${u}`;
  });
  const words = { two: 2, three: 3, five: 5, ten: 10 };
  out = out.replace(/\b(Two|Three|Five|Ten)([- ])(minutes?)\b/gi, (m, w, sep, unit) => {
    const n = words[w.toLowerCase()];
    return n === total ? m : `${total}${sep}${/^[A-Z]/.test(unit) ? 'Minutes' : 'minutes'}`;
  });
  out = out.replace(/\u0001(\d+)\u0002/g, (m, i) => keep[Number(i)]);
  return out;
}

function parseKcal(v) {
  const m = String(v || '').match(/(\d+(?:\.\d+)?)/);
  return m ? Math.round(parseFloat(m[1])) : 0;
}

function normalizePost(post) {
  const ov = POST_OVERRIDES[post.slug] || {};
  if (ov.category) post.category = ov.category;
  if (ov.prepTime) post.prepTime = ov.prepTime;
  if (ov.cookTime) post.cookTime = ov.cookTime;
  if (ov.title) post.title = ov.title;

  const hero = HERO_OVERRIDES[post.slug];
  if (hero) {
    post.heroImage = hero.image;
    post.heroAlt = hero.alt || post.title;
    post.heroCaption = hero.caption || '';
    delete post.heroSrcset;
  }
  if (!post.heroAlt) post.heroAlt = post.title;

  post.prepMinutes = parseMinutes(post.prepTime);
  post.cookMinutes = parseMinutes(post.cookTime);
  if (!post.prepMinutes && !post.cookMinutes) post.prepMinutes = 5;
  post.totalMinutes = post.prepMinutes + post.cookMinutes;
  post.prepTime = `${post.prepMinutes} min${post.prepMinutes === 1 ? '' : 's'}`;
  post.cookTime = `${post.cookMinutes} min${post.cookMinutes === 1 ? '' : 's'}`;

  post.title = cleanClaimText(normalizeTimeClaims(post.title, post.totalMinutes));
  post.description = cleanClaimText(normalizeTimeClaims(post.description, post.totalMinutes));
  for (const k of ['story', 'proHack', 'servingIdea', 'storage', 'storyHeading', 'hackHeading', 'storageHeading']) {
    if (typeof post[k] === 'string') post[k] = cleanClaimText(post[k]);
  }
  if (Array.isArray(post.faqs)) {
    post.faqs = post.faqs.map(f => ({
      question: cleanClaimText(f.question),
      answer: cleanClaimText(f.answer)
    }));
  }
  if (Array.isArray(post.keywords)) post.keywords = post.keywords.map(cleanClaimText);

  // Calories/nutrition: one source of truth, estimates only, no invented
  // macros, nothing on kitchen hacks.
  const isHack = post.category === 'Kitchen Hacks';
  if (isHack) {
    post.calories = '';
    post.nutrition = null;
  } else {
    const kcal = parseKcal(post.nutrition && post.nutrition.calories) || parseKcal(post.calories);
    if (kcal >= 50 && kcal <= 1500) {
      post.calories = `${kcal} kcal`;
      const n = { calories: post.calories };
      for (const k of ['protein', 'carbs', 'fat', 'fiber']) {
        const v = post.nutrition && String(post.nutrition[k] || '').trim();
        if (v && !/^0\s*g$/i.test(v) && !/^n\/?a$/i.test(v)) n[k] = v;
      }
      post.nutrition = n;
    } else {
      post.calories = '';
      post.nutrition = null;
    }
  }
  return post;
}

function getAllPosts() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  const files = fs.readdirSync(POSTS_DIR).filter(f => f.endsWith('.json'));
  const posts = files.map(file => {
    try {
      const content = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
      const post = JSON.parse(content);
      post.slug = slugify(post.slug || file.replace(/\.json$/i, ''));
      // Only show a rating backed by genuine written reviews. Legacy bot
      // posts carry invented rating/reviewCount values with no reviews
      // behind them, so they must not render stars or aggregateRating.
      const writtenReviews = Array.isArray(post.writtenReviews) ? post.writtenReviews.length : 0;
      post.hasRating = Boolean(post.rating && post.reviewCount && (post.verifiedReviews === true || writtenReviews > 0));
      if (!post.hasRating) { post.rating = ''; post.reviewCount = 0; }
      return normalizePost(post);
    } catch (err) {
      console.error(`Error reading ${file}:`, err);
      return null;
    }
  }).filter(Boolean);

  return posts.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// A post belongs on the Air Fryer page if it is filed there OR it is
// genuinely an air-fryer recipe filed under another category (desserts,
// snacks, breakfast...). Kitchen hacks about the appliance stay out.
function isAirFryerPost(post) {
  if (post.category === 'Air Fryer Meals') return true;
  if (post.category === 'Kitchen Hacks') return false;
  return /air[\s-]?fryer/i.test(`${post.title || ''} ${post.slug || ''}`);
}

// Request card-sized images from CDNs that support width params.
function cardImageUrl(url, width = 600) {
  const u = String(url || '');
  if (u.includes('images.unsplash.com')) return u.replace(/([?&])w=\d+/, `$1w=${width}`);
  if (u.includes('images.pexels.com')) {
    return /[?&]w=\d+/.test(u) ? u.replace(/([?&])w=\d+/, `$1w=${width}`) : `${u}${u.includes('?') ? '&' : '?'}w=${width}`;
  }
  return u;
}

// EDITORIAL LUXURY US FOOD PUBLICATION CSS
const GLOBAL_CSS = `
:root {
  --primary: #c83e26;
  --primary-dark: #a32e1a;
  --primary-light: #fdf0ed;
  --primary-glow: rgba(200, 62, 38, 0.22);
  --sage: #245d4a;
  --sage-light: #eaf4f0;
  --gold: #92400e;
  --gold-soft: #fef3c7;
  --bg: #fbf8f3;
  --bg-warm: #f4eee4;
  --card: #ffffff;
  --ink: #171a18;
  --text: #272c29;
  --text-muted: #5c645f;
  --border: #e6dfd4;
  --border-light: #f1ebe1;
  --radius-sm: 10px;
  --radius-md: 18px;
  --radius-lg: 28px;
  --shadow-xs: 0 2px 8px rgba(23, 26, 24, 0.04);
  --shadow-sm: 0 6px 20px rgba(23, 26, 24, 0.05);
  --shadow-md: 0 14px 40px rgba(23, 26, 24, 0.08);
  --shadow-hover: 0 22px 50px rgba(23, 26, 24, 0.13);
  --ease-spring: cubic-bezier(0.175, 0.885, 0.32, 1.275);
  --ease-smooth: cubic-bezier(0.16, 1, 0.3, 1);
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
#recipe-card, .step-row, [id] { scroll-margin-top: 110px; }
body {
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: var(--bg);
  color: var(--text);
  line-height: 1.75;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}

h1, h2, h3, h4, .font-serif {
  font-family: 'Playfair Display', Georgia, serif;
  color: var(--ink);
  line-height: 1.2;
}

a { color: inherit; text-decoration: none; transition: color 0.2s ease, transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease; }
img { max-width: 100%; height: auto; display: block; }
button { font-family: inherit; }

/* Top Reading Progress Bar */
.scroll-progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  height: 3.5px;
  background: linear-gradient(90deg, #f59e0b, #c83e26);
  width: 0%;
  z-index: 9999;
  transition: width 0.08s linear;
}

/* Editorial Top Announcement Bar */
.top-bar {
  background: #141816;
  color: #f3f4f6;
  font-size: 12.5px;
  font-weight: 600;
  padding: 9px 16px;
  text-align: center;
  letter-spacing: 0.4px;
}
.top-bar .tb-accent { color: #fbbf24; margin-right: 6px; font-weight: 800; }
.top-bar a { color: #ffffff; text-decoration: underline; text-underline-offset: 3px; font-weight: 700; }
.top-bar a:hover { color: #fbbf24; }

/* Sticky Glass Editorial Navbar */
.navbar {
  background: rgba(251, 248, 243, 0.94);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 300;
}
.nav-container {
  max-width: 1260px;
  margin: 0 auto;
  padding: 13px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.logo-group { display: flex; flex-direction: column; }
.logo {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 30px;
  font-weight: 800;
  color: var(--primary);
  letter-spacing: -0.6px;
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
}
.logo span { color: var(--ink); font-weight: 400; font-style: italic; }
.logo-tagline {
  font-size: 10px;
  text-transform: uppercase;
  color: var(--text-muted);
  letter-spacing: 2px;
  font-weight: 700;
  margin-top: -2px;
}
.nav-links {
  display: flex;
  gap: 20px;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
}
.nav-links a {
  position: relative;
  padding: 4px 0;
  white-space: nowrap;
}
.nav-links a::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0%;
  height: 2px;
  background: var(--primary);
  transition: width 0.25s var(--ease-smooth);
}
.nav-links a:hover::after { width: 100%; }
.nav-links a:hover { color: var(--primary); }

.nav-cta {
  background: var(--ink);
  color: #fff !important;
  padding: 10px 20px !important;
  border-radius: 50px;
  font-size: 13.5px;
  font-weight: 700;
  box-shadow: var(--shadow-xs);
}
.nav-cta::after { display: none !important; }
.nav-cta:hover {
  background: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(200, 62, 38, 0.3);
}

.mobile-menu-btn {
  display: none;
  background: var(--card);
  border: 1px solid var(--border);
  color: var(--ink);
  width: 44px;
  height: 44px;
  border-radius: 12px;
  font-size: 20px;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.mobile-menu-btn:hover { border-color: var(--primary); color: var(--primary); }

/* EDITORIAL CINEMATIC HERO */
.hero-wrapper {
  position: relative;
  background-color: #121614;
  padding: 78px 24px 68px;
  overflow: hidden;
  border-bottom: 1px solid var(--border);
}
.hero-bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  z-index: 0;
  pointer-events: none;
}
.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(16, 20, 18, 0.72) 0%, rgba(16, 20, 18, 0.88) 100%);
  z-index: 1;
  pointer-events: none;
}
.floating-particle {
  position: absolute;
  font-size: 30px;
  opacity: 0.45;
  filter: drop-shadow(0 4px 10px rgba(0,0,0,0.45));
  pointer-events: none;
  animation: floatParticle 9s infinite ease-in-out alternate;
  z-index: 2;
  will-change: transform;
  transform: translateZ(0);
}
.fp-1 { top: 14%; left: 5%; animation-duration: 9s; }
.fp-2 { top: 18%; right: 6%; animation-duration: 8s; font-size: 34px; }
.fp-3 { bottom: 18%; left: 7%; animation-duration: 11s; }
.fp-4 { bottom: 20%; right: 8%; animation-duration: 10s; }

@keyframes floatParticle {
  0% { transform: translateY(0) rotate(0deg) translateZ(0); }
  50% { transform: translateY(-14px) rotate(6deg) translateZ(0); }
  100% { transform: translateY(10px) rotate(-5deg) translateZ(0); }
}

.hero {
  text-align: center;
  max-width: 880px;
  margin: 0 auto;
  position: relative;
  z-index: 2;
}
.hero-tag {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: #fde68a;
  font-size: 12px;
  font-weight: 800;
  padding: 8px 20px;
  border-radius: 50px;
  text-transform: uppercase;
  letter-spacing: 1.4px;
  margin-bottom: 22px;
  border: 1px solid rgba(255, 255, 255, 0.22);
}
.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7);
  animation: pulseGreen 2.2s infinite;
}
@keyframes pulseGreen {
  0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7); }
  70% { transform: scale(1); box-shadow: 0 0 0 9px rgba(52, 211, 153, 0); }
  100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
}

.hero h1 {
  font-size: 56px;
  font-weight: 800;
  margin-bottom: 18px;
  letter-spacing: -1px;
  line-height: 1.12;
  color: #ffffff;
  text-shadow: 0 3px 20px rgba(0, 0, 0, 0.42);
}
.hero p {
  font-size: 19px;
  color: #e5e7eb;
  max-width: 700px;
  margin: 0 auto 30px;
  line-height: 1.65;
}

/* Search Bar */
.search-wrapper {
  max-width: 640px;
  margin: 0 auto 24px;
  position: relative;
}
.search-input {
  width: 100%;
  padding: 18px 24px 18px 56px;
  border-radius: 50px;
  border: 2px solid rgba(255, 255, 255, 0.25);
  background: rgba(255, 255, 255, 0.97);
  font-size: 15.5px;
  font-family: inherit;
  color: var(--ink);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
  outline: none;
  transition: all 0.25s var(--ease-smooth);
}
.search-input:focus {
  border-color: var(--primary);
  background: #ffffff;
  box-shadow: 0 0 0 5px var(--primary-glow), 0 14px 36px rgba(0, 0, 0, 0.35);
}
.search-icon {
  position: absolute;
  left: 22px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 18px;
  pointer-events: none;
}

.hero-highlights {
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}
.highlight-pill {
  font-size: 12.5px;
  font-weight: 700;
  color: #f9fafb;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 6px 16px;
  border-radius: 50px;
  backdrop-filter: blur(8px);
}

/* US Kitchen Trust Strip */
.trust-strip {
  background: var(--bg-warm);
  border-bottom: 1px solid var(--border);
  padding: 16px 24px;
}
.trust-strip-inner {
  max-width: 1260px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  align-items: center;
  gap: 16px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-muted);
}
.trust-item {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: left;
  gap: 10px;
  line-height: 1.45;
}
.trust-item .trust-icon { font-size: 18px; flex: none; }
.trust-item .trust-text { display: flex; flex-direction: column; }
.trust-item strong { color: var(--ink); }
.trust-item .trust-sub { font-weight: 600; }

/* FEATURED MAGAZINE SPOTLIGHT (HOMEPAGE) */
.featured-section {
  max-width: 1260px;
  margin: 48px auto 12px;
  padding: 0 24px;
}
.featured-card {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  transition: transform 0.35s var(--ease-smooth), box-shadow 0.35s var(--ease-smooth);
}
.featured-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-hover);
}
.featured-img-wrap {
  position: relative;
  min-height: 390px;
  overflow: hidden;
  background: #ece5da;
}
.featured-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s var(--ease-smooth);
}
.featured-card:hover .featured-img-wrap img { transform: scale(1.04); }
.featured-ribbon {
  position: absolute;
  top: 20px;
  left: 20px;
  background: var(--ink);
  color: #fde68a;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1.3px;
  padding: 7px 15px;
  border-radius: 50px;
}
.featured-body {
  padding: 42px 44px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.featured-kicker {
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1.4px;
  color: var(--primary);
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.featured-title {
  font-size: 36px;
  font-weight: 800;
  line-height: 1.18;
  margin-bottom: 16px;
}
.featured-title a:hover { color: var(--primary); }
.featured-desc {
  font-size: 16px;
  color: var(--text-muted);
  line-height: 1.75;
  margin-bottom: 24px;
}
.featured-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 28px;
  padding-top: 16px;
  border-top: 1px solid var(--border-light);
}
.featured-cta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  align-self: flex-start;
  background: var(--primary);
  color: #fff;
  padding: 14px 28px;
  border-radius: 50px;
  font-size: 14.5px;
  font-weight: 800;
  box-shadow: 0 8px 20px rgba(200, 62, 38, 0.28);
}
.featured-cta:hover {
  background: var(--primary-dark);
  transform: translateY(-2px);
}

/* Editorial Filter & Sort Controls */
.catalog-controls {
  max-width: 1260px;
  margin: 42px auto 24px;
  padding: 0 24px;
}
.catalog-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 22px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}
.catalog-title-group h2 {
  font-size: 32px;
  font-weight: 800;
  margin-bottom: 4px;
}
.catalog-count {
  font-size: 14px;
  color: var(--text-muted);
  font-weight: 600;
}
.sort-pills {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.sort-btn {
  background: var(--card);
  border: 1px solid var(--border);
  color: var(--text-muted);
  padding: 8px 16px;
  border-radius: 50px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
}
.sort-btn:hover, .sort-btn.active {
  background: var(--ink);
  color: #ffffff;
  border-color: var(--ink);
}
.sort-btn.saved-toggle.active {
  background: #e11d48;
  border-color: #e11d48;
  color: #ffffff;
}

/* Category Pills Bar */
.categories-bar {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.cat-btn {
  background: var(--card);
  border: 1px solid var(--border);
  padding: 10px 20px;
  border-radius: 50px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: all 0.25s var(--ease-smooth);
}
.cat-btn:hover, .cat-btn.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(200, 62, 38, 0.22);
}

/* Recipe Cards Grid */
.posts-grid {
  max-width: 1260px;
  margin: 28px auto 84px;
  padding: 0 24px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
}
.post-card {
  background: var(--card);
  border-radius: var(--radius-md);
  overflow: hidden;
  border: 1px solid var(--border);
  transition: transform 0.35s var(--ease-smooth), box-shadow 0.35s var(--ease-smooth), border-color 0.25s;
  display: flex;
  flex-direction: column;
  position: relative;
  content-visibility: auto;
  contain-intrinsic-size: 0 440px;
}
.post-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-hover);
  border-color: rgba(200, 62, 38, 0.35);
}
.card-img-wrap {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 11;
  background: #ede6dc;
}
.post-card-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.55s var(--ease-smooth);
}
.post-card:hover .post-card-img { transform: scale(1.06); }

.card-badge {
  position: absolute;
  top: 14px;
  left: 14px;
  background: rgba(255, 255, 255, 0.96);
  color: var(--primary);
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  padding: 5px 12px;
  border-radius: 50px;
  letter-spacing: 0.6px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}
.card-time-pill {
  position: absolute;
  bottom: 12px;
  left: 14px;
  background: rgba(20, 24, 22, 0.84);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 700;
  padding: 4px 11px;
  border-radius: 50px;
  backdrop-filter: blur(6px);
}
.card-heart-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.94);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
  transition: transform 0.2s var(--ease-spring);
}
.card-heart-btn:hover { transform: scale(1.16); }

.post-card-body {
  padding: 24px 24px 22px;
  flex: 1;
  display: flex;
  flex-direction: column;
}
.card-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12.5px;
  color: var(--text-muted);
  margin-bottom: 10px;
  font-weight: 600;
}
.card-rating {
  color: var(--gold);
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.card-rating span { color: var(--text-muted); font-weight: 600; font-size: 12px; }
.post-card-title {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 10px;
  line-height: 1.3;
}
.post-card:hover .post-card-title { color: var(--primary); }
.post-card-desc {
  font-size: 14.5px;
  color: var(--text-muted);
  margin-bottom: 20px;
  flex: 1;
  line-height: 1.65;
}
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid var(--border-light);
  padding-top: 14px;
  font-size: 13px;
  font-weight: 700;
  color: var(--primary);
}
.card-footer-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 12.5px;
}
.view-btn-arrow {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: transform 0.2s ease;
}
.post-card:hover .view-btn-arrow { transform: translateX(4px); }

/* Empty Search / Favorites State */
.search-empty-state {
  max-width: 600px;
  margin: 0 auto 80px;
  padding: 44px 28px;
  text-align: center;
  background: var(--card);
  border: 1px dashed var(--border);
  border-radius: var(--radius-md);
  color: var(--text-muted);
}
.search-empty-state h3 { font-size: 24px; margin-bottom: 8px; }

/* Newsletter Banner */
.newsletter-banner {
  background-image:
    linear-gradient(135deg, rgba(20, 25, 23, 0.93) 0%, rgba(36, 93, 74, 0.88) 100%),
    url('https://images.unsplash.com/photo-1507048331197-7d4ac70811cf?auto=format&fit=crop&w=1600&q=80');
  background-size: cover;
  background-position: center;
  border-radius: var(--radius-lg);
  max-width: 1212px;
  margin: 40px auto 90px;
  padding: 58px 32px;
  text-align: center;
  color: #fff;
  box-shadow: var(--shadow-md);
  position: relative;
  overflow: hidden;
}
.newsletter-kicker {
  display: inline-block;
  font-size: 11.5px;
  font-weight: 800;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: #fde68a;
  margin-bottom: 12px;
}
.newsletter-banner h2 {
  color: #fff;
  font-size: 38px;
  font-weight: 800;
  margin-bottom: 14px;
}
.newsletter-banner p {
  color: #e5e7eb;
  font-size: 17px;
  max-width: 600px;
  margin: 0 auto 28px;
}
.newsletter-form {
  display: flex;
  justify-content: center;
  gap: 10px;
  max-width: 520px;
  margin: 0 auto;
  flex-wrap: wrap;
}
.newsletter-input {
  flex: 1;
  min-width: 240px;
  padding: 15px 22px;
  border-radius: 50px;
  border: none;
  font-size: 15px;
  outline: none;
}
.newsletter-btn {
  background: var(--primary);
  color: #fff;
  border: none;
  padding: 15px 30px;
  border-radius: 50px;
  font-weight: 800;
  font-size: 14.5px;
  cursor: pointer;
  transition: all 0.25s var(--ease-smooth);
}
.newsletter-btn:hover {
  background: var(--primary-dark);
  transform: translateY(-2px);
}

/* ARTICLE / RECIPE VIEW */
.article-wrap {
  max-width: 880px;
  margin: 34px auto 90px;
  padding: 0 24px;
}
.breadcrumbs {
  font-size: 13.5px;
  color: var(--text-muted);
  margin-bottom: 24px;
  font-weight: 600;
}
.breadcrumbs a:hover { color: var(--primary); text-decoration: underline; }
.article-header { text-align: center; margin-bottom: 30px; }
.article-header .hero-tag {
  background: var(--primary-light);
  color: var(--primary);
  border: 1px solid rgba(200, 62, 38, 0.2);
  box-shadow: none;
  margin-bottom: 16px;
}
.article-header h1 {
  font-size: 46px;
  font-weight: 800;
  margin: 0 0 16px;
  letter-spacing: -0.7px;
  line-height: 1.15;
}
.article-dek {
  font-size: 18px;
  color: var(--text-muted);
  max-width: 700px;
  margin: 0 auto 22px;
  line-height: 1.65;
}
.article-byline {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 14px;
  font-size: 13.5px;
  color: var(--text-muted);
  margin-bottom: 26px;
  flex-wrap: wrap;
}
.article-byline strong { color: var(--ink); }
.byline-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--primary-light);
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 32px;
  flex-wrap: wrap;
}
.btn-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--card);
  border: 1px solid var(--border);
  padding: 11px 22px;
  border-radius: 50px;
  font-weight: 700;
  font-size: 13.5px;
  color: var(--ink);
  box-shadow: var(--shadow-xs);
  cursor: pointer;
}
.btn-action:hover {
  background: var(--ink);
  color: #fff;
  border-color: var(--ink);
  transform: translateY(-2px);
}
.btn-primary-action {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}
.btn-primary-action:hover { background: var(--primary-dark); border-color: var(--primary-dark); }

.article-hero {
  width: 100%;
  aspect-ratio: 16 / 10;
  max-height: 540px;
  object-fit: cover;
  border-radius: var(--radius-lg);
  margin-bottom: 38px;
  box-shadow: var(--shadow-md);
}

/* Editorial Kitchen Diary */
.diary-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-left: 5px solid var(--primary);
  padding: 30px 34px;
  border-radius: var(--radius-md);
  margin: 34px 0 42px;
  box-shadow: var(--shadow-sm);
}
.diary-badge {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 22px;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.diary-text { font-size: 17.5px; color: var(--text); line-height: 1.85; }

/* Official Editorial Recipe Card */
.recipe-card-box {
  background: var(--card);
  border: 1px solid var(--border);
  border-top: 6px solid var(--primary);
  border-radius: var(--radius-lg);
  padding: 42px;
  margin: 44px 0;
  box-shadow: var(--shadow-md);
}
.recipe-card-header {
  border-bottom: 1px solid var(--border);
  padding-bottom: 24px;
  margin-bottom: 26px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  flex-wrap: wrap;
}
.recipe-card-header h2 { font-size: 32px; margin-bottom: 8px; font-weight: 800; }
.recipe-card-desc { font-size: 15.5px; color: var(--text-muted); max-width: 620px; }

/* Action Toolbar */
.recipe-action-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 24px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border-light);
}
.tool-btn {
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--ink);
  padding: 8px 16px;
  border-radius: 50px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: all 0.2s ease;
}
.tool-btn:hover {
  background: #fff;
  border-color: var(--primary);
  color: var(--primary);
}
.tool-btn.active {
  background: var(--sage-light);
  border-color: var(--sage);
  color: var(--sage);
}

/* Recipe Stats Bar */
.recipe-stats {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
  background: var(--bg);
  padding: 20px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-light);
  margin-bottom: 34px;
  text-align: center;
}
.stat-box { display: flex; flex-direction: column; }
.stat-label { font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); letter-spacing: 0.7px; }
.stat-val { font-size: 18px; font-weight: 800; color: var(--ink); margin-top: 4px; }

/* Ingredients + Interactive 1x/2x/3x Serving Scaler */
.ingredients-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 10px;
}
.ingredients-sec h3, .steps-sec h3 {
  font-size: 25px;
  font-weight: 800;
}
.scaler-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--bg);
  border: 1px solid var(--border);
  padding: 4px;
  border-radius: 50px;
}
.scaler-label {
  font-size: 11.5px;
  font-weight: 800;
  color: var(--text-muted);
  text-transform: uppercase;
  padding: 0 8px 0 10px;
}
.scale-btn {
  border: none;
  background: transparent;
  color: var(--text);
  font-size: 12.5px;
  font-weight: 800;
  padding: 5px 12px;
  border-radius: 50px;
  cursor: pointer;
}
.scale-btn.active {
  background: var(--primary);
  color: #ffffff;
}

.ingredients-list { list-style: none; margin-bottom: 38px; }
.ing-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  transition: background-color 0.2s ease, opacity 0.2s ease;
  font-size: 16.5px;
  border-bottom: 1px solid var(--border-light);
}
.ing-item:hover { background: var(--bg); }
.ing-item input[type="checkbox"] {
  width: 20px;
  height: 20px;
  accent-color: var(--primary);
  margin-top: 3px;
  cursor: pointer;
  flex-shrink: 0;
}
.ing-item label { cursor: pointer; flex: 1; }
.ing-item.checked {
  text-decoration: line-through;
  opacity: 0.48;
  background: #f5f3ef;
}

/* Interactive Step-by-Step Instructions */
.steps-sec { margin-bottom: 36px; }
.steps-sec h3 { margin-bottom: 18px; }
.steps-list { list-style: none; counter-reset: cooking-step; }
.step-row {
  position: relative;
  padding: 12px 16px 12px 62px;
  margin-bottom: 18px;
  font-size: 16.5px;
  line-height: 1.82;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color 0.2s ease, opacity 0.2s ease;
}
.step-row:hover { background: var(--bg); }
.step-row::before {
  counter-increment: cooking-step;
  content: counter(cooking-step);
  position: absolute;
  left: 8px;
  top: 12px;
  width: 38px;
  height: 38px;
  background: var(--primary);
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 15px;
  box-shadow: 0 4px 10px rgba(200, 62, 38, 0.25);
}
.step-row.step-done {
  opacity: 0.52;
  background: var(--sage-light);
}
.step-row.step-done::before {
  content: '✓';
  background: var(--sage);
}

/* Mia's Pro Hack Box */
.hack-banner {
  background: linear-gradient(135deg, #edf7f3 0%, #e1f0ea 100%);
  border: 1px solid #b8dfd0;
  border-left: 5px solid var(--sage);
  border-radius: var(--radius-md);
  padding: 24px 28px;
  margin: 34px 0;
}
.hack-banner-title {
  font-size: 19px;
  font-weight: 800;
  color: var(--sage);
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.hack-banner p { font-size: 15.5px; color: #1b4335; margin: 0; line-height: 1.75; }

/* Nutrition Table */
.nutrition-card {
  background: var(--bg);
  border-radius: var(--radius-md);
  padding: 24px;
  margin: 34px 0 0;
  border: 1px solid var(--border);
}
.nutrition-card h4 {
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 14px;
  color: var(--text-muted);
}
.nutrition-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
  text-align: center;
}
.nutri-box {
  background: #fff;
  padding: 13px 8px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-light);
}
.nutri-num { font-size: 18px; font-weight: 800; color: var(--ink); }
.nutri-label { font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700; margin-top: 2px; }

/* Interactive Star Rating Box */
.rate-recipe-box {
  margin-top: 28px;
  padding-top: 22px;
  border-top: 1px dashed var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
}
.rate-recipe-box p { font-size: 14.5px; font-weight: 700; color: var(--ink); }
.star-picker { display: inline-flex; gap: 4px; }
.star-btn {
  background: none;
  border: none;
  font-size: 26px;
  cursor: pointer;
  color: #d1d5db;
  transition: transform 0.15s ease, color 0.15s ease;
}
.star-btn.lit, .star-btn:hover { color: var(--gold); transform: scale(1.15); }

/* FAQ Accordion */
.faq-wrap { margin: 44px 0; }
.faq-wrap h3 { font-size: 28px; font-weight: 800; margin-bottom: 18px; }
.faq-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  margin-bottom: 12px;
  overflow: hidden;
  transition: border-color 0.2s;
}
.faq-card:hover { border-color: var(--primary); }
.faq-header {
  padding: 18px 22px;
  font-weight: 800;
  font-size: 16.5px;
  color: var(--ink);
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  user-select: none;
}
.faq-icon { font-size: 20px; transition: transform 0.25s ease; flex-shrink: 0; }
.faq-card.open .faq-icon { transform: rotate(45deg); color: var(--primary); }
.faq-body {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.35s var(--ease-smooth), padding 0.35s ease;
  padding: 0 22px;
  font-size: 15px;
  color: var(--text-muted);
  line-height: 1.75;
}
.faq-card.open .faq-body {
  max-height: 1200px;
  padding: 0 22px 20px;
}

/* Author Bio Card */
.author-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 32px;
  margin: 46px 0;
  display: flex;
  align-items: center;
  gap: 24px;
  box-shadow: var(--shadow-sm);
}
.author-avatar {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid var(--primary-light);
  flex-shrink: 0;
}
.author-info h4 { font-size: 21px; font-weight: 800; margin-bottom: 6px; }
.author-info p { font-size: 15px; color: var(--text-muted); line-height: 1.65; }

/* Social Share Bar */
.social-share {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 22px 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  margin: 34px 0;
  flex-wrap: wrap;
}
.share-label { font-size: 12.5px; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.8px; }
.share-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 18px;
  border-radius: 50px;
  font-size: 13px;
  font-weight: 700;
  color: #fff;
}
.share-pinterest { background: #e60023; }
.share-facebook { background: #1877f2; }
.share-twitter { background: #111827; }
.share-btn:hover { opacity: 0.92; transform: translateY(-2px); }

/* Related Recipes */
.related-recipes-wrap {
  margin-top: 52px;
  padding-top: 38px;
  border-top: 1px solid var(--border);
}
.sec-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
  gap: 12px;
}
.sec-title-row h3 { font-size: 26px; font-weight: 800; }
.view-all-link { font-size: 14px; font-weight: 700; color: var(--primary); }
.view-all-link:hover { text-decoration: underline; }
.related-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

/* Floating Back To Top Button */
.back-to-top {
  position: fixed;
  bottom: 28px;
  right: 28px;
  width: 48px;
  height: 48px;
  background: var(--ink);
  color: #fff;
  border-radius: 50%;
  border: none;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  opacity: 0;
  visibility: hidden;
  transition: all 0.25s var(--ease-smooth);
  z-index: 500;
}
.back-to-top.show { opacity: 1; visibility: visible; }
.back-to-top:hover { background: var(--primary); transform: translateY(-3px); }

/* Toast Notification */
.toast-msg {
  position: fixed;
  bottom: 28px;
  left: 50%;
  transform: translateX(-50%) translateY(100px);
  background: var(--ink);
  color: #fff;
  padding: 13px 26px;
  border-radius: 50px;
  font-size: 14px;
  font-weight: 700;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.28);
  opacity: 0;
  transition: all 0.35s var(--ease-spring);
  z-index: 99999;
  display: flex;
  align-items: center;
  gap: 9px;
}
.toast-msg.show { transform: translateX(-50%) translateY(0); opacity: 1; }

/* Scroll Reveal */
.reveal-on-scroll { opacity: 1; transform: none; }
@media (prefers-reduced-motion: no-preference) {
  .js-ready .reveal-on-scroll {
    opacity: 0;
    transform: translateY(20px);
    transition: opacity 0.55s var(--ease-smooth), transform 0.55s var(--ease-smooth);
  }
  .js-ready .reveal-on-scroll.revealed {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Footer */
.footer {
  background: #141816;
  color: #9ca3af;
  padding: 72px 24px 34px;
  margin-top: 84px;
}
.footer-wrap {
  max-width: 1260px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 40px;
  padding-bottom: 44px;
  border-bottom: 1px solid #262c29;
}
.footer-brand h3 { color: #fff; font-size: 26px; margin-bottom: 12px; }
.footer-col h4 { color: #fff; font-size: 14.5px; margin-bottom: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; }
.footer-col ul { list-style: none; }
.footer-col li { margin-bottom: 11px; font-size: 14.5px; }
.footer-col a:hover { color: #fbbf24; }
.footer-bottom {
  max-width: 1260px;
  margin: 28px auto 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13.5px;
}

/* Print Friendly */

/* Professional recipe sections (equipment, notes, troubleshooting, step images) */
.pro-section { margin: 28px 0; }
.pro-section h3 { font-size: 21px; font-weight: 800; margin-bottom: 10px; }
.equipment-list { list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px 18px; padding: 0; margin: 0; }
.equipment-list li { font-size: 15px; color: var(--text-muted); line-height: 1.6; padding-left: 22px; position: relative; }
.equipment-list li::before { content: "✓"; position: absolute; left: 0; color: var(--accent, #2e7d5b); font-weight: 800; }
.note-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
.note-card { background: var(--bg); border: 1px solid var(--border-light); border-radius: var(--radius-md); padding: 16px 18px; }
.note-card h4 { font-size: 15.5px; font-weight: 800; margin: 0 0 6px; }
.note-card p { font-size: 14.5px; color: var(--text-muted); line-height: 1.7; margin: 0; }
.hero-figure { margin: 0 0 28px; }
.hero-figure .article-hero { margin-bottom: 10px; }
.hero-caption { font-size: 13px; color: var(--text-muted); text-align: center; margin-top: 8px; line-height: 1.6; }
.step-images { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin: 22px 0; }
.step-images figure { margin: 0; }
.step-images img { width: 100%; height: auto; border-radius: var(--radius-md); display: block; }
.step-images figcaption { font-size: 13px; color: var(--text-muted); margin-top: 8px; line-height: 1.6; }
.internal-links { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; }
.internal-links li { font-size: 15px; line-height: 1.65; color: var(--text-muted); }
.internal-links a { font-weight: 800; }
.nutrition-note { font-size: 13px; color: var(--text-muted); line-height: 1.7; margin-top: 12px; }
.pin-preview { text-align: center; margin: 28px 0; }
.pin-preview img { max-width: 320px; width: 100%; height: auto; border-radius: var(--radius-md); margin: 0 auto; }
.pin-preview figcaption { font-size: 13px; color: var(--text-muted); margin-top: 8px; }

@media print {
  .top-bar, .navbar, .action-buttons, .recipe-action-toolbar, .scaler-group, .rate-recipe-box, .social-share, .author-card, .related-recipes-wrap, .footer, .back-to-top, .toast-msg, .newsletter-banner {
    display: none !important;
  }
  body, .article-wrap, .recipe-card-box {
    background: #fff !important;
    color: #000 !important;
    padding: 0 !important;
    margin: 0 !important;
    box-shadow: none !important;
    border: none !important;
  }
}

/* Tablet & Mobile Responsive */
@media (max-width: 1024px) {
  .posts-grid { grid-template-columns: repeat(2, 1fr); gap: 24px; }
  .featured-card { grid-template-columns: 1fr; }
  .featured-img-wrap { min-height: 280px; }
  .featured-body { padding: 30px 26px; }
  .footer-wrap { grid-template-columns: 1fr 1fr; }
}

@media (max-width: 768px) {
  .hero-wrapper { padding: 44px 18px 36px; }
  .hero h1 { font-size: 33px; }
  .hero p { font-size: 15.5px; }
  .floating-particle { display: none; }
  .trust-strip-inner { grid-template-columns: repeat(2, 1fr); text-align: center; gap: 10px; font-size: 12px; }
  .featured-title { font-size: 26px; }
  .catalog-title-group h2 { font-size: 25px; }
  .posts-grid { grid-template-columns: 1fr; gap: 22px; }
  .article-header h1 { font-size: 30px; }
  .article-dek { font-size: 16px; }
  .recipe-card-box { padding: 24px 18px; }
  .recipe-stats { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .nutrition-grid { grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .author-card { flex-direction: column; text-align: center; }
  .footer-wrap { grid-template-columns: 1fr; gap: 28px; }
  .footer-bottom { flex-direction: column; gap: 10px; text-align: center; }
  .newsletter-banner { padding: 36px 20px; margin: 32px 16px 60px; }
  .newsletter-banner h2 { font-size: 26px; }
  .related-grid { grid-template-columns: 1fr; gap: 18px; }
  .tool-btn { flex: 1 1 auto; justify-content: center; }

  .mobile-menu-btn { display: inline-flex; }
  .nav-container { position: relative; }
  .nav-links {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: #ffffff;
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
    padding: 16px 24px 22px;
    border-bottom: 1px solid var(--border);
    box-shadow: var(--shadow-md);
    z-index: 400;
  }
  .nav-links.open { display: flex; }
  .nav-links a { padding: 11px 4px; border-bottom: 1px solid var(--border-light); }
  .nav-links a.nav-cta { text-align: center; margin-top: 10px; border-bottom: none; padding: 12px 20px !important; }
}

/* Load More Pagination */
.load-more-wrap {
  max-width: 1260px;
  margin: -36px auto 72px;
  padding: 0 24px;
  text-align: center;
}
.load-more-meta {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 14px;
}
.load-more-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--ink);
  color: #ffffff;
  border: none;
  padding: 14px 34px;
  border-radius: 50px;
  font-size: 14.5px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transition: background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}
.load-more-btn:hover {
  background: var(--primary);
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(200, 62, 38, 0.28);
}
`;

// External cached JavaScript (zero inline bloat, progressive pagination, passive rAF scroll)
const GLOBAL_JS = `document.addEventListener('DOMContentLoaded', () => {
  // 0. Mobile Navigation Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      mobileMenuBtn.textContent = isOpen ? '✕' : '☰';
    });
  }

  // 1. Scroll Progress Bar & Back To Top (Throttled with rAF + passive)
  const progressBar = document.getElementById('progressBar');
  const backToTop = document.getElementById('backToTop');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const winScroll = window.scrollY || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (height > 0 && progressBar) {
          progressBar.style.width = ((winScroll / height) * 100) + '%';
        }
        if (backToTop) {
          if (winScroll > 400) backToTop.classList.add('show');
          else backToTop.classList.remove('show');
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // 2. Intersection Observer Scroll Reveal
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 40px 0px' });
    revealElements.forEach(el => observer.observe(el));
  }

  // 3. Persistent Saved Favorites (localStorage)
  const FAV_KEY = 'viralmia_favorites';
  const getFavs = () => {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; }
  };
  const saveFavs = (arr) => {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(arr)); } catch {}
  };
  const updateSavedCountUI = () => {
    const badge = document.getElementById('savedCountBadge');
    if (badge) badge.textContent = String(getFavs().length);
  };

  const heartBtns = document.querySelectorAll('.card-heart-btn');
  const initialFavs = getFavs();
  heartBtns.forEach(btn => {
    const slug = btn.getAttribute('data-slug');
    if (slug && initialFavs.includes(slug)) {
      btn.classList.add('liked');
      btn.textContent = '❤️';
    }
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      let favs = getFavs();
      const isLiked = btn.classList.toggle('liked');
      if (isLiked) {
        btn.textContent = '❤️';
        if (slug && !favs.includes(slug)) favs.push(slug);
        showToast('Saved to your recipe box! ❤️');
      } else {
        btn.textContent = '🤍';
        if (slug) favs = favs.filter(s => s !== slug);
        showToast('Removed from saved recipes');
      }
      saveFavs(favs);
      updateSavedCountUI();
      if (window._applyGridFilters) window._applyGridFilters();
    });
  });
  updateSavedCountUI();

  // 4. Live Search, Quick Sort, Saved Filter & Progressive Load More (with ?q= URL Support)
  const searchInput = document.getElementById('recipe-search');
  const searchEmpty = document.getElementById('search-empty');
  const recipesGrid = document.getElementById('recipes');
  const sortBtns = document.querySelectorAll('.sort-btn');
  const loadMoreWrap = document.getElementById('loadMoreWrap');
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  const loadMoreMeta = document.getElementById('loadMoreMeta');
  const catalogCount = document.getElementById('catalogCount');
  const PAGE_SIZE = 24;
  let visibleLimit = PAGE_SIZE;
  let activeSort = 'newest';

  if (recipesGrid) {
    const applyGridFilters = () => {
      const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
      const cards = Array.from(recipesGrid.querySelectorAll('.post-card'));
      const favs = getFavs();
      const isFiltering = Boolean(query) || activeSort === 'saved';

      // Sort cards first
      if (activeSort === 'fastest') {
        cards.sort((a, b) => Number(a.dataset.time || 999) - Number(b.dataset.time || 999));
      } else if (activeSort === 'rating') {
        cards.sort((a, b) => Number(b.dataset.rating || 0) - Number(a.dataset.rating || 0));
      } else {
        cards.sort((a, b) => Number(a.dataset.index || 0) - Number(b.dataset.index || 0));
      }
      cards.forEach(c => recipesGrid.appendChild(c));

      let matchingCount = 0;
      let shownCount = 0;
      const cap = isFiltering ? Infinity : visibleLimit;

      cards.forEach(card => {
        const title = card.querySelector('.post-card-title').textContent.toLowerCase();
        const desc = card.querySelector('.post-card-desc').textContent.toLowerCase();
        const cat = card.querySelector('.card-badge').textContent.toLowerCase();
        const slug = card.dataset.slug || '';
        const matchesQuery = !query || title.includes(query) || desc.includes(query) || cat.includes(query);
        const matchesSaved = activeSort !== 'saved' || favs.includes(slug);

        if (matchesQuery && matchesSaved) {
          matchingCount++;
          if (shownCount < cap) {
            card.style.display = 'flex';
            shownCount++;
          } else {
            card.style.display = 'none';
          }
        } else {
          card.style.display = 'none';
        }
      });

      if (loadMoreWrap) {
        if (!isFiltering && matchingCount > visibleLimit) {
          loadMoreWrap.style.display = 'block';
          if (loadMoreMeta) {
            loadMoreMeta.textContent = 'Showing ' + shownCount + ' of ' + matchingCount + ' recipes';
          }
        } else {
          loadMoreWrap.style.display = 'none';
        }
      }

      if (catalogCount) {
        catalogCount.textContent = query
          ? 'Showing ' + matchingCount + ' matching recipe' + (matchingCount === 1 ? '' : 's') + ' & guides'
          : (activeSort === 'saved'
            ? 'Showing ' + matchingCount + ' saved recipe' + (matchingCount === 1 ? '' : 's')
            : 'Showing ' + matchingCount + ' recipes & guides');
      }

      if (searchEmpty) {
        searchEmpty.style.display = matchingCount === 0 ? 'block' : 'none';
      }
    };

    window._applyGridFilters = applyGridFilters;

    sortBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sortBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeSort = btn.dataset.sort || 'newest';
        visibleLimit = PAGE_SIZE;
        applyGridFilters();
      });
    });

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        visibleLimit += PAGE_SIZE;
        applyGridFilters();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        visibleLimit = PAGE_SIZE;
        applyGridFilters();
      });
      const initialQuery = new URLSearchParams(window.location.search).get('q');
      if (initialQuery) {
        searchInput.value = initialQuery;
      }
    }

    applyGridFilters();
  }

  // 5. Ingredient Checkboxes with Strikethrough
  document.querySelectorAll('.ing-item').forEach(item => {
    const checkbox = item.querySelector('input[type="checkbox"]');
    if (checkbox) {
      checkbox.addEventListener('change', () => {
        item.classList.toggle('checked', checkbox.checked);
      });
    }
  });

  // 6. Interactive 1x / 2x / 3x Serving Size Scaler
  const scaleBtns = document.querySelectorAll('.scale-btn');
  if (scaleBtns.length > 0) {
    const formatNum = (val) => {
      if (!isFinite(val)) return '';
      const whole = Math.floor(val);
      const frac = val - whole;
      const fracs = [[0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']];
      for (const pair of fracs) {
        if (Math.abs(frac - pair[0]) < 0.04) return whole > 0 ? whole + pair[1] : pair[1];
      }
      const rounded = Math.round(val * 4) / 4;
      if (Number.isInteger(rounded)) return String(rounded);
      const rWhole = Math.floor(rounded);
      const rMap = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
      if (rMap[rounded - rWhole]) return rWhole > 0 ? rWhole + rMap[rounded - rWhole] : rMap[rounded - rWhole];
      return String(Math.round(val * 10) / 10);
    };
    const formatMetric = (val) => {
      if (!isFinite(val)) return '';
      if (val >= 10) return String(Math.round(val));
      return String(Math.round(val * 10) / 10);
    };
    const parseQty = (str) => {
      const uni = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
      if (uni[str] !== undefined) return uni[str];
      const parts = str.trim().split(/\\s+/);
      if (parts.length === 2 && parts[1].includes('/')) {
        const f = parts[1].split('/');
        return parseFloat(parts[0]) + (parseFloat(f[0]) / parseFloat(f[1]));
      }
      if (str.includes('/')) {
        const f = str.split('/');
        return parseFloat(f[0]) / parseFloat(f[1]);
      }
      return parseFloat(str);
    };
    const scaleIngredientText = (orig, mult) => {
      if (mult === 1) return orig;
      let out = orig.replace(/^(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|[½¼¾⅓⅔])(\\s*-\\s*(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?))?/, (m, first, rangePart, second) => {
        const a = parseQty(first);
        if (!isFinite(a)) return m;
        let res = formatNum(a * mult);
        if (second) {
          const b = parseQty(second);
          if (isFinite(b)) res += '-' + formatNum(b * mult);
        }
        return res;
      });
      const leadQty = parseQty((orig.match(/^(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|[½¼¾⅓⅔])/) || [])[1] || '');
      if (isFinite(leadQty) && leadQty * mult > 1) {
        out = out.replace(/^(\\S+(?:-\\S+)?\\s+)cup\\b/, '$1cups');
      }
      out = out.replace(/\\((about\\s+)?(\\d+(?:\\.\\d+)?)\\s*(g|ml)\\b([^)]*)\\)/g, (m, about, n, unit, rest) => {
        const v = parseFloat(n) * mult;
        if (!isFinite(v)) return m;
        return '(' + (about || '') + formatMetric(v) + ' ' + unit + (rest || '') + ')';
      });
      return out;
    };
    const scaleYieldText = (orig, mult) => {
      if (mult === 1) return orig;
      return orig.replace(/\\d+(?:\\.\\d+)?/g, (n) => {
        const v = parseFloat(n) * mult;
        return isFinite(v) ? formatNum(v) : n;
      }) + ' (' + mult + 'x)';
    };

    const ingLabels = document.querySelectorAll('.ingredients-list label');
    ingLabels.forEach(lbl => { lbl.dataset.original = lbl.textContent.trim(); });
    const yieldEl = document.getElementById('recipeYieldVal');
    if (yieldEl) yieldEl.dataset.original = yieldEl.textContent.trim();

    scaleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        scaleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const mult = parseFloat(btn.dataset.scale || '1');
        ingLabels.forEach(lbl => {
          lbl.textContent = scaleIngredientText(lbl.dataset.original || lbl.textContent, mult);
        });
        if (yieldEl && yieldEl.dataset.original) {
          if (mult === 1) {
            yieldEl.textContent = yieldEl.dataset.original;
          } else {
            yieldEl.textContent = scaleYieldText(yieldEl.dataset.original, mult);
          }
        }
        showToast(mult === 1 ? 'Reset to original 1x servings' : 'Scaled ingredients to ' + mult + 'x batch!');
      });
    });
  }

  // 7. Interactive Step Completion (Tap a step to mark done)
  document.querySelectorAll('.step-row').forEach(step => {
    step.addEventListener('click', () => {
      step.classList.toggle('step-done');
    });
  });

  // 8. Interactive Star Rating Widget
  const starPicker = document.getElementById('starPicker');
  if (starPicker) {
    const slug = starPicker.dataset.slug || '';
    const rateKey = 'viralmia_rating_' + slug;
    const stars = starPicker.querySelectorAll('.star-btn');
    const paintStars = (val) => {
      stars.forEach(s => s.classList.toggle('lit', Number(s.dataset.val) <= val));
    };
    const savedRate = Number(localStorage.getItem(rateKey) || 0);
    if (savedRate) paintStars(savedRate);
    stars.forEach(s => {
      s.addEventListener('click', () => {
        const v = Number(s.dataset.val);
        paintStars(v);
        try { localStorage.setItem(rateKey, String(v)); } catch {}
        showToast('Thanks for rating this ' + v + '/5 stars! ⭐');
      });
    });
  }

  // 9. Interactive FAQ Accordion
  document.querySelectorAll('.faq-header').forEach(header => {
    header.addEventListener('click', () => {
      const card = header.closest('.faq-card');
      if (card) card.classList.toggle('open');
    });
  });
});

function showToast(msg) {
  const toast = document.getElementById('toastMsg');
  const text = document.getElementById('toastText');
  if (toast && text) {
    text.textContent = msg;
    toast.classList.add('show');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }
}

let wakeLock = null;
async function toggleCookMode() {
  const btn = document.getElementById('cookModeBtn');
  const txt = document.getElementById('cookModeText');
  if ('wakeLock' in navigator) {
    try {
      if (!wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        if (btn) btn.classList.add('active');
        if (txt) txt.textContent = 'Cook Mode: ON (Screen Awake)';
        showToast('🔥 Cook Mode ON: Screen will stay awake while cooking!');
        wakeLock.addEventListener('release', () => {
          wakeLock = null;
          if (btn) btn.classList.remove('active');
          if (txt) txt.textContent = 'Cook Mode (Keep Screen Awake)';
        });
      } else {
        await wakeLock.release();
        wakeLock = null;
        if (btn) btn.classList.remove('active');
        if (txt) txt.textContent = 'Cook Mode (Keep Screen Awake)';
        showToast('💤 Cook Mode OFF');
      }
    } catch (err) {
      showToast('Cook mode not supported on this device');
    }
  } else {
    showToast('Wake Lock API not supported in this browser');
  }
}

function copyIngredients() {
  const items = Array.from(document.querySelectorAll('.ingredients-list label')).map(l => '• ' + l.textContent.trim()).join('\\n');
  const title = document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : 'Recipe';
  const text = title + ' - Ingredients:\\n\\n' + items + '\\n\\nSource: ' + window.location.href;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('📋 Ingredients copied to clipboard!');
    }).catch(() => {
      showToast('Could not copy to clipboard');
    });
  } else {
    showToast('Clipboard not supported');
  }
}
`;

const CSS_HASH = shortHash(GLOBAL_CSS);
const JS_HASH = shortHash(GLOBAL_JS);

// HTML Shell Template
function layout(title, content, meta = {}) {
  const safeTitle = escapeAttr(title);
  const metaDesc = escapeAttr(meta.description || SITE_DESC);
  const canonical = escapeAttr(meta.canonical || `${SITE_URL}/`);
  const rawOgImage = meta.image || DEFAULT_OG_IMAGE;
  const ogImage = escapeAttr(rawOgImage);
  const ogDims = getImageDimensions(rawOgImage);
  const ogImageAlt = escapeAttr(meta.imageAlt || title);
  const robotsContent = escapeAttr(meta.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
  const schemas = meta.schemas || [];
  const schemasHtml = schemas.map(s => `<script type="application/ld+json">${safeJsonLd(s)}</script>`).join('\n  ');

  return `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle} | ${SITE_NAME}</title>

  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-DWE4LNEEMC"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-DWE4LNEEMC');
  </script>

  <!-- Google AdSense -->
  <meta name="google-adsense-account" content="ca-pub-9090955380596984">
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9090955380596984" crossorigin="anonymous"></script>

  <!-- Verification & Core SEO -->
  <meta name="msvalidate.01" content="10C2D4086B957B65F94D90B4447965A6">
  <meta name="p:domain_verify" content="4db0d6e702b523b6df52634d1eb8190c">
  <meta name="description" content="${metaDesc}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="en-US" href="${canonical}">
  <link rel="alternate" hreflang="x-default" href="${canonical}">
  <link rel="alternate" type="application/rss+xml" title="${SITE_NAME} RSS Feed" href="${SITE_URL}/feed.xml">
  <meta name="robots" content="${robotsContent}">
  <meta name="author" content="Mia">
  <meta name="theme-color" content="#c83e26">

  <!-- Favicon -->
  <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🍳</text></svg>">
  <link rel="apple-touch-icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🍳</text></svg>">

  <!-- OpenGraph & Pinterest Rich Pins -->
  <meta property="og:type" content="${meta.type || 'website'}">
  <meta property="og:site_name" content="${SITE_NAME}">
  <meta property="og:title" content="${safeTitle} | ${SITE_NAME}">
  <meta property="og:description" content="${metaDesc}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:width" content="${ogDims.width}">
  <meta property="og:image:height" content="${ogDims.height}">
  <meta property="og:image:alt" content="${ogImageAlt}">
  <meta property="og:locale" content="en_US">
  ${meta.publishedTime ? `<meta property="article:published_time" content="${escapeAttr(meta.publishedTime)}">` : ''}
  ${meta.section ? `<meta property="article:section" content="${escapeAttr(meta.section)}">` : ''}

  <!-- Twitter / X Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${safeTitle} | ${SITE_NAME}">
  <meta name="twitter:description" content="${metaDesc}">
  <meta name="twitter:image" content="${ogImage}">

  <!-- Performance Preconnect & Hero Preload -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preconnect" href="https://images.unsplash.com">
  <link rel="preconnect" href="https://images.pexels.com">
  <link rel="preconnect" href="https://www.themealdb.com">
  <link rel="dns-prefetch" href="https://images.unsplash.com">
  <link rel="dns-prefetch" href="https://images.pexels.com">
  <link rel="dns-prefetch" href="https://www.themealdb.com">
  ${meta.preloadImage ? `<link rel="preload" as="image" href="${escapeAttr(meta.preloadImage)}" fetchpriority="high">` : ''}
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,400;1,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="/assets/styles.${CSS_HASH}.css">
  ${schemasHtml}
</head>
<body>

  <!-- Top Reading Progress -->
  <div class="scroll-progress-bar" id="progressBar"></div>

  <!-- Editorial Top Bar -->
  <aside class="top-bar">
    <span class="tb-accent">✨ FRESH DAILY FOR US KITCHENS</span> Quick Weeknight Dinners &amp; Money-Saving Hacks • <a href="/#recipes">Browse Today's Recipes &rarr;</a>
  </aside>

  <!-- Navigation -->
  <header class="navbar">
    <div class="nav-container">
      <div class="logo-group">
        <a href="/" class="logo">ViralMia <span>Kitchen</span></a>
        <span class="logo-tagline">Fast • Cozy • Everyday US Cooking</span>
      </div>
      <button class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Toggle navigation menu" aria-expanded="false">☰</button>
      <nav class="nav-links" id="navLinks">
        <a href="/">Home</a>
        <a href="/category/quick-dinners/">Quick Dinners</a>
        <a href="/category/air-fryer-meals/">Air Fryer</a>
        <a href="/category/comfort-food/">Comfort Food</a>
        <a href="/category/kitchen-hacks/">Kitchen Hacks</a>
        <a href="/about/">About Mia</a>
        <a href="/contact/" class="nav-cta">Say Hello 👋</a>
      </nav>
    </div>
  </header>

  ${content}

  <!-- Floating Back to Top Button -->
  <button class="back-to-top" id="backToTop" aria-label="Back to Top" onclick="window.scrollTo({top: 0, behavior: 'smooth'})">↑</button>

  <!-- Toast Notification -->
  <div class="toast-msg" id="toastMsg"><span>✨</span> <span id="toastText">Action completed!</span></div>

  <!-- Editorial Footer -->
  <footer class="footer">
    <div class="footer-wrap">
      <div class="footer-brand">
        <h3>ViralMia Kitchen</h3>
        <p>Quick weeknight dinners, budget comfort food, and smart kitchen hacks made with everyday US grocery staples—built for busy weeknights and minimal dishes.</p>
        <p style="margin-top: 14px; font-size: 13px; color: #6b7280;">Made with love for busy home cooks. ❤️</p>
      </div>
      <div class="footer-col">
        <h4>Popular Categories</h4>
        <ul>
          <li><a href="/category/quick-dinners/">🍝 15-Minute Dinners</a></li>
          <li><a href="/category/air-fryer-meals/">🍗 Air Fryer Favorites</a></li>
          <li><a href="/category/comfort-food/">🥣 Cozy Comfort Food</a></li>
          <li><a href="/category/kitchen-hacks/">💡 Smart Kitchen Hacks</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>More Collections</h4>
        <ul>
          <li><a href="/category/breakfast-brunch/">🥞 Breakfast &amp; Brunch</a></li>
          <li><a href="/category/snacks-sides/">🥨 Snacks &amp; Sides</a></li>
          <li><a href="/category/desserts-sweets/">🍰 Easy Desserts</a></li>
          <li><a href="/feed.xml">📡 RSS Recipe Feed</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>About &amp; Legal</h4>
        <ul>
          <li><a href="/about/">About Mia</a></li>
          <li><a href="/contact/">Contact &amp; Press</a></li>
          <li><a href="/privacy-policy/">Privacy Policy</a></li>
          <li><a href="/terms/">Terms of Service</a></li>
          <li><a href="/sitemap.xml">XML Sitemap</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; ${new Date().getFullYear()} ViralMia.me. All rights reserved.</p>
      <p>Made for everyday home cooks across the United States.</p>
    </div>
  </footer>

  <script src="/assets/app.${JS_HASH}.js" defer></script>
</body>
</html>`;
}

// Generate Homepage & Category Pages
function buildHomePage(posts, currentCategory = 'All', allCategories = null) {
  const categoryIcons = {
    'All': '🍽️ All Recipes',
    'Quick Dinners': '🍝 Quick Dinners',
    'Air Fryer Meals': '🍗 Air Fryer Meals',
    'Kitchen Hacks': '💡 Kitchen Hacks',
    'Comfort Food': '🥣 Comfort Food',
    'Breakfast & Brunch': '🥞 Breakfast & Brunch',
    'Snacks & Sides': '🥨 Snacks & Sides',
    'Desserts & Sweets': '🍰 Desserts',
    'Quick Lunches': '🥗 Quick Lunches'
  };

  const categories = allCategories || ['All', ...new Set(posts.map(p => p.category))];
  const isCategory = currentCategory !== 'All';
  const featuredPost = (!isCategory && posts.length > 0) ? posts[0] : null;

  const catPills = categories.map(cat => {
    const isAct = cat === currentCategory;
    const href = cat === 'All' ? '/' : `/category/${slugify(cat)}/`;
    const label = categoryIcons[cat] || `🍳 ${cat}`;
    return `<a href="${href}" class="cat-btn ${isAct ? 'active' : ''}">${label}</a>`;
  }).join('');

  const gridPosts = featuredPost ? posts.filter(p => p.slug !== featuredPost.slug) : posts;
  const postCards = gridPosts.map((post, idx) => `
    <article class="post-card" data-category="${escapeAttr(post.category)}" data-slug="${escapeAttr(post.slug)}" data-time="${post.totalMinutes || 15}" data-rating="${escapeAttr(post.rating)}" data-index="${idx}">
      <div class="card-img-wrap">
        <a href="/recipes/${post.slug}/">
          <img class="post-card-img" src="${escapeAttr(cardImageUrl(post.heroImage))}" alt="${escapeAttr(post.title)}" width="600" height="412" loading="lazy" decoding="async">
        </a>
        <span class="card-badge">${post.category}</span>
        <span class="card-time-pill">⏱ ${formatTotalTime(post.totalMinutes)}</span>
        <button class="card-heart-btn" data-slug="${escapeAttr(post.slug)}" aria-label="Save recipe to favorites">🤍</button>
      </div>
      <div class="post-card-body">
        <div class="card-meta-row">
          ${post.hasRating ? `<div class="card-rating">
            ★★★★★ <strong>${post.rating}</strong> <span>(${post.reviewCount})</span>
          </div>` : `<div class="card-rating"><span>Be the first to rate</span></div>`}
          ${post.calories ? `<span>${post.calories}</span>` : ''}
        </div>
        <h3 class="post-card-title">
          <a href="/recipes/${post.slug}/">${post.title}</a>
        </h3>
        <p class="post-card-desc">${post.description}</p>
        <div class="card-footer">
          <div class="card-footer-info">
            <span>By Mia</span>
            <span>•</span>
            <span>${post.readTime || '3 min read'}</span>
          </div>
          <a href="/recipes/${post.slug}/" class="view-btn-arrow">Get Recipe &rarr;</a>
        </div>
      </div>
    </article>
  `).join('');

  const featuredHtml = featuredPost ? `
    <section class="featured-section">
      <article class="featured-card">
        <a href="/recipes/${featuredPost.slug}/" class="featured-img-wrap">
          <img src="${escapeAttr(cardImageUrl(featuredPost.heroImage, 900))}" alt="${escapeAttr(featuredPost.title)}" width="800" height="540" loading="lazy" decoding="async">
          <span class="featured-ribbon">🔥 Editor's Pick • Trending Now</span>
        </a>
        <div class="featured-body">
          <div class="featured-kicker">
            <span>${featuredPost.category}</span>
            <span>•</span>
            <span>${formatUsDate(featuredPost.date)}</span>
          </div>
          <h2 class="featured-title">
            <a href="/recipes/${featuredPost.slug}/">${featuredPost.title}</a>
          </h2>
          <p class="featured-desc">${featuredPost.description}</p>
          <div class="featured-meta">
            ${featuredPost.hasRating ? `<span>⭐ ${featuredPost.rating} (${featuredPost.reviewCount} reviews)</span>` : `<span>⭐ Be the first to rate</span>`}
            <span>⏱ ${formatTotalTime(featuredPost.totalMinutes)}</span>
            ${featuredPost.calories ? `<span>🔥 ${featuredPost.calories}</span>` : ''}
          </div>
          <a href="/recipes/${featuredPost.slug}/" class="featured-cta">Cook This Tonight &rarr;</a>
        </div>
      </article>
    </section>
  ` : '';

  const heroHeading = isCategory
    ? `${currentCategory} Recipes &amp; Smart Tips`
    : 'Quick 15-Minute Meals &amp; Smart Kitchen Hacks';
  const pageTitle = isCategory
    ? `${currentCategory} - Fast US Recipes & Kitchen Hacks`
    : 'Quick 15-Minute Meals & Smart US Kitchen Hacks';
  const pageDesc = isCategory
    ? `Browse Mia's ${currentCategory.toLowerCase()} recipes made with everyday US pantry staples—fast, budget-friendly, and designed for busy weeknights.`
    : SITE_DESC;
  const sectionHeading = isCategory ? `All ${currentCategory}` : 'Latest Recipes &amp; Hacks';

  const content = `
    <!-- Editorial Hero -->
    <section class="hero-wrapper">
      <img
        class="hero-bg-img"
        src="/assets/hero-bg.jpg"
        alt="Cozy skillet cooking in Mia's kitchen"
        fetchpriority="high"
        decoding="async"
        loading="eager"
        width="1200"
        height="600"
      >
      <div class="hero-overlay"></div>

      <span class="floating-particle fp-1" aria-hidden="true">🍝</span>
      <span class="floating-particle fp-2" aria-hidden="true">🌿</span>
      <span class="floating-particle fp-3" aria-hidden="true">🧄</span>
      <span class="floating-particle fp-4" aria-hidden="true">🍋</span>

      <div class="hero">
        <div class="hero-tag">
          <span class="pulse-dot"></span>
          <span>Fresh Recipes for Real US Kitchens</span>
        </div>
        <h1>${heroHeading}</h1>
        <p>Budget-friendly weeknight dinners, viral air fryer favorites, and practical food hacks using everyday Walmart, Aldi &amp; Trader Joe's staples.</p>

        <div class="search-wrapper">
          <span class="search-icon">🔍</span>
          <input type="text" id="recipe-search" class="search-input" placeholder="Search pasta, chicken, soup, hacks..." autocomplete="off">
        </div>

        <div class="hero-highlights">
          <span class="highlight-pill">⏱️ 15-Minute Focus</span>
          <span class="highlight-pill">💵 Budget-Friendly ($3–$8/serving)</span>
          <span class="highlight-pill">🍳 Minimal Cleanup</span>
          <span class="highlight-pill">⭐ New Recipes Daily</span>
        </div>
      </div>
    </section>

    <!-- US Kitchen Trust & E-E-A-T Strip -->
    <div class="trust-strip">
      <div class="trust-strip-inner">
        <span class="trust-item"><span class="trust-icon">✅</span><span class="trust-text"><strong>Standard US Measurements</strong><span class="trust-sub">Cups, Tbsp &amp; °F</span></span></span>
        <span class="trust-item"><span class="trust-icon">🛒</span><span class="trust-text"><strong>Everyday Grocery Staples</strong><span class="trust-sub">Aldi • Trader Joe's • Walmart</span></span></span>
        <span class="trust-item"><span class="trust-icon">⚖️</span><span class="trust-text"><strong>1x / 2x / 3x Batch Scaler</strong><span class="trust-sub">On every recipe</span></span></span>
        <span class="trust-item"><span class="trust-icon">🔥</span><span class="trust-text"><strong>${posts.length} Recipes &amp; Guides</strong><span class="trust-sub">Ready to cook</span></span></span>
      </div>
    </div>

    ${featuredHtml}

    <!-- Filter & Sort Bar -->
    <section class="catalog-controls">
      <div class="catalog-header-row">
        <div class="catalog-title-group">
          <h2>${sectionHeading}</h2>
          <span class="catalog-count" id="catalogCount">Showing ${gridPosts.length} recipes &amp; guides</span>
        </div>
        <div class="sort-pills" role="group" aria-label="Sort recipes">
          <button class="sort-btn active" data-sort="newest">Newest</button>
          <button class="sort-btn" data-sort="fastest">⚡ Fastest First</button>
          <button class="sort-btn saved-toggle" data-sort="saved">❤️ Saved (<span id="savedCountBadge">0</span>)</button>
        </div>
      </div>
      <div class="categories-bar">
        ${catPills}
      </div>
    </section>

    <!-- Main Recipe Grid -->
    <main class="posts-grid" id="recipes">
      ${postCards}
    </main>

    ${gridPosts.length > 24 ? `
    <!-- Progressive Load More Pagination -->
    <div class="load-more-wrap" id="loadMoreWrap">
      <p class="load-more-meta" id="loadMoreMeta">Showing 24 of ${gridPosts.length} recipes</p>
      <button type="button" class="load-more-btn" id="loadMoreBtn">Load More Recipes ↓</button>
    </div>
    ` : ''}

    <!-- Empty Search / Saved State -->
    <div id="search-empty" class="search-empty-state" style="display: none;">
      <h3>🍳 No matching recipes found</h3>
      <p>Try searching another ingredient like "pasta", "chicken", "soup", or switch back to "Newest".</p>
    </div>

    <!-- Pre-Footer Newsletter -->
    <section class="newsletter-banner reveal-on-scroll">
      <span class="newsletter-kicker">STAY IN THE LOOP</span>
      <h2>Never Wonder "What's For Dinner?" Again 👩‍🍳</h2>
      <p>New recipes land here every day. Follow along with the RSS feed, or email us and we'll let you know when the Sunday meal-planner signup opens.</p>
      <div class="newsletter-form">
        <a class="newsletter-btn" href="/feed.xml" style="display:inline-block;text-decoration:none;">📡 Follow the RSS Feed</a>
        <a class="newsletter-btn" href="mailto:hello@viralmia.me?subject=Subscribe%20me%20to%20ViralMia%20Kitchen" style="display:inline-block;text-decoration:none;background:transparent;border:2px solid rgba(255,255,255,0.65);">✉️ Email to Subscribe</a>
      </div>
    </section>
  `;

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": SITE_NAME,
    "url": `${SITE_URL}/`,
    "description": SITE_DESC,
    "inLanguage": "en-US",
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${SITE_URL}/?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": SITE_NAME,
    "url": `${SITE_URL}/`,
    "logo": {
      "@type": "ImageObject",
      "url": "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=400&q=80"
    },
    "sameAs": [
      "https://pinterest.com/viralmiakitchen",
      "https://instagram.com/viralmiakitchen"
    ]
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": isCategory ? `${currentCategory} Recipes` : `${SITE_NAME} Latest Recipes`,
    "numberOfItems": Math.min(posts.length, 12),
    "itemListElement": posts.slice(0, 12).map((p, idx) => ({
      "@type": "ListItem",
      "position": idx + 1,
      "url": `${SITE_URL}/recipes/${p.slug}/`,
      "name": p.title
    }))
  };

  return layout(pageTitle, content, {
    description: pageDesc,
    canonical: isCategory ? `${SITE_URL}/category/${slugify(currentCategory)}/` : `${SITE_URL}/`,
    schemas: [websiteSchema, orgSchema, itemListSchema],
    preloadImage: '/assets/hero-bg.jpg'
  });
}

// Generate Single Recipe or Kitchen Hack Guide Page (Dual-Mode Authentic Editorial Rendering)
function buildRecipePage(post, allPosts = []) {
  const isHackGuide = post.category === 'Kitchen Hacks';

  // Deterministic editorial heading variety so posts never look copy-pasted by a bot
  let slugHash = 0;
  for (let i = 0; i < (post.slug || '').length; i++) slugHash = (slugHash * 31 + post.slug.charCodeAt(i)) | 0;
  const variantIdx = Math.abs(slugHash);

  const recipeStoryHeadings = ["Mia's Kitchen Note", "Behind This Recipe", "Why This Works Every Time", "From Mia's Apartment Kitchen", "Notes on This Dish"];
  const hackStoryHeadings = ["Why This Kitchen Trick Works", "Why This Trick Works", "Stop Wasting Time & Groceries", "The Kitchen Science Behind It"];
  const recipeHackHeadings = ["Mia's Kitchen Secret", "Don't Skip This Step", "The One Shortcut That Matters", "My Favorite Flavor Upgrade"];
  const hackProHeadings = ["Key Takeaway for Best Results", "Pro Tip From Mia's Kitchen", "Avoid This Common Mistake"];
  const storageHeadings = ["Storage & Reheating Tips", "Leftovers & Make-Ahead Notes", "Keeping It Fresh Later", "Fridge & Reheat Guide"];

  const storyHeading = post.storyHeading || (isHackGuide ? hackStoryHeadings[variantIdx % hackStoryHeadings.length] : recipeStoryHeadings[variantIdx % recipeStoryHeadings.length]);
  const hackHeading = post.hackHeading || (isHackGuide ? hackProHeadings[variantIdx % hackProHeadings.length] : recipeHackHeadings[variantIdx % recipeHackHeadings.length]);
  const storageHeading = post.storageHeading || (isHackGuide ? "How Long It Lasts & Best Results" : storageHeadings[variantIdx % storageHeadings.length]);

  const ingredientsHtml = (post.ingredients || []).map((ing, idx) => `
    <li class="ing-item">
      <input type="checkbox" id="ing-${idx}">
      <label for="ing-${idx}">${ing}</label>
    </li>
  `).join('');

  const cleanSteps = (post.instructions || []).map(step =>
    String(step).replace(/^Step\s+\d+\s*[:.-]\s*/i, '').trim()
  );

  const stepsHtml = cleanSteps.map((step, idx) => `
    <li class="step-row" id="step-${idx + 1}" title="Tap to mark step complete">${step}</li>
  `).join('');

  const faqsHtml = (post.faqs || []).map(faq => `
    <div class="faq-card">
      <div class="faq-header">
        <span>❓ ${faq.question}</span>
        <span class="faq-icon">+</span>
      </div>
      <div class="faq-body">
        <p>${faq.answer}</p>
      </div>
    </div>
  `).join('');

  const prepMins = post.prepMinutes || 5;
  const cookMins = post.cookMinutes || 0;
  const totalMins = prepMins + cookMins;
  const catSlug = slugify(post.category);
  const recipeUrl = `${SITE_URL}/recipes/${post.slug}/`;
  const imgDims = getImageDimensions(post.heroImage);

  // Use genuine HowTo schema for Kitchen Hacks and Recipe schema for Recipes (Google E-E-A-T best practice!)
  const primarySchema = isHackGuide ? {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "mainEntityOfPage": { "@type": "WebPage", "@id": recipeUrl },
    "name": post.title,
    "description": post.description,
    "image": { "@type": "ImageObject", "url": post.heroImage, "width": imgDims.width, "height": imgDims.height },
    "totalTime": toIsoDuration(Math.max(1, totalMins)),
    "inLanguage": "en-US",
    "supply": (post.ingredients || []).map(item => ({ "@type": "HowToSupply", "name": item })),
    "step": cleanSteps.map((step, idx) => ({
      "@type": "HowToStep",
      "name": `Step ${idx + 1}`,
      "text": step,
      "url": `${recipeUrl}#step-${idx + 1}`
    }))
  } : {
    "@context": "https://schema.org",
    "@type": "Recipe",
    "mainEntityOfPage": { "@type": "WebPage", "@id": recipeUrl },
    "name": post.title,
    "image": [
      {
        "@type": "ImageObject",
        "url": post.heroImage,
        "width": imgDims.width,
        "height": imgDims.height
      },
      ...(post.pinImage ? [{ "@type": "ImageObject", "url": post.pinImage, "width": 1000, "height": 1500 }] : []),
      ...((post.stepImages || []).map(img => ({ "@type": "ImageObject", "url": img.src, "width": img.width || 1000, "height": img.height || 750 })))
    ],
    "author": { "@type": "Person", "name": "Mia", "url": `${SITE_URL}/about/` },
    "publisher": {
      "@type": "Organization",
      "name": SITE_NAME,
      "logo": { "@type": "ImageObject", "url": "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=400&q=80" }
    },
    "datePublished": post.date,
    "dateModified": post.updatedDate || post.date,
    "description": post.description,
    "inLanguage": "en-US",
    "prepTime": toIsoDuration(prepMins),
    "cookTime": toIsoDuration(cookMins),
    "totalTime": toIsoDuration(totalMins),
    "keywords": (post.keywords || []).join(', '),
    "recipeYield": post.servings,
    "recipeCategory": post.category,
    "recipeCuisine": "American",
    ...(post.hasRating ? { "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": post.rating,
      "reviewCount": post.reviewCount,
      "bestRating": "5",
      "worstRating": "1"
    } } : {}),
    ...(post.nutrition ? { "nutrition": {
      "@type": "NutritionInformation",
      "calories": post.nutrition.calories,
      ...(post.nutrition.protein ? { "proteinContent": post.nutrition.protein } : {}),
      ...(post.nutrition.carbs ? { "carbohydrateContent": post.nutrition.carbs } : {}),
      ...(post.nutrition.fat ? { "fatContent": post.nutrition.fat } : {}),
      ...(post.nutrition.fiber ? { "fiberContent": post.nutrition.fiber } : {})
    } } : {}),
    "recipeIngredient": post.ingredients,
    "recipeInstructions": cleanSteps.map((step, idx) => ({
      "@type": "HowToStep",
      "name": `Step ${idx + 1}`,
      "text": step,
      "url": `${recipeUrl}#step-${idx + 1}`
    }))
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
      { "@type": "ListItem", "position": 2, "name": post.category, "item": `${SITE_URL}/category/${catSlug}/` },
      { "@type": "ListItem", "position": 3, "name": post.title, "item": recipeUrl }
    ]
  };

  const faqSchema = (post.faqs && post.faqs.length > 0) ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": post.faqs.map(f => ({
      "@type": "Question",
      "name": f.question,
      "acceptedAnswer": { "@type": "Answer", "text": f.answer }
    }))
  } : null;

  const schemas = [primarySchema, breadcrumbSchema];
  if (faqSchema) schemas.push(faqSchema);

  const shareUrl = encodeURIComponent(recipeUrl);
  const shareTitle = encodeURIComponent(post.title);
  const shareImg = encodeURIComponent(post.pinImage || post.heroImage);

  const statsGridHtml = isHackGuide ? `
        <div class="recipe-stats" style="grid-template-columns: repeat(3, 1fr);">
          <div class="stat-box">
            <span class="stat-label">Time Needed</span>
            <span class="stat-val">⏱️ ${formatTotalTime(totalMins)}</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Difficulty</span>
            <span class="stat-val">✨ Super Easy</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Est. Cost</span>
            <span class="stat-val">💵 ${post.costPerServing || 'Under $1'}</span>
          </div>
        </div>
  ` : `
        <div class="recipe-stats" style="grid-template-columns: repeat(${post.calories ? 5 : 4}, 1fr);">
          <div class="stat-box">
            <span class="stat-label">Prep Time</span>
            <span class="stat-val">⏱️ ${post.prepTime}</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Cook Time</span>
            <span class="stat-val">🍳 ${post.cookTime}</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Total Time</span>
            <span class="stat-val">⚡ ${formatTotalTime(totalMins)}</span>
          </div>
          <div class="stat-box">
            <span class="stat-label">Servings</span>
            <span class="stat-val" id="recipeYieldVal">🍽️ ${post.servings}</span>
          </div>
          ${post.calories ? `<div class="stat-box">
            <span class="stat-label">Calories (est.)</span>
            <span class="stat-val">🔥 ${post.calories}</span>
          </div>` : ''}
        </div>
  `;

  const servingIdeaHtml = post.servingIdea ? `
        <div style="margin: 26px 0; padding: 20px 24px; background: var(--bg); border-radius: var(--radius-md); border: 1px solid var(--border-light);">
          <h3 style="font-size: 19px; font-weight: 800; margin-bottom: 6px;">${isHackGuide ? '✨ Best Ways to Use This Hack' : '🍷 What to Serve With This'}</h3>
          <p style="font-size: 15.5px; color: var(--text-muted); line-height: 1.75; margin: 0;">${post.servingIdea}</p>
        </div>
  ` : '';

  const nutritionHtml = (isHackGuide || !post.nutrition) ? '' : `
        <!-- Nutrition Facts Breakdown -->
        <div class="nutrition-card">
          <h4>Estimated Nutrition (Per Serving)</h4>
          <div class="nutrition-grid">
            <div class="nutri-box">
              <div class="nutri-num">${post.nutrition.calories}</div>
              <div class="nutri-label">Calories</div>
            </div>
            ${post.nutrition.protein ? `<div class="nutri-box"><div class="nutri-num">${post.nutrition.protein}</div><div class="nutri-label">Protein</div></div>` : ''}
            ${post.nutrition.carbs ? `<div class="nutri-box"><div class="nutri-num">${post.nutrition.carbs}</div><div class="nutri-label">Carbs</div></div>` : ''}
            ${post.nutrition.fat ? `<div class="nutri-box"><div class="nutri-num">${post.nutrition.fat}</div><div class="nutri-label">Fat</div></div>` : ''}
            ${post.nutrition.fiber ? `<div class="nutri-box"><div class="nutri-num">${post.nutrition.fiber}</div><div class="nutri-label">Fiber</div></div>` : ''}
          </div>
          <p class="nutrition-note">Nutrition values are estimates based on standard US grocery ingredients; your brands and portions will vary.</p>
        </div>
  `;


  const equipmentHtml = (post.equipment && post.equipment.length) ? `
        <section class="pro-section">
          <h3>🧰 Equipment</h3>
          <ul class="equipment-list">
            ${post.equipment.map(item => `<li>${item}</li>`).join('')}
          </ul>
        </section>` : '';

  const ingredientNotesHtml = (post.ingredientNotes && post.ingredientNotes.length) ? `
        <section class="pro-section">
          <h3>📝 Ingredient Notes &amp; Substitutions</h3>
          <div class="note-grid">
            ${post.ingredientNotes.map(n => `<div class="note-card"><h4>${n.title}</h4><p>${n.note}</p></div>`).join('')}
          </div>
        </section>` : '';

  const stepImagesHtml = (post.stepImages && post.stepImages.length) ? `
        <div class="step-images">
          ${post.stepImages.map(img => `<figure><img src="${escapeAttr(img.src)}" alt="${escapeAttr(img.alt || post.title)}" width="${img.width || 1000}" height="${img.height || 750}" loading="lazy" decoding="async">${img.caption ? `<figcaption>${img.caption}</figcaption>` : ''}</figure>`).join('')}
        </div>` : '';

  const troubleshootingHtml = (post.troubleshooting && post.troubleshooting.length) ? `
        <section class="pro-section">
          <h3>🛠️ Troubleshooting</h3>
          <div class="note-grid">
            ${post.troubleshooting.map(t => `<div class="note-card"><h4>${t.problem}</h4><p>${t.fix}</p></div>`).join('')}
          </div>
        </section>` : '';

  const makeAheadHtml = post.makeAhead ? `
        <section class="pro-section">
          <h3>🗓️ Make-Ahead &amp; Meal Prep</h3>
          <p style="font-size: 15.5px; color: var(--text-muted); line-height: 1.8; margin: 0;">${post.makeAhead}</p>
          ${post.scalingNote ? `<p style="font-size: 15.5px; color: var(--text-muted); line-height: 1.8; margin: 12px 0 0;"><strong>Scaling up:</strong> ${post.scalingNote}</p>` : ''}
        </section>` : '';

  const internalLinksHtml = (post.internalLinks && post.internalLinks.length) ? `
        <section class="pro-section">
          <h3>🔗 More Like This</h3>
          <ul class="internal-links">
            ${post.internalLinks.map(l => `<li><a href="/recipes/${escapeAttr(l.slug)}/">${l.title}</a> — ${l.note}</li>`).join('')}
          </ul>
        </section>` : '';

  const pinPreviewHtml = post.pinImage ? `
        <figure class="pin-preview">
          <img src="${escapeAttr(post.pinImage)}" alt="${escapeAttr(post.pinImageAlt || post.title)}" width="1000" height="1500" loading="lazy" decoding="async">
          <figcaption>Save this one for taco night — tap Pin It above to keep it on Pinterest.</figcaption>
        </figure>` : '';

  const content = `
    <article class="article-wrap">
      <!-- Breadcrumbs -->
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="/">Home</a> &rsaquo;
        <a href="/category/${catSlug}/">${post.category}</a> &rsaquo;
        <span>${post.title}</span>
      </nav>

      <!-- Editorial Article Header -->
      <header class="article-header">
        <div class="hero-tag">${post.category}</div>
        <h1>${post.title}</h1>
        <p class="article-dek">${post.description}</p>
        <div class="article-byline">
          <img class="byline-avatar" src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=100&q=80" alt="Mia" width="30" height="30">
          <span>By <strong>Mia</strong></span>
          <span>•</span>
          <span>Updated ${formatUsDate(post.date)}</span>
          <span>•</span>
          ${post.hasRating ? `<span style="color: var(--gold); font-weight: 800;">★★★★★ ${post.rating} (${post.reviewCount} Reviews)</span>` : `<span style="color: var(--gold); font-weight: 800;">Be the first to rate it below</span>`}
        </div>

        <div class="action-buttons">
          <a href="#recipe-card" class="btn-action btn-primary-action">${isHackGuide ? 'Jump to Guide ↓' : 'Jump to Recipe ↓'}</a>
          <button onclick="window.print(); showToast('🖨️ Opening printable card...');" class="btn-action">🖨️ ${isHackGuide ? 'Print Guide' : 'Print Recipe'}</button>
          <a href="https://pinterest.com/pin/create/button/?url=${shareUrl}&media=${shareImg}&description=${shareTitle}" target="_blank" rel="noopener" class="btn-action" onclick="showToast('📌 Pinning to Pinterest!')">📌 Pin It</a>
        </div>
      </header>

      <figure class="hero-figure">
        <img class="article-hero" src="${escapeAttr(post.heroImage)}"${post.heroSrcset ? ` srcset="${escapeAttr(post.heroSrcset)}" sizes="(max-width: 800px) 100vw, 800px"` : ''} alt="${escapeAttr(post.heroAlt || post.title)}" width="1200" height="750" fetchpriority="high" decoding="async">
        ${post.heroCaption ? `<figcaption class="hero-caption">${post.heroCaption}</figcaption>` : ''}
      </figure>

      <!-- Editorial Kitchen Intro -->
      <div class="diary-card reveal-on-scroll">
        <div class="diary-badge">💌 ${storyHeading}</div>
        <p class="diary-text">${post.story}</p>
      </div>

      <!-- Social Sharing Bar -->
      <div class="social-share reveal-on-scroll">
        <span class="share-label">Save &amp; Share:</span>
        <a href="https://pinterest.com/pin/create/button/?url=${shareUrl}&media=${shareImg}&description=${shareTitle}" target="_blank" rel="noopener" class="share-btn share-pinterest" onclick="showToast('📌 Saved to Pinterest!')">📌 Save to Pinterest</a>
        <a href="https://www.facebook.com/sharer/sharer.php?u=${shareUrl}" target="_blank" rel="noopener" class="share-btn share-facebook">Facebook</a>
        <a href="https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}" target="_blank" rel="noopener" class="share-btn share-twitter">X (Twitter)</a>
      </div>

      <!-- OFFICIAL PRINTABLE CARD -->
      <div class="recipe-card-box reveal-on-scroll" id="recipe-card">
        <div class="recipe-card-header">
          <div>
            <h2>${post.title}</h2>
            <p class="recipe-card-desc">${post.description}</p>
          </div>
        </div>

        <!-- Cook Mode / Copy / Print Toolbar -->
        <div class="recipe-action-toolbar">
          <button id="cookModeBtn" class="tool-btn" onclick="toggleCookMode()">
            <span>💡</span> <span id="cookModeText">Cook Mode (Keep Screen Awake)</span>
          </button>
          <button class="tool-btn" onclick="copyIngredients()">
            <span>📋</span> <span>${isHackGuide ? 'Copy Checklist' : 'Copy Ingredients'}</span>
          </button>
          <button class="tool-btn" onclick="window.print()">
            <span>🖨️</span> <span>Print Card</span>
          </button>
        </div>

        ${statsGridHtml}

        ${equipmentHtml}

        <!-- Ingredients / Supplies Checklist -->
        <section class="ingredients-sec">
          <div class="ingredients-header-row">
            <h3>${isHackGuide ? '🧰 What You Need' : '🛒 Ingredients'}</h3>
            ${isHackGuide ? '' : `
            <div class="scaler-group" role="group" aria-label="Scale recipe servings">
              <span class="scaler-label">Scale:</span>
              <button class="scale-btn active" data-scale="1">1x</button>
              <button class="scale-btn" data-scale="2">2x</button>
              <button class="scale-btn" data-scale="3">3x</button>
            </div>`}
          </div>
          <p style="font-size: 13.5px; color: var(--text-muted); margin-bottom: 12px;">${isHackGuide ? 'Gather these simple everyday kitchen items:' : 'US standard measurements • Tap any ingredient to check it off:'}</p>
          <ul class="ingredients-list">
            ${ingredientsHtml}
          </ul>
        </section>

        ${ingredientNotesHtml}

        <!-- Step-by-Step Instructions -->
        <section class="steps-sec">
          <h3>${isHackGuide ? '⚡ Step-by-Step Method' : '👩‍🍳 Instructions'}</h3>
          <p style="font-size: 13.5px; color: var(--text-muted); margin: -10px 0 18px;">Tip: Tap any step as you go to check it off.</p>
          <ol class="steps-list">
            ${stepsHtml}
          </ol>
        </section>

        ${stepImagesHtml}

        <!-- Insider Tip Box -->
        <div class="hack-banner">
          <div class="hack-banner-title">💡 ${hackHeading}</div>
          <p>${post.proHack}</p>
        </div>

        ${servingIdeaHtml}

        ${troubleshootingHtml}

        ${makeAheadHtml}

        ${internalLinksHtml}

        <!-- Storage & Results -->
        <div style="margin: 28px 0;">
          <h3 style="font-size: 21px; font-weight: 800; margin-bottom: 8px;">🥡 ${storageHeading}</h3>
          <p style="font-size: 15.5px; color: var(--text-muted); line-height: 1.8;">${post.storage}</p>
        </div>

        ${nutritionHtml}
        ${post.nutritionNote ? `<p class="nutrition-note">${post.nutritionNote}</p>` : ''}

        ${pinPreviewHtml}

        <!-- Interactive Star Rating -->
        <div class="rate-recipe-box">
          <p>${isHackGuide ? 'Did this hack help you? Tap to rate it:' : 'Made this recipe? Tap to rate it:'}</p>
          <div class="star-picker" id="starPicker" data-slug="${escapeAttr(post.slug)}" aria-label="Rate this post">
            <button class="star-btn" data-val="1" aria-label="1 star">★</button>
            <button class="star-btn" data-val="2" aria-label="2 stars">★</button>
            <button class="star-btn" data-val="3" aria-label="3 stars">★</button>
            <button class="star-btn" data-val="4" aria-label="4 stars">★</button>
            <button class="star-btn" data-val="5" aria-label="5 stars">★</button>
          </div>
        </div>
      </div>

      <!-- FAQ Section -->
      <section class="faq-wrap reveal-on-scroll">
        <h3>❓ Frequently Asked Questions</h3>
        ${faqsHtml}
      </section>

      <!-- Author Bio Card (E-E-A-T) -->
      <div class="author-card reveal-on-scroll">
        <img class="author-avatar" src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=200&q=80" alt="Mia cooking" width="88" height="88" loading="lazy">
        <div class="author-info">
          <h4>Hi, I'm Mia! 👋</h4>
          <p>I share fast weeknight dinners and time-saving kitchen hacks for busy home cooks who love comfort food without a sink full of dishes. Tag <strong>#ViralMiaKitchen</strong> when you make this!</p>
        </div>
      </div>

      <!-- Related Recipes -->
      ${(() => {
        const sameCat = allPosts.filter(p => p.slug !== post.slug && p.category === post.category);
        const otherPosts = allPosts.filter(p => p.slug !== post.slug && p.category !== post.category);
        const related = [...sameCat, ...otherPosts].slice(0, 3);
        if (related.length === 0) return '';
        return `
          <section class="related-recipes-wrap reveal-on-scroll">
            <div class="sec-title-row">
              <h3>👩‍🍳 You May Also Love</h3>
              <a href="/category/${catSlug}/" class="view-all-link">See all ${post.category} &rarr;</a>
            </div>
            <div class="related-grid">
              ${related.map(r => `
                <article class="post-card">
                  <div class="card-img-wrap">
                    <a href="/recipes/${r.slug}/">
                      <img class="post-card-img" src="${escapeAttr(cardImageUrl(r.heroImage))}" alt="${escapeAttr(r.title)}" width="400" height="275" loading="lazy" decoding="async">
                    </a>
                    <span class="card-badge">${r.category}</span>
                  </div>
                  <div class="post-card-body">
                    <div class="card-meta-row">
                      ${r.hasRating ? `<div class="card-rating">★★★★★ <strong>${r.rating}</strong></div>` : `<div class="card-rating"><span>Be the first to rate</span></div>`}
                      <span>⏱️ ${formatTotalTime(r.totalMinutes)}</span>
                    </div>
                    <h4 class="post-card-title">
                      <a href="/recipes/${r.slug}/">${r.title}</a>
                    </h4>
                    <p class="post-card-desc">${r.description.slice(0, 95)}...</p>
                    <div class="card-footer" style="padding-top: 10px;">
                      <a href="/recipes/${r.slug}/" class="view-btn-arrow">Get Recipe &rarr;</a>
                    </div>
                  </div>
                </article>
              `).join('')}
            </div>
          </section>
        `;
      })()}
    </article>
  `;

  return layout(post.title, content, {
    description: post.description,
    canonical: recipeUrl,
    image: post.heroImage,
    imageAlt: post.heroAlt || post.title,
    preloadImage: post.heroImage,
    type: 'article',
    publishedTime: post.date,
    section: post.category,
    schemas
  });
}

// Generate Static Pages (About, Contact, Privacy Policy, Terms, 404)
function buildStaticPages(posts = []) {
  const aboutContent = `
    <article class="article-wrap">
      <header class="article-header">
        <div class="hero-tag">Our Story</div>
        <h1>Meet Mia: Fast, Cozy Cooking for Busy US Homes</h1>
      </header>
      <img class="article-hero" src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80" alt="Mia in kitchen" width="1200" height="750">
      <div class="article-body" style="font-size: 17.5px; line-height: 1.85; color: var(--text);">
        <p style="margin-bottom: 20px;">Welcome to <strong>ViralMia Kitchen</strong>! If you’re exhausted after a long workday and the idea of spending 90 minutes over a hot stove feels impossible, you’ve found your new weeknight kitchen buddy.</p>
        <p style="margin-bottom: 20px;">I started this food journal because I love bold, comforting meals, but I cook in a real apartment kitchen with limited counter space and a busy schedule. Delicious home cooking doesn’t require fancy gadgets or overpriced specialty ingredients—it requires <strong>smart techniques and reliable 15-minute formulas</strong>.</p>
        <h2 style="font-size: 28px; margin: 36px 0 16px; font-weight: 800;">Our 3 Golden Kitchen Rules</h2>
        <ul style="margin-bottom: 24px; padding-left: 24px;">
          <li style="margin-bottom: 12px;"><strong>Weeknight Focus:</strong> Most dinners go from fridge to table in about 15–30 minutes; each recipe card shows its honest total time.</li>
          <li style="margin-bottom: 12px;"><strong>Everyday US Grocery Staples:</strong> Ingredients easy to grab at Aldi, Trader Joe’s, Kroger, Target, or Walmart.</li>
          <li style="margin-bottom: 12px;"><strong>Minimal Dishes:</strong> One-pot, skillet, air fryer, and sheet-pan meals wherever possible.</li>
        </ul>
      </div>
    </article>
  `;
  ensureDir(path.join(DIST_DIR, 'about'));
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "name": `About Mia - ${SITE_NAME}`,
    "url": `${SITE_URL}/about/`,
    "description": "Meet Mia: Quick weeknight meals and kitchen hacks for busy US home cooks.",
    "mainEntity": {
      "@type": "Person",
      "name": "Mia",
      "jobTitle": "Recipe Developer & Home Cook",
      "url": `${SITE_URL}/about/`
    }
  };
  fs.writeFileSync(path.join(DIST_DIR, 'about', 'index.html'), layout('About Mia', aboutContent, {
    canonical: `${SITE_URL}/about/`,
    description: "Meet Mia: Quick weeknight meals, budget comfort food, and smart kitchen hacks for busy US home cooks.",
    schemas: [aboutSchema]
  }));

  const contactContent = `
    <article class="article-wrap">
      <header class="article-header">
        <div class="hero-tag">Say Hello</div>
        <h1>Get in Touch with Mia</h1>
        <p class="article-dek">Have a recipe substitution question, kitchen hack idea, or brand partnership inquiry?</p>
      </header>
      <div style="background: var(--card); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 44px 32px; text-align: center; box-shadow: var(--shadow-sm);">
        <p style="font-size: 18px; margin-bottom: 14px;">We love hearing from our community of everyday home cooks across the USA!</p>
        <p style="font-size: 24px; font-weight: 800; color: var(--primary);">📧 <a href="mailto:hello@viralmia.me" style="color: var(--primary); text-decoration: underline; text-underline-offset: 4px;">hello@viralmia.me</a></p>
        <p style="margin-top: 22px; color: var(--text-muted); font-size: 15px;">For recipe licensing, brand sponsorships, or press inquiries, please include <strong>[Partnership]</strong>&nbsp;in your email subject line.</p>
      </div>
    </article>
  `;
  ensureDir(path.join(DIST_DIR, 'contact'));
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "name": `Contact - ${SITE_NAME}`,
    "url": `${SITE_URL}/contact/`,
    "description": "Get in touch with Mia for recipe questions, press, and brand sponsorships."
  };
  fs.writeFileSync(path.join(DIST_DIR, 'contact', 'index.html'), layout('Contact Us', contactContent, {
    canonical: `${SITE_URL}/contact/`,
    description: "Get in touch with Mia at ViralMia Kitchen for recipe questions, press, and brand sponsorships.",
    schemas: [contactSchema]
  }));

  const privacyContent = `
    <article class="article-wrap">
      <header class="article-header">
        <div class="hero-tag">Legal</div>
        <h1>Privacy Policy</h1>
        <p style="color: var(--text-muted);">Last Updated: November 2026</p>
      </header>
      <div style="font-size: 16px; line-height: 1.85; color: var(--text);">
        <p style="margin-bottom: 16px;">Your privacy is important to us at ViralMia.me. This Privacy Policy outlines how information is collected and safeguarded when you browse our recipes.</p>
        <h2 style="font-size: 22px; margin: 24px 0 12px; font-weight: 800;">Analytics &amp; Local Preferences</h2>
        <p style="margin-bottom: 16px;">ViralMia.me uses Google Analytics and privacy-focused Cloudflare Web Analytics to understand popular recipes and improve site speed. Saved favorites and star ratings are stored locally in your browser via localStorage.</p>
        <h2 style="font-size: 22px; margin: 24px 0 12px; font-weight: 800;">Advertising Partners &amp; Cookies</h2>
        <p style="margin-bottom: 16px;">Third-party advertising partners, including Google AdSense, may use cookies or web beacons to serve relevant advertisements. You can manage or opt out of personalized ads anytime via Google Ads Settings.</p>
      </div>
    </article>
  `;
  ensureDir(path.join(DIST_DIR, 'privacy-policy'));
  fs.writeFileSync(path.join(DIST_DIR, 'privacy-policy', 'index.html'), layout('Privacy Policy', privacyContent, {
    canonical: `${SITE_URL}/privacy-policy/`,
    description: "Privacy policy for ViralMia.me explaining analytics, cookies, and data protection practices.",
    schemas: [{ "@context": "https://schema.org", "@type": "WebPage", "name": `Privacy Policy - ${SITE_NAME}`, "url": `${SITE_URL}/privacy-policy/` }]
  }));

  const termsContent = `
    <article class="article-wrap">
      <header class="article-header">
        <div class="hero-tag">Legal</div>
        <h1>Terms of Service</h1>
        <p style="color: var(--text-muted);">Last Updated: November 2026</p>
      </header>
      <div style="font-size: 16px; line-height: 1.85; color: var(--text);">
        <p style="margin-bottom: 16px;">By accessing and using ViralMia.me, you agree to comply with these terms of use.</p>
        <h2 style="font-size: 22px; margin: 24px 0 12px; font-weight: 800;">Recipe &amp; Nutritional Disclaimer</h2>
        <p style="margin-bottom: 16px;">All recipes, cooking times, and nutritional estimates on ViralMia.me are provided for informational purposes only and are calculated using standard US grocery averages. Always verify allergens and safe internal cooking temperatures.</p>
      </div>
    </article>
  `;
  ensureDir(path.join(DIST_DIR, 'terms'));
  fs.writeFileSync(path.join(DIST_DIR, 'terms', 'index.html'), layout('Terms of Service', termsContent, {
    canonical: `${SITE_URL}/terms/`,
    description: "Terms of service and culinary disclaimer for ViralMia Kitchen.",
    schemas: [{ "@context": "https://schema.org", "@type": "WebPage", "name": `Terms of Service - ${SITE_NAME}`, "url": `${SITE_URL}/terms/` }]
  }));

  // Branded 404 Page for Cloudflare Pages
  const top3 = posts.slice(0, 3);
  const notFoundContent = `
    <article class="article-wrap" style="text-align: center; padding-top: 30px;">
      <div class="hero-tag" style="background: var(--primary-light); color: var(--primary);">404 • Recipe Not Found</div>
      <h1 style="font-size: 42px; margin: 14px 0;">Oops! That dish isn't in the oven.</h1>
      <p class="article-dek">The page you're looking for may have moved, but we've got plenty of 15-minute dinners ready right now.</p>
      <div class="action-buttons">
        <a href="/" class="btn-action btn-primary-action">Browse All Recipes &rarr;</a>
        <a href="/category/quick-dinners/" class="btn-action">🍝 Quick Dinners</a>
        <a href="/category/air-fryer-meals/" class="btn-action">🍗 Air Fryer</a>
      </div>
      ${top3.length ? `
        <div class="related-grid" style="text-align: left; margin-top: 40px;">
          ${top3.map(r => `
            <article class="post-card">
              <div class="card-img-wrap">
                <a href="/recipes/${r.slug}/">
                  <img class="post-card-img" src="${escapeAttr(cardImageUrl(r.heroImage))}" alt="${escapeAttr(r.title)}" loading="lazy">
                </a>
                <span class="card-badge">${r.category}</span>
              </div>
              <div class="post-card-body">
                <h4 class="post-card-title"><a href="/recipes/${r.slug}/">${r.title}</a></h4>
                <div class="card-footer" style="padding-top: 10px;">
                  <a href="/recipes/${r.slug}/" class="view-btn-arrow">Get Recipe &rarr;</a>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      ` : ''}
    </article>
  `;
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), layout('Page Not Found', notFoundContent, {
    canonical: `${SITE_URL}/404.html`,
    robots: 'noindex, follow',
    description: "Page not found on ViralMia Kitchen. Explore our 15-minute dinners and kitchen hacks."
  }));
}

// Generate Sitemap, RSS Feed, Robots.txt, BingSiteAuth, Cloudflare _redirects & _headers
function buildSeoFiles(posts, categories = []) {
  const today = new Date().toISOString().split('T')[0];

  const staticUrls = [
    { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${SITE_URL}/about/`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${SITE_URL}/contact/`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${SITE_URL}/privacy-policy/`, priority: '0.5', changefreq: 'yearly' },
    { loc: `${SITE_URL}/terms/`, priority: '0.5', changefreq: 'yearly' }
  ];

  const categoryUrls = categories.map(cat => ({
    loc: `${SITE_URL}/category/${slugify(cat)}/`,
    priority: '0.8',
    changefreq: 'daily'
  }));

  const postUrls = posts.map(p => ({
    loc: `${SITE_URL}/recipes/${p.slug}/`,
    lastmod: p.date,
    priority: '0.9',
    changefreq: 'weekly',
    image: p.heroImage,
    title: p.title
  }));

  const allUrls = [...staticUrls, ...categoryUrls, ...postUrls];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${allUrls.map(u => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod || today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${u.image ? `
    <image:image>
      <image:loc>${escapeXml(u.image)}</image:loc>
      <image:title>${escapeXml(u.title)}</image:title>
    </image:image>` : ''}
  </url>`).join('\n')}
</urlset>`;

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml);

  // RSS 2.0 Feed (Pinterest Auto-Publish, Flipboard & Google Discover)
  const rssItems = posts.slice(0, 25).map(p => {
    const pubDate = new Date(`${p.date}T12:00:00Z`).toUTCString();
    const link = `${SITE_URL}/recipes/${p.slug}/`;
    return `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(p.category)}</category>
      <description>${escapeXml(p.description)}</description>
      <enclosure url="${escapeXml(p.heroImage)}" type="image/jpeg" />
    </item>`;
  }).join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${SITE_URL}/</link>
    <description>${escapeXml(SITE_DESC)}</description>
    <language>en-us</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${rssItems}
  </channel>
</rss>`;
  fs.writeFileSync(path.join(DIST_DIR, 'feed.xml'), rssXml);

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt);

  const bingAuthXml = `<?xml version="1.0"?>
<users>
\t<user>10C2D4086B957B65F94D90B4447965A6</user>
</users>`;
  fs.writeFileSync(path.join(DIST_DIR, 'BingSiteAuth.xml'), bingAuthXml);

  // Google AdSense ads.txt (Authorized Digital Sellers)
  const adsTxt = `google.com, pub-9090955380596984, DIRECT, f08c47fec0942fa0
`;
  fs.writeFileSync(path.join(DIST_DIR, 'ads.txt'), adsTxt);

  // IndexNow Verification Key File (Instant indexing on Bing, Yahoo, DuckDuckGo & Yandex)
  const indexNowKey = '8f4c2e9a7b1d4063a5e8c2f19d3b704e';
  fs.writeFileSync(path.join(DIST_DIR, `${indexNowKey}.txt`), indexNowKey);

  // Cloudflare Pages _redirects
  const redirects = `/terms-of-service /terms/ 301
/terms-of-service/ /terms/ 301
/recipes/viral-air-fryer-apple%20cider-donuts /recipes/viral-air-fryer-apple-cider-donuts/ 301
/recipes/viral-air-fryer-apple%20cider-donuts/ /recipes/viral-air-fryer-apple-cider-donuts/ 301
`;
  fs.writeFileSync(path.join(DIST_DIR, '_redirects'), redirects);

  // Cloudflare Pages _headers (Edge Caching & Security for top Lighthouse/CWV scores)
  const headers = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Cache-Control: public, max-age=300, must-revalidate

/assets/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable

/sitemap.xml
  ! Cache-Control
  Cache-Control: public, max-age=3600

/feed.xml
  ! Cache-Control
  Cache-Control: public, max-age=3600
`;
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), headers);
}

// Main Build
function main() {
  console.log('🚀 Running Premium Editorial & US-SEO Build for Viral Mia...');
  ensureDir(DIST_DIR);

  const distRecipesDir = path.join(DIST_DIR, 'recipes');
  const distCategoryDir = path.join(DIST_DIR, 'category');
  if (fs.existsSync(distRecipesDir)) fs.rmSync(distRecipesDir, { recursive: true, force: true });
  if (fs.existsSync(distCategoryDir)) fs.rmSync(distCategoryDir, { recursive: true, force: true });

  const distAssets = path.join(DIST_DIR, 'assets');
  ensureDir(distAssets);
  const localAssets = path.join(__dirname, 'assets');
  if (fs.existsSync(localAssets)) {
    fs.cpSync(localAssets, distAssets, { recursive: true });
  }

  // Clean old hashed CSS/JS bundles and write current content-hashed assets
  for (const file of fs.readdirSync(distAssets)) {
    if (/^(styles|app)\.[a-f0-9]+\.(css|js)$/.test(file)) {
      fs.unlinkSync(path.join(distAssets, file));
    }
  }
  fs.writeFileSync(path.join(distAssets, `styles.${CSS_HASH}.css`), GLOBAL_CSS);
  fs.writeFileSync(path.join(distAssets, `app.${JS_HASH}.js`), GLOBAL_JS);

  const posts = getAllPosts();
  console.log(`Loaded ${posts.length} recipes.`);

  const categories = [...new Set(posts.map(p => p.category))];
  const allCategoryTabs = ['All', ...categories];

  // 1. Homepage
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), buildHomePage(posts, 'All', allCategoryTabs));

  // 2. Individual Recipe Pages
  posts.forEach(post => {
    const postDir = path.join(DIST_DIR, 'recipes', post.slug);
    ensureDir(postDir);
    fs.writeFileSync(path.join(postDir, 'index.html'), buildRecipePage(post, posts));
  });

  // 3. Category Pages
  categories.forEach(cat => {
    const catSlug = slugify(cat);
    const catPosts = cat === 'Air Fryer Meals' ? posts.filter(isAirFryerPost) : posts.filter(p => p.category === cat);
    const catDir = path.join(DIST_DIR, 'category', catSlug);
    ensureDir(catDir);
    fs.writeFileSync(path.join(catDir, 'index.html'), buildHomePage(catPosts, cat, allCategoryTabs));
  });

  // 4. Static & 404 Pages
  buildStaticPages(posts);

  // 5. Sitemap, RSS Feed, Robots, Redirects & Headers
  buildSeoFiles(posts, categories);

  console.log('✨ Premium Editorial Build Completed Successfully in /dist!');
}

main();
