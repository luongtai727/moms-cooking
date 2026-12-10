const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.sqlite');

function initializeDatabase() {
  const db = new Database(DB_PATH);

  // Enable WAL mode for better performance
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      display_order INTEGER DEFAULT 0,
      icon TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      price REAL,
      price_label TEXT DEFAULT '',
      image TEXT DEFAULT '',
      badge TEXT DEFAULT '',
      is_featured INTEGER DEFAULT 0,
      is_available INTEGER DEFAULT 1,
      display_order INTEGER DEFAULT 0,
      extras TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS gallery_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      caption TEXT DEFAULT '',
      category TEXT DEFAULT '',
      display_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed admin user
  const adminExists = db.prepare('SELECT id FROM admin_users WHERE username = ?').get('admin');
  if (!adminExists) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO admin_users (username, password) VALUES (?, ?)').run('admin', hashedPassword);
    console.log('✅ Default admin user created (admin/admin123)');
  }

  // Seed categories
  const catCount = db.prepare('SELECT COUNT(*) as count FROM categories').get();
  if (catCount.count === 0) {
    const insertCat = db.prepare('INSERT INTO categories (name, slug, display_order, icon) VALUES (?, ?, ?, ?)');
    const categories = [
      ['Yamy Seafood Experience & Feasts', 'house-favorites', 1, '⭐'],
      ['Hibachi', 'iron-grill', 2, '🔥'],
      ['Bento Box', 'bento-box', 3, '🍱'],
      ['Yamy Signature Sizzling Plates', 'sizzling-plates', 4, '🍳'],
      ['Seafood Boil (Cajun)', 'seafood-boil', 5, '🦐'],
      ['Fried Seafood', 'fried-baskets', 6, '🧺'],
      ['Yamy Special Rice', 'special-rice', 7, '🍚'],
      ['Yamy Refreshers, Milk Tea & Drinks', 'drinks', 8, '🥤'],
      ['Soup', 'soup', 9, '🥣'],
      ['Appetizers', 'appetizers', 10, '🥟'],
      ['Yamy Cajun Ramen Fusion', 'cajun-ramen', 11, '🍜'],
      ['Sweet Treats', 'sweet-treats', 12, '🥐'],
      ['Chicken Nuggets & Kids Meal', 'nuggets-kids', 13, '🐥'],
      ['Po\'Boy & Pasta', 'poboy', 14, '🥖'],
      ['Grilled Cajun Seafood', 'grilled-cajun-seafood', 15, '🐟'],
      ['Sides & Extra Size Order', 'sides', 16, '🥗'],
    ];
    const insertMany = db.transaction((cats) => {
      for (const c of cats) insertCat.run(...c);
    });
    insertMany(categories);
    console.log('✅ Categories seeded');
  }

  // Seed menu items
  const itemCount = db.prepare('SELECT COUNT(*) as count FROM menu_items').get();
  if (itemCount.count === 0) {
    const insertItem = db.prepare(`
      INSERT INTO menu_items (category_id, name, description, price, price_label, badge, is_featured, display_order, extras)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const getCatId = (slug) => {
      const row = db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug);
      return row ? row.id : 1;
    };

    const items = [
      // Yamy Seafood Experience & Feasts (house-favorites)
      [
        getCatId('house-favorites'),
        'Yamy Seafood Experience',
        'Boiled + Fried Seafood: 8 Boiled Shrimp Combo, 1 pc Cajun Sausage, 2 pcs Fried Catfish, 5 Fried Shrimp, Fries, Hush Puppies, Coleslaw ($47.93 Value — Only $28.99)',
        28.99,
        '$28.99',
        'SIGNATURE',
        1,
        1,
        '[]',
      ],
      [
        getCatId('house-favorites'),
        'Family Seafood Feast',
        'Perfect for 4 Adults. Includes: 2 Snow Crab Clusters, 3 lb Crawfish, 3 lb Black Mussels, 24 Shrimp, 4 Classic Sides',
        127.99,
        '$127.99',
        'BEST VALUE',
        1,
        2,
        '[]',
      ],
      [
        getCatId('house-favorites'),
        'Fried Sampler',
        'Choose any 3: Catfish, Shrimp, Oyster, Chicken Tenders. Basket includes: Fries, Hush Puppies, Coleslaw',
        40.99,
        '$40.99',
        'POPULAR',
        1,
        3,
        '[]',
      ],

      // Hibachi (iron-grill)
      [getCatId('iron-grill'), 'Hibachi Vegetable', 'Fresh vegetables grilled with our house sauce. Includes mixed vegetables and your choice of YAMY Special Rice or White Rice', 11.99, '$11.99', '', 0, 1, '[]'],
      [getCatId('iron-grill'), 'Hibachi Chicken', 'All entrées include mixed vegetables and your choice of YAMY Special Rice or White Rice', 15.99, '$15.99', '', 0, 2, '[]'],
      [getCatId('iron-grill'), 'Hibachi Shrimp', 'All entrées include mixed vegetables and your choice of YAMY Special Rice or White Rice', 16.99, '$16.99', 'BEST VALUE', 1, 3, '[]'],
      [getCatId('iron-grill'), 'Hibachi Grilled Fish', 'All entrées include mixed vegetables and your choice of YAMY Special Rice or White Rice', 16.99, '$16.99', '', 0, 4, '[]'],
      [getCatId('iron-grill'), 'Hibachi Steak', 'All entrées include mixed vegetables and your choice of YAMY Special Rice or White Rice', 17.99, '$17.99', '', 0, 5, '[]'],

      // Bento Box
      [getCatId('bento-box'), 'Chicken Bento', 'Includes Choice of YAMY Special Rice or White Rice, Mixed Vegetables, and Crispy Harumaki or Gyoza or Fruit', 18.99, '$18.99', 'BEST SELLER', 1, 1, JSON.stringify([{ label: 'Add Chicken', price: '+$4.99' }, { label: 'Add Shrimp', price: '+$5.99' }, { label: 'Add Steak', price: '+$6.99' }])],
      [getCatId('bento-box'), 'Steak Bento', 'Includes Choice of YAMY Special Rice or White Rice, Mixed Vegetables, and Crispy Harumaki or Gyoza or Fruit', 21.99, '$21.99', '', 0, 2, '[]'],
      [getCatId('bento-box'), 'Shrimp Bento', 'Includes Choice of YAMY Special Rice or White Rice, Mixed Vegetables, and Crispy Harumaki or Gyoza or Fruit', 19.99, '$19.99', '', 0, 3, '[]'],
      [getCatId('bento-box'), 'Steak + Shrimp Bento', 'Includes Choice of YAMY Special Rice or White Rice, Mixed Vegetables, and Crispy Harumaki or Gyoza or Fruit', 22.99, '$22.99', '', 0, 4, '[]'],
      [getCatId('bento-box'), 'Yamy Fish Bento', 'Includes Choice of YAMY Special Rice or White Rice, Mixed Vegetables, and Crispy Harumaki or Gyoza or Fruit', 18.99, '$18.99', '', 0, 5, '[]'],

      // Yamy Signature Sizzling Plates (Dine-in Only)
      [getCatId('sizzling-plates'), 'Sizzling Shrimp', 'Dine-in only. Served hot on a sizzling plate with Garlic Butter Sauce, Two Fried Eggs, Onions & Bell Peppers + Choice of French Fries or Steamed Rice', 17.99, '$17.99', 'SIGNATURE', 1, 1, '[]'],
      [getCatId('sizzling-plates'), 'YAMY Signature Sizzling Steak', 'Dine-in only. Served hot on a sizzling plate with Garlic Butter Sauce, Two Fried Eggs, Onions & Bell Peppers + Choice of French Fries or Steamed Rice', 20.99, '$20.99', 'SIGNATURE', 1, 2, '[]'],
      [getCatId('sizzling-plates'), 'Chicken & Shrimp (Sizzling Combo)', 'Special Combo Price • Dine-in only. Served with Garlic Butter Sauce, Two Fried Eggs, Onions & Bell Peppers + Choice of French Fries or Steamed Rice', 18.88, '$18.88', 'BEST VALUE', 1, 3, '[]'],
      [getCatId('sizzling-plates'), 'Fish & Shrimp (Sizzling Combo)', 'Special Combo Price • Dine-in only. Served with Garlic Butter Sauce, Two Fried Eggs, Onions & Bell Peppers + Choice of French Fries or Steamed Rice', 18.88, '$18.88', 'BEST VALUE', 1, 4, '[]'],

      // Seafood Boil (Cajun)
      [getCatId('seafood-boil'), 'Shrimp (8 pcs)', 'Choice of Garlic Butter or Cajun. Combo includes Corn, Potato, Egg & Broccoli', 11.99, '$11.99', '', 1, 1, JSON.stringify([{ label: 'Combo', price: '$14.99' }])],
      [getCatId('seafood-boil'), 'Shrimp (16 pcs)', 'Choice of Garlic Butter or Cajun. Combo includes Corn, Potato, Egg & Broccoli', 20.99, '$20.99', '', 1, 2, JSON.stringify([{ label: 'Combo', price: '$23.99' }])],
      [getCatId('seafood-boil'), 'Crawfish (1 lb)', 'Choice of Garlic Butter or Cajun. Combo includes Corn, Potato, Egg & Broccoli', 12.99, '$12.99', '', 1, 3, JSON.stringify([{ label: 'Combo', price: '$15.99' }])],
      [getCatId('seafood-boil'), 'Snow Crab Cluster', 'Choice of Garlic Butter or Cajun. Combo includes Corn, Potato, Egg & Broccoli', 22.99, '$22.99', '', 1, 4, JSON.stringify([{ label: 'Combo', price: '$26.99' }])],
      [getCatId('seafood-boil'), 'Black Mussels', 'Choice of Garlic Butter or Cajun. Combo includes Corn, Potato, Egg & Broccoli', 11.99, '$11.99', 'BEST VALUE', 1, 5, JSON.stringify([{ label: 'Combo', price: '$14.99' }])],
      [getCatId('seafood-boil'), 'Shrimp + Crawfish', 'Choice of Garlic Butter or Cajun. Combo includes Corn, Potato, Egg & Broccoli', 42.99, '$42.99', '', 1, 6, JSON.stringify([{ label: 'Combo', price: '$45.99' }])],
      [getCatId('seafood-boil'), 'Snow Crab + Shrimp', 'Choice of Garlic Butter or Cajun. Combo includes Corn, Potato, Egg & Broccoli', 31.99, '$31.99', '', 1, 7, JSON.stringify([{ label: 'Combo', price: '$34.99' }])],
      [getCatId('seafood-boil'), 'Mussels + Shrimp', 'Choice of Garlic Butter or Cajun. Combo includes Corn, Potato, Egg & Broccoli', 22.99, '$22.99', '', 1, 8, JSON.stringify([{ label: 'Combo', price: '$25.99' }])],
      [getCatId('seafood-boil'), 'Seafood Boil Suggested Add-Ons', 'Customize your boil with extra sides and sauce', 1.50, 'From $1.00', '', 0, 9, JSON.stringify([{ label: 'Corn', price: '$1.50' }, { label: 'Potato', price: '$1.50' }, { label: 'Broccoli', price: '$1.99' }, { label: 'Cajun Garlic Butter Sauce', price: '$1.50' }, { label: 'Eggs boiled (1)', price: '$1.00' }, { label: 'Steamed Rice (NEW)', price: '$2.50' }])],

      // Fried Seafood (fried-baskets)
      [getCatId('fried-baskets'), 'Fried Catfish', 'Only = Fried Seafood Only • Basket = Includes Fries + Hush Puppies + Coleslaw', 8.99, 'From $8.99', '', 0, 1, JSON.stringify([{ label: '2 pcs (Only / Basket)', price: '$8.99 / $11.99' }, { label: '3 pcs (Only / Basket)', price: '$11.99 / $14.99' }, { label: '4 pcs (Only / Basket)', price: '$14.99 / $17.99' }, { label: '5 pcs (Only / Basket)', price: '$17.99 / $20.99' }, { label: '6 pcs (Only / Basket)', price: '$20.99 / $23.99' }])],
      [getCatId('fried-baskets'), 'Fried Shrimp', 'Only = Fried Seafood Only • Basket = Includes Fries + Hush Puppies + Coleslaw', 8.99, 'From $8.99', '', 0, 2, JSON.stringify([{ label: '6 pcs (Only / Basket)', price: '$8.99 / $11.99' }, { label: '8 pcs (Only / Basket)', price: '$12.99 / $15.99' }, { label: '10 pcs (Only / Basket)', price: '$14.99 / $17.99' }, { label: '12 pcs (Only / Basket)', price: '$17.99 / $20.99' }, { label: '15 pcs (Only / Basket)', price: '$20.99 / $23.99' }])],
      [getCatId('fried-baskets'), 'Fried Oyster', 'Only = Fried Seafood Only • Basket = Includes Fries + Hush Puppies + Coleslaw', 8.99, 'From $8.99', '', 0, 3, JSON.stringify([{ label: '6 pcs (Only / Basket)', price: '$8.99 / $11.99' }, { label: '8 pcs (Only / Basket)', price: '$10.99 / $13.99' }, { label: '10 pcs (Only / Basket)', price: '$12.99 / $15.99' }])],
      [getCatId('fried-baskets'), 'Chicken Tenders', 'Only = Chicken Tenders Only • Basket = Includes Fries + Hush Puppies + Coleslaw', 8.99, 'From $8.99', '', 0, 4, JSON.stringify([{ label: '3 pcs (Only / Basket)', price: '$8.99 / $11.99' }, { label: '4 pcs (Only / Basket)', price: '$11.99 / $14.99' }, { label: '5 pcs (Only / Basket)', price: '$14.99 / $17.99' }])],
      [getCatId('fried-baskets'), 'Catfish + Shrimp Basket', '2 pcs Catfish + 5 pcs Shrimp with Fries, Hush Puppies & Coleslaw', 15.99, '$15.99', 'BEST SELLER', 1, 5, '[]'],
      [getCatId('fried-baskets'), 'Catfish + Shrimp + Oyster Basket', '2 pcs Catfish + 2 pcs Shrimp + 3 pcs Oysters with Fries, Hush Puppies & Coleslaw', 16.99, '$16.99', '', 0, 6, '[]'],

      // Yamy Special Rice (special-rice)
      [getCatId('special-rice'), 'Yamy Special Rice — Regular', 'Fresh fried rice with egg, onion, carrots and our signature house seasoning. You choose: Chicken or Shrimp', 11.99, '$11.99', '', 0, 1, '[]'],
      [getCatId('special-rice'), 'Yamy Special Rice — Large', 'Fresh fried rice with egg, onion, carrots and our signature house seasoning. You choose: Chicken or Shrimp', 15.99, '$15.99', '', 0, 2, '[]'],
      [getCatId('special-rice'), 'Yamy Special Rice — Party Tray', 'Fresh fried rice with egg, onion, carrots and our signature house seasoning. You choose: Chicken or Shrimp', 24.99, '$24.99', '', 0, 3, '[]'],

      // Yamy Refreshers, Milk Tea & Drinks
      [getCatId('drinks'), 'Tropical Lychee Fizz', 'Lychee, lemon & strawberry popping boba', 4.99, '$4.99', '', 0, 1, '[]'],
      [getCatId('drinks'), 'Passion Fruit Boba Splash', 'Passion fruit soda & popping boba', 4.99, '$4.99', '', 0, 2, '[]'],
      [getCatId('drinks'), 'Strawberry Sunset Soda', 'Strawberry puree & strawberry popping boba', 4.99, '$4.99', '', 0, 3, '[]'],
      [getCatId('drinks'), 'Peach Paradise Fizz', 'Peach, lemon & sparkling soda', 4.99, '$4.99', '', 0, 4, '[]'],
      [getCatId('drinks'), 'Shirley Temple', 'Lemon-lime soda, grenadine & cherries', 4.99, '$4.99', '', 0, 5, '[]'],
      [getCatId('drinks'), 'YAMY Pink Love Soda', 'Peach, lychee, grenadine & strawberry popping boba', 5.99, '$5.99', 'BEST VALUE', 0, 6, '[]'],
      [getCatId('drinks'), 'YAMY Milk Tea', 'Flavors: Lychee, Mango, Honeydew, Matcha, Strawberry, Taro • Add-on: Boba Fizz +$0.50', 4.99, '$4.99', 'BEST SELLER', 1, 7, JSON.stringify([{ label: 'Add Boba Fizz', price: '+$0.50' }])],
      [getCatId('drinks'), 'YAMY Vietnamese Iced Coffee', 'Rich brewed Vietnamese iced coffee', 4.99, '$4.99', '', 0, 8, '[]'],
      [getCatId('drinks'), 'Iced Tea (Free Refills)', 'Fresh brewed iced tea with free refills', 1.99, '$1.99', '', 0, 9, '[]'],
      [getCatId('drinks'), 'Soda (Free Refills)', 'Choose: Coke, Diet Coke, Sprite, Pibb, Coke Zero, Lemonade', 1.99, '$1.99', '', 0, 10, '[]'],
      [getCatId('drinks'), 'Bottled Drinks', 'Assorted bottled drinks', 2.99, '$2.99', '', 0, 11, '[]'],
      [getCatId('drinks'), 'Canned Drinks', 'Assorted canned drinks', 2.99, '$2.99', '', 0, 12, '[]'],

      // Soup
      [getCatId('soup'), 'Clear Soup', 'Light savory soup with mushrooms and green onions', 2.50, '$2.50', '', 0, 1, '[]'],
      [getCatId('soup'), 'Miso Soup', 'Traditional soybean broth with tofu, seaweed and green onion', 2.75, '$2.75', '', 0, 2, '[]'],

      // Appetizers
      [getCatId('appetizers'), 'Harumaki (3 pcs)', 'Crispy Japanese vegetable spring rolls', 5.55, '$5.55', '', 0, 1, '[]'],
      [getCatId('appetizers'), 'Gyoza (5 pcs)', 'Pan-fried pork dumplings with dipping sauce', 6.99, '$6.99', '', 0, 2, '[]'],
      [getCatId('appetizers'), 'Cajun Butter Eggs (3 pcs)', 'Hard-boiled eggs tossed in our signature Cajun butter sauce', 2.99, '$2.99', '', 0, 3, JSON.stringify([{ label: '5 pcs', price: '$4.99' }])],

      // Yamy Cajun Ramen Fusion
      [getCatId('cajun-ramen'), 'Regular Vegetable', 'Chef\'s Special • Made Fresh Daily: Cajun Garlic Butter, Ramen, Egg, Corn & Broccoli', 6.99, '$6.99', '', 0, 1, '[]'],
      [getCatId('cajun-ramen'), 'Chicken', 'Chef\'s Special • Made Fresh Daily: Cajun Garlic Butter, Ramen, Egg, Corn & Broccoli', 9.99, '$9.99', '', 0, 2, '[]'],
      [getCatId('cajun-ramen'), 'Sausage', 'Chef\'s Special • Made Fresh Daily: Cajun Garlic Butter, Ramen, Egg, Corn & Broccoli', 9.99, '$9.99', '', 0, 3, '[]'],
      [getCatId('cajun-ramen'), 'Shrimp', 'Chef\'s Special • Made Fresh Daily: Cajun Garlic Butter, Ramen, Egg, Corn & Broccoli', 10.99, '$10.99', '', 0, 4, '[]'],
      [getCatId('cajun-ramen'), 'Seafood', 'Chef\'s Special • Made Fresh Daily: Cajun Garlic Butter, Ramen, Egg, Corn & Broccoli', 13.99, '$13.99', 'BEST VALUE', 0, 5, '[]'],

      // Sweet Treats (Beignets + Golden Sweet Bao Buns)
      [getCatId('sweet-treats'), 'Beignets (3 pcs)', 'Warm French-style sweet pastries', 4.99, '$4.99', '', 0, 1, JSON.stringify([{ label: '6 pcs', price: '$7.99' }])],
      [getCatId('sweet-treats'), 'Golden Sweet Bao Buns (3 pcs)', 'Crispy golden sweet bao buns', 4.99, '$4.99', 'NEW', 0, 2, JSON.stringify([{ label: '5 pcs', price: '$7.99' }])],

      // Chicken Nuggets & Kids Meal
      [getCatId('nuggets-kids'), '10 pcs Nuggets', 'Made with 100% White Meat Chicken', 6.99, '$6.99', '', 0, 1, '[]'],
      [getCatId('nuggets-kids'), '10 pcs Nuggets Combo', 'Includes Fries & Soda', 9.99, '$9.99', '', 0, 2, '[]'],
      [getCatId('nuggets-kids'), 'Kids Nuggets Meal', 'Includes 6 pcs Nuggets, Fries & Kids Drink', 6.99, '$6.99', '', 0, 3, '[]'],

      // Po'Boy & Pasta
      [getCatId('poboy'), 'Shrimp Pasta Bowl', 'Creamy pasta with sautéed shrimp and Cajun seasoning. Includes Egg, Potato & Broccoli', 12.99, '$12.99', '', 0, 1, JSON.stringify([{ label: 'Extra Shrimp (5 pcs)', price: '$4.99' }, { label: 'Extra Chicken (4 oz)', price: '$4.99' }, { label: 'Extra Black Mussels (1/2 lb)', price: '$5.99' }, { label: 'Extra Cajun Sausage (1 pc)', price: '$2.99' }])],
      [getCatId('poboy'), 'Chicken Pasta Bowl', 'Creamy Cajun pasta bowl with chicken. Includes Egg, Potato & Broccoli', 12.99, '$12.99', 'BEST VALUE', 0, 2, '[]'],
      [getCatId('poboy'), 'Chicken & Shrimp Pasta Bowl', 'Creamy Cajun pasta bowl with chicken and shrimp. Includes Egg, Potato & Broccoli', 15.99, '$15.99', '', 0, 3, '[]'],
      [getCatId('poboy'), 'Black Mussels Pasta Bowl', 'Creamy Cajun pasta bowl with black mussels. Includes Egg, Potato & Broccoli', 12.99, '$12.99', '', 0, 4, '[]'],
      [getCatId('poboy'), 'Seafood Pasta Bowl', 'Shrimp & Black Mussels. Includes Egg, Potato & Broccoli', 17.99, '$17.99', '', 0, 5, '[]'],
      [getCatId('poboy'), 'Po\'Boy (Shrimp, Catfish, or Chicken)', 'Choice of Shrimp, Catfish, or Chicken', 8.99, '$8.99', 'BEST VALUE', 0, 6, JSON.stringify([{ label: 'Half Po\'Boy', price: '$8.99' }, { label: 'Half Po\'Boy + Fries', price: '$10.99' }, { label: 'Full Po\'Boy', price: '$10.99' }, { label: 'Full Po\'Boy + Fries', price: '$12.99' }])],

      // Grilled Cajun Seafood
      [getCatId('grilled-cajun-seafood'), 'Grilled Catfish (2 pcs)', 'All Include Side: Coleslaw, Hush Puppies & Steamed White Rice', 0, 'Ask Server', 'BEST VALUE', 0, 1, '[]'],
      [getCatId('grilled-cajun-seafood'), 'Grilled Shrimp (6 pcs)', 'All Include Side: Coleslaw, Hush Puppies & Steamed White Rice', 12.99, '$12.99', '', 0, 2, '[]'],
      [getCatId('grilled-cajun-seafood'), 'Grilled Shrimp (10 pcs)', 'All Include Side: Coleslaw, Hush Puppies & Steamed White Rice', 15.99, '$15.99', '', 0, 3, '[]'],
      [getCatId('grilled-cajun-seafood'), 'Grilled Catfish + Shrimp', 'All Include Side: Coleslaw, Hush Puppies & Steamed White Rice', 16.99, '$16.99', '', 0, 4, '[]'],

      // Sides & Extra Size Order
      [getCatId('sides'), 'Side Yamy Special Rice', 'Extra size order — signature Yamy special rice', 4.50, '$4.50', '', 0, 1, '[]'],
      [getCatId('sides'), 'Side White Rice', 'Extra size order — steamed white rice', 2.50, '$2.50', '', 0, 2, '[]'],
      [getCatId('sides'), 'Hush Puppies (10)', 'Golden fried hush puppies', 5.99, '$5.99', '', 0, 3, '[]'],
      [getCatId('sides'), 'Coleslaw', 'Fresh creamy coleslaw', 0.99, '$0.99', '', 0, 4, '[]'],
      [getCatId('sides'), 'Fries Small', 'Crispy golden french fries (Small)', 3.99, '$3.99', '', 0, 5, '[]'],
      [getCatId('sides'), 'Fries Large', 'Crispy golden french fries (Large)', 5.99, '$5.99', '', 0, 6, '[]'],
      [getCatId('sides'), 'Extra Sauce', 'Side dipping sauce', 0.50, '$0.50', '', 0, 7, '[]'],
    ];

    const insertMany = db.transaction((list) => {
      for (const item of list) insertItem.run(...item);
    });
    insertMany(items);
    console.log('✅ Menu items seeded');
  }

  return db;
}

module.exports = { initializeDatabase, DB_PATH };
