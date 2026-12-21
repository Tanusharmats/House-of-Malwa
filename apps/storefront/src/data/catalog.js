// Demo catalogue. In production this comes from the Product, Category and Inventory services.
// Prices are placeholders in paise (₹1 = 100 paise).

export const categories = [
  { slug: 'classic', name: 'Classic' },
  { slug: 'spicy', name: 'Spicy' },
  { slug: 'gift', name: 'Gift boxes' },
]

const sizes = (p200, p500, p1000, stock = [40, 25, 12]) => [
  { sku: '200', label: '200 g', grams: 200, price: p200, mrp: Math.round(p200 * 1.1 / 100) * 100, stock: stock[0] },
  { sku: '500', label: '500 g', grams: 500, price: p500, mrp: Math.round(p500 * 1.1 / 100) * 100, stock: stock[1] },
  { sku: '1000', label: '1 kg', grams: 1000, price: p1000, mrp: Math.round(p1000 * 1.1 / 100) * 100, stock: stock[2] },
]

export const products = [
  {
    slug: 'classic-ratlami-sev',
    name: 'Classic Ratlami Sev',
    short: 'Clove, black pepper and besan. The way Ratlam has made it for generations.',
    category: 'classic',
    heat: 2,
    colour: '#e3a21a',
    accent: '#1f1a15',
    rating: 4.8,
    reviewsCount: 214,
    description:
      'Our signature sev, made in small batches with gram flour, ground clove and black pepper, and fried in groundnut oil. Crisp, peppery and a little warm at the end. Eat it from the pack, or scatter it over poha, bhel and sev tamatar.',
    ingredients: 'Gram flour (besan), groundnut oil, black pepper, clove, ajwain, salt, asafoetida.',
    allergens: 'Contains peanut (groundnut oil). Made in a facility that also handles wheat.',
    shelfLifeDays: 90,
    bestseller: true,
    variants: sizes(9000, 20000, 38000),
  },
  {
    slug: 'teekhi-ratlami-sev',
    name: 'Teekhi Ratlami Sev',
    short: 'Extra red chilli and pepper for those who like the heat.',
    category: 'spicy',
    heat: 4,
    colour: '#b3261e',
    accent: '#fbf6ea',
    rating: 4.7,
    reviewsCount: 156,
    description:
      'The classic recipe with a generous hand of Malwa red chilli. Thicker strands hold the masala, so every bite starts savoury and ends fiery.',
    ingredients: 'Gram flour (besan), groundnut oil, red chilli, black pepper, clove, salt, asafoetida.',
    allergens: 'Contains peanut (groundnut oil).',
    shelfLifeDays: 90,
    bestseller: true,
    variants: sizes(9500, 21000, 40000),
  },
  {
    slug: 'lehsun-sev',
    name: 'Lehsun Sev',
    short: 'Roasted garlic folded into the dough. Savoury and moreish.',
    category: 'spicy',
    heat: 3,
    colour: '#3f5b2a',
    accent: '#fbf6ea',
    rating: 4.6,
    reviewsCount: 98,
    description:
      'Fresh garlic paste kneaded into the besan before pressing. A favourite with evening chai and a strong pick for chaat.',
    ingredients: 'Gram flour (besan), groundnut oil, garlic, red chilli, black pepper, salt.',
    allergens: 'Contains peanut (groundnut oil).',
    shelfLifeDays: 75,
    variants: sizes(9500, 21000, 40000, [30, 0, 8]),
  },
  {
    slug: 'bareek-sev',
    name: 'Bareek Sev',
    short: 'Fine, light and mildly spiced. Made for topping.',
    category: 'classic',
    heat: 1,
    colour: '#f1d48a',
    accent: '#1f1a15',
    rating: 4.5,
    reviewsCount: 71,
    description:
      'Thin as thread and gently seasoned with ajwain and salt. The finishing touch for poha, sev puri and dahi chaat.',
    ingredients: 'Gram flour (besan), groundnut oil, ajwain, turmeric, salt.',
    allergens: 'Contains peanut (groundnut oil).',
    shelfLifeDays: 90,
    variants: sizes(8500, 19000, 36000),
  },
  {
    slug: 'malwa-tasting-box',
    name: 'Malwa Tasting Box',
    short: 'Four 200 g packs: Classic, Teekhi, Lehsun and Bareek, in a gift box.',
    category: 'gift',
    heat: 3,
    colour: '#c46a3a',
    accent: '#fbf6ea',
    rating: 4.9,
    reviewsCount: 42,
    description:
      'The whole range in one box, ready to gift for Diwali, weddings or anyone who misses home. Comes with a printed card for your message.',
    ingredients: 'See each pack.',
    allergens: 'Contains peanut (groundnut oil).',
    shelfLifeDays: 75,
    variants: [{ sku: 'box', label: '4 × 200 g', grams: 800, price: 34900, mrp: 39900, stock: 20 }],
  },
]

export const reviews = [
  { name: 'Priya S.', city: 'Pune', rating: 5, text: 'Tastes exactly like the sev my nani brought from Ratlam. The clove comes through properly.' },
  { name: 'Arjun M.', city: 'Bengaluru', rating: 5, text: 'Teekhi is properly teekhi. Arrived well packed and still crisp after a week.' },
  { name: 'Fatima K.', city: 'Indore', rating: 4, text: 'Good crunch, not oily. Ordering the 1 kg next time.' },
]

export const recipes = [
  {
    slug: 'indori-poha',
    title: 'Indori Poha',
    time: '20 min',
    serves: 2,
    uses: 'bareek-sev',
    blurb: 'Steamed flattened rice with fennel, jeeravan and a heavy shower of sev. Malwa breakfast in a plate.',
    ingredients: ['2 cups thick poha', '1 onion, chopped', '1 tsp fennel seeds', '1 tsp jeeravan masala', 'Juice of half a lemon', 'Coriander leaves', 'A big handful of Bareek Sev'],
    steps: ['Rinse the poha and let it rest for 5 minutes.', 'Temper fennel and mustard seeds in oil, add onion and turmeric.', 'Fold in the poha with salt and sugar and steam, covered, for 4 minutes.', 'Finish with lemon, coriander, jeeravan and a generous heap of sev.'],
  },
  {
    slug: 'sev-tamatar',
    title: 'Sev Tamatar ki Sabzi',
    time: '25 min',
    serves: 3,
    uses: 'classic-ratlami-sev',
    blurb: 'A tangy tomato curry where the sev goes in last and soaks up the gravy.',
    ingredients: ['4 tomatoes, chopped', '1 onion', '1 tsp ginger-garlic paste', '1 tsp red chilli powder', '1 cup Classic Ratlami Sev'],
    steps: ['Sauté onion and ginger-garlic until golden.', 'Add tomatoes and spices and cook until soft.', 'Add a cup of water and simmer for 5 minutes.', 'Turn off the heat, stir in the sev and serve at once with roti.'],
  },
  {
    slug: 'ratlami-bhel',
    title: 'Ratlami Bhel',
    time: '10 min',
    serves: 2,
    uses: 'teekhi-ratlami-sev',
    blurb: 'Puffed rice, onion, tomato, chutneys and fiery Teekhi Sev, tossed just before eating.',
    ingredients: ['3 cups puffed rice', '1 onion and 1 tomato, chopped', 'Green and tamarind chutney', '1 boiled potato', 'Teekhi Ratlami Sev to taste'],
    steps: ['Toss puffed rice with potato, onion and tomato.', 'Add both chutneys and a pinch of chaat masala.', 'Top with Teekhi Sev and eat right away.'],
  },
]

export const stores = [
  { city: 'Ratlam', name: 'House of Malwa Kitchen', address: 'Chandni Chowk, Ratlam, MP', type: 'Flagship' },
  { city: 'Indore', name: 'Sarafa Snacks Corner', address: 'Sarafa Bazaar, Indore, MP', type: 'Stockist' },
  { city: 'Ujjain', name: 'Mahakal Namkeen Bhandar', address: 'Freeganj, Ujjain, MP', type: 'Stockist' },
  { city: 'Bhopal', name: 'New Market Dry Fruits', address: 'New Market, Bhopal, MP', type: 'Stockist' },
]

export const faqs = [
  { q: 'How long does the sev stay fresh?', a: 'Sealed packs keep for 75 to 90 days depending on the variety. The best-before date is printed on every pack. Once opened, store in an airtight jar and finish within two weeks.' },
  { q: 'Where do you deliver?', a: 'Across India. Orders ship from Ratlam within one working day and arrive in 2 to 6 days depending on your pincode.' },
  { q: 'How much is shipping?', a: 'Free on orders of ₹499 or more. Below that, shipping is ₹60.' },
  { q: 'Which payment methods do you accept?', a: 'UPI, cards, netbanking and wallets through our payment partner.' },
  { q: 'Is the sev vegetarian?', a: 'Yes. Every product is 100% vegetarian and made without onion-garlic except Lehsun Sev.' },
  { q: 'Can I track my order?', a: 'Yes. Use the Track order page with your order number and phone number. You will also get updates by SMS and email.' },
]

export const FREE_SHIPPING_PAISE = 49900
export const SHIPPING_PAISE = 6000
export const GST_RATE = 0.05 // namkeen: 5% from 22 Sep 2025; prices are GST-inclusive

export const getProduct = (slug) => products.find((p) => p.slug === slug)
