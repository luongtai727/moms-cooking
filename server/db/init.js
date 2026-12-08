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
      ['Grill Specialties (Iron)', 'iron-grill', 2, '🔥'],
      ['Bento Box (Iron Grill)', 'bento-box', 3, '🍱'],
      ['Seafood Boil (Cajun)', 'seafood-boil', 4, '🦐'],
      ['Wings', 'wings', 5, '🍗'],
      ['Fried Seafood', 'fried-baskets', 6, '🧺'],
      ['Yamy Special Iron Rice', 'special-rice', 7, '🍚'],
      ['Yamy Refreshers & Drinks', 'drinks', 8, '🥤'],
      ['Soup', 'soup', 9, '🥣'],
      ['Appetizers', 'appetizers', 10, '🥟'],
      ['Yamy Cajun Ramen Fusion', 'cajun-ramen', 11, '🍜'],
      ['Yamy Cajun Sandwich', 'cajun-sandwich', 12, '🥪'],
      ['Chicken Nuggets & Kids Meal', 'nuggets-kids', 13, '🐥'],
      ['Po\'Boy & Pasta', 'poboy', 14, '🥖'],
      ['Grilled Cajun Seafood', 'grilled-cajun-seafood', 15, '🐟'],
      ['Beignets', 'beignets', 16, '🥐'],
      ['Sides', 'sides', 17, '🥗'],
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
        'Boiled + Fried Seafood: 8 Boiled Shrimp combo, 1 pc Cajun Sausage, 2 pcs Fried Catfish, 5 Fried Shrimp, Fries, Hush Puppies, Coleslaw ($47.93 Value — Save $18.94)',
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
        'Choose any 3: Catfish, Shrimp, Oyster, Chicken Tenders, Cajun Pork Strips. Basket includes Fries, Hush Puppies & Coleslaw',
        40.99,
        '$40.99',
        'POPULAR',
        1,
        3,
        '[]',
      ],

      // Grill Specialties (Iron)
      [getCatId('iron-grill'), 'Chicken', 'Includes Mixed Vegetables + Choice of YAMY Special Rice or White Rice', 15.99, '$15.99', '', 0, 1, '[]'],
      [getCatId('iron-grill'), 'Shrimp', 'Includes Mixed Vegetables + Choice of YAMY Special Rice or White Rice', 16.99, '$16.99', 'BEST SELLER', 1, 2, '[]'],
      [getCatId('iron-grill'), 'Steak', 'Includes Mixed Vegetables + Choice of YAMY Special Rice or White Rice', 17.99, '$17.99', '', 0, 3, '[]'],
      [getCatId('iron-grill'), 'Yamy Grilled Fish', 'Seasoned fish grilled fresh and served sizzling on an iron plate with mixed vegetables and your choice of YAMY Special Rice or White Rice', 16.99, '$16.99', '', 0, 4, '[]'],
      [getCatId('iron-grill'), 'Grilled Vegetable', 'Broccoli, onion, zucchini and carrots grilled with house sauce', 11.99, '$11.99', '', 0, 5, '[]'],

      // Bento Box (Iron Grill)
      [getCatId('bento-box'), 'Chicken Bento', 'Includes Choice of YAMY Special Rice or White Rice, Mixed Vegetables, and Crispy Harumaki or Gyoza or Fruit', 18.99, '$18.99', 'BEST SELLER', 1, 1, JSON.stringify([{ label: 'Add Chicken', price: '+$4.99' }, { label: 'Add Shrimp', price: '+$5.99' }, { label: 'Add Steak', price: '+$6.99' }, { label: 'Add Salmon', price: '+$6.99' }])],
      [getCatId('bento-box'), 'Steak Bento', 'Includes Choice of YAMY Special Rice or White Rice, Mixed Vegetables, and Crispy Harumaki or Gyoza or Fruit', 21.99, '$21.99', '', 0, 2, '[]'],
      [getCatId('bento-box'), 'Shrimp Bento', 'Includes Choice of YAMY Special Rice or White Rice, Mixed Vegetables, and Crispy Harumaki or Gyoza or Fruit', 19.99, '$19.99', '', 0, 3, '[]'],
      [getCatId('bento-box'), 'Steak + Shrimp Bento', 'Includes Choice of YAMY Special Rice or White Rice, Mixed Vegetables, and Crispy Harumaki or Gyoza or Fruit', 22.99, '$22.99', '', 0, 4, '[]'],
      [getCatId('bento-box'), 'Yamy Fish Bento', 'Includes Choice of YAMY Special Rice or White Rice, Mixed Vegetables, and Crispy Harumaki or Gyoza or Fruit', 18.99, '$18.99', '', 0, 5, '[]'],

      // Seafood Boil (Cajun)
      [getCatId('seafood-boil'), 'Shrimp (8 pcs)', 'Choice of Garlic Butter or Extra Spicy Cajun. Combo includes Corn, Potato, Egg & Broccoli', 11.99, '$11.99', '', 1, 1, JSON.stringify([{ label: 'Combo', price: '$14.99' }])],
      [getCatId('seafood-boil'), 'Shrimp (16 pcs)', 'Choice of Garlic Butter or Extra Spicy Cajun. Combo includes Corn, Potato, Egg & Broccoli', 20.99, '$20.99', '', 1, 2, JSON.stringify([{ label: 'Combo', price: '$23.99' }])],
      [getCatId('seafood-boil'), 'Crawfish (1 lb)', 'Choice of Garlic Butter or Extra Spicy Cajun. Combo includes Corn, Potato, Egg & Broccoli', 12.99, '$12.99', '', 1, 3, JSON.stringify([{ label: 'Combo', price: '$15.99' }])],
      [getCatId('seafood-boil'), 'Snow Crab Cluster', 'Choice of Garlic Butter or Extra Spicy Cajun. Combo includes Corn, Potato, Egg & Broccoli', 22.99, '$22.99', '', 1, 4, JSON.stringify([{ label: 'Combo', price: '$26.99' }])],
      [getCatId('seafood-boil'), 'Black Mussels', 'Choice of Garlic Butter or Extra Spicy Cajun. Combo includes Corn, Potato, Egg & Broccoli', 11.99, '$11.99', 'BEST VALUE', 1, 5, JSON.stringify([{ label: 'Combo', price: '$14.99' }])],
      [getCatId('seafood-boil'), 'Shrimp + Crawfish + Snow Crab', 'Choice of Garlic Butter or Extra Spicy Cajun. Combo includes Corn, Potato, Egg & Broccoli', 42.99, '$42.99', '', 1, 6, JSON.stringify([{ label: 'Combo', price: '$45.99' }])],
      [getCatId('seafood-boil'), 'Snow Crab + Shrimp', 'Choice of Garlic Butter or Extra Spicy Cajun. Combo includes Corn, Potato, Egg & Broccoli', 31.99, '$31.99', '', 1, 7, JSON.stringify([{ label: 'Combo', price: '$34.99' }])],
      [getCatId('seafood-boil'), 'Mussels + Shrimp', 'Choice of Garlic Butter or Extra Spicy Cajun. Combo includes Corn, Potato, Egg & Broccoli', 22.99, '$22.99', '', 1, 8, JSON.stringify([{ label: 'Combo', price: '$25.99' }])],
      [getCatId('seafood-boil'), 'Seafood Boil Suggested Add-Ons', 'Customize your boil with extra sides and sauce', 1.50, 'From $1.00', '', 0, 9, JSON.stringify([{ label: 'Corn', price: '$1.50' }, { label: 'Potato', price: '$1.50' }, { label: 'Broccoli', price: '$1.99' }, { label: 'Cajun Garlic Butter Sauce', price: '$1.50' }, { label: 'Eggs Boiled (1)', price: '$1.00' }])],

      // Wings
      [getCatId('wings'), 'Chicken Wings (Only)', 'Choose your sauce: Honey Garlic, Buffalo, Lemon Pepper, Sweet Red Chili, Honey BBQ', 11.50, '$11.50', '', 0, 1, JSON.stringify([{ label: '7 Wings Only', price: '$11.50' }, { label: '10 Wings Only', price: '$15.99' }, { label: '15 Wings Only', price: '$22.99' }, { label: '20 Wings Only', price: '$29.99' }])],
      [getCatId('wings'), '7 Wings Combo', 'Includes Fries & Soda', 14.99, '$14.99', 'BEST VALUE', 0, 2, '[]'],
      [getCatId('wings'), '10 Wings Combo', 'Includes Fries & Soda', 18.99, '$18.99', '', 0, 3, '[]'],

      // Fried Seafood (fried-baskets)
      [getCatId('fried-baskets'), 'Fried Catfish', 'Only = Fried Seafood Only • Basket = Includes Fries + Hush Puppies + Coleslaw', 8.99, 'From $8.99', '', 0, 1, JSON.stringify([{ label: '2 pcs (Only / Basket)', price: '$8.99 / $11.99' }, { label: '3 pcs (Only / Basket)', price: '$11.99 / $14.99' }, { label: '4 pcs (Only / Basket)', price: '$14.99 / $17.99' }, { label: '5 pcs (Only / Basket)', price: '$17.99 / $20.99' }, { label: '6 pcs (Only / Basket)', price: '$20.99 / $23.99' }])],
      [getCatId('fried-baskets'), 'Fried Shrimp', 'Only = Fried Seafood Only • Basket = Includes Fries + Hush Puppies + Coleslaw', 8.99, 'From $8.99', '', 0, 2, JSON.stringify([{ label: '6 pcs (Only / Basket)', price: '$8.99 / $11.99' }, { label: '8 pcs (Only / Basket)', price: '$12.99 / $15.99' }, { label: '10 pcs (Only / Basket)', price: '$14.99 / $17.99' }, { label: '12 pcs (Only / Basket)', price: '$17.99 / $20.99' }, { label: '15 pcs (Only / Basket)', price: '$20.99 / $23.99' }])],
      [getCatId('fried-baskets'), 'Fried Oyster', 'Only = Fried Seafood Only • Basket = Includes Fries + Hush Puppies + Coleslaw', 8.99, 'From $8.99', '', 0, 3, JSON.stringify([{ label: '6 pcs (Only / Basket)', price: '$8.99 / $11.99' }, { label: '8 pcs (Only / Basket)', price: '$10.99 / $13.99' }, { label: '10 pcs (Only / Basket)', price: '$12.99 / $15.99' }])],
      [getCatId('fried-baskets'), 'Chicken Tenders', 'Only = Chicken Tenders Only • Basket = Includes Fries + Hush Puppies + Coleslaw', 8.99, 'From $8.99', '', 0, 4, JSON.stringify([{ label: '3 pcs (Only / Basket)', price: '$8.99 / $11.99' }, { label: '4 pcs (Only / Basket)', price: '$11.99 / $14.99' }, { label: '5 pcs (Only / Basket)', price: '$14.99 / $17.99' }])],
      [getCatId('fried-baskets'), 'Catfish + Shrimp Basket', '2 pcs Catfish + 5 pcs Shrimp with Fries, Hush Puppies & Coleslaw', 15.99, '$15.99', 'BEST SELLER', 1, 5, '[]'],
      [getCatId('fried-baskets'), 'Catfish + Shrimp + Oyster Basket', '2 pcs Catfish + 2 pcs Shrimp + 3 pcs Oysters with Fries, Hush Puppies & Coleslaw', 16.99, '$16.99', '', 0, 6, '[]'],

      // Yamy Special Iron Rice (special-rice)
      [getCatId('special-rice'), 'Yamy Special Iron Rice — Regular', 'Fresh fried rice with egg, onion, carrots and our signature house seasoning', 11.99, '$11.99', '', 0, 1, JSON.stringify([{ label: 'Add Chicken', price: '+$4.99' }, { label: 'Add Shrimp', price: '+$5.99' }, { label: 'Add Steak', price: '+$6.99' }])],
      [getCatId('special-rice'), 'Yamy Special Iron Rice — Large', 'Fresh fried rice with egg, onion, carrots and our signature house seasoning', 15.99, '$15.99', '', 0, 2, '[]'],
      [getCatId('special-rice'), 'Yamy Special Iron Rice — Party Tray', 'Fresh fried rice with egg, onion, carrots and our signature house seasoning — party tray', 24.99, '$24.99', '', 0, 3, '[]'],

      // Yamy Refreshers & Drinks
      [getCatId('drinks'), 'Mermaid Tears', 'Signature ocean refresher', 4.99, '$4.99', '', 0, 1, '[]'],
      [getCatId('drinks'), 'Tropical Lychee Fizz', 'Lychee, lemon, sparkling soda and strawberry popping boba', 4.99, '$4.99', '', 0, 2, '[]'],
      [getCatId('drinks'), 'Passion Fruit Boba Splash', 'Passion fruit, soda and passion fruit popping boba', 4.99, '$4.99', '', 0, 3, '[]'],
      [getCatId('drinks'), 'Strawberry Sunset Soda', 'Strawberry puree, lemon, soda and strawberry boba', 4.99, '$4.99', '', 0, 4, '[]'],
      [getCatId('drinks'), 'Peach Paradise Fizz', 'Peach, lemon and sparkling soda', 4.99, '$4.99', '', 0, 5, '[]'],
      [getCatId('drinks'), 'Yamy Pink Love Soda', 'Peach, lychee, grenadine, soda and strawberry boba', 5.49, '$5.49', 'BEST VALUE', 0, 6, '[]'],
      [getCatId('drinks'), 'Shirley Temple', 'Lemon-lime soda with grenadine and cherries', 4.99, '$4.99', '', 0, 7, '[]'],
      [getCatId('drinks'), 'Paradise Jelly Tea', 'Refreshing tea with sweet Paradise jelly, served over ice for a light, fruity, and refreshing drink', 4.99, '$4.99', '', 0, 8, '[]'],
      [getCatId('drinks'), 'Iced Tea (Free Refills)', 'Fresh brewed iced tea with free refills', 1.99, '$1.99', '', 0, 9, '[]'],
      [getCatId('drinks'), 'Soda (Free Refills)', 'Choose: Coke, Diet Coke, Sprite, Dr Pepper, Orange Fanta, Lemonade', 1.99, '$1.99', '', 0, 10, '[]'],
      [getCatId('drinks'), 'Bottled & Canned Drinks', 'Assorted bottled and canned drinks', 2.99, '$2.99', '', 0, 11, '[]'],

      // Soup
      [getCatId('soup'), 'Clear Soup', 'Light savory broth with mushrooms and green onions', 2.50, '$2.50', '', 0, 1, '[]'],
      [getCatId('soup'), 'Miso Soup', 'Traditional soybean broth with tofu, seaweed and green onion', 2.75, '$2.75', '', 0, 2, '[]'],

      // Appetizers
      [getCatId('appetizers'), 'Harumaki (3 pcs)', 'Crispy Japanese vegetable spring rolls', 5.95, '$5.95', '', 0, 1, '[]'],
      [getCatId('appetizers'), 'Gyoza (5 pcs)', 'Pan-fried pork dumplings served with dipping sauce', 6.99, '$6.99', '', 0, 2, '[]'],
      [getCatId('appetizers'), 'Boudin Balls (3 pcs)', 'Crispy Cajun boudin rice balls', 7.99, '$7.99', '', 0, 3, JSON.stringify([{ label: '6 pcs', price: '$12.99' }])],
      [getCatId('appetizers'), 'Cajun Boiled Eggs (3 pcs)', 'Hard-boiled eggs tossed in our signature Cajun butter sauce', 2.99, '$2.99', '', 0, 4, JSON.stringify([{ label: '5 pcs', price: '$4.99' }])],

      // Yamy Cajun Ramen Fusion
      [getCatId('cajun-ramen'), 'Ramen — Regular', 'Chef\'s Special • Made Fresh Daily: Cajun Garlic Butter, Ramen, Egg, Corn & Broccoli', 6.99, '$6.99', '', 0, 1, '[]'],
      [getCatId('cajun-ramen'), 'Ramen — Chicken', 'Chef\'s Special • Made Fresh Daily: Cajun Garlic Butter, Ramen, Egg, Corn & Broccoli', 9.99, '$9.99', '', 0, 2, '[]'],
      [getCatId('cajun-ramen'), 'Ramen — Sausage', 'Chef\'s Special • Made Fresh Daily: Cajun Garlic Butter, Ramen, Egg, Corn & Broccoli', 9.99, '$9.99', '', 0, 3, '[]'],
      [getCatId('cajun-ramen'), 'Ramen — Shrimp', 'Chef\'s Special • Made Fresh Daily: Cajun Garlic Butter, Ramen, Egg, Corn & Broccoli', 10.99, '$10.99', '', 0, 4, '[]'],
      [getCatId('cajun-ramen'), 'Ramen — Seafood', 'Chef\'s Special • Made Fresh Daily: Cajun Garlic Butter, Ramen, Egg, Corn & Broccoli', 13.99, '$13.99', 'BEST VALUE', 0, 5, '[]'],

      // Yamy Cajun Sandwich
      [getCatId('cajun-sandwich'), 'Yamy Cajun Sandwich (1 PC)', 'Choose Your Protein: Catfish, Shrimp, or Chicken. Meal includes Fries + Drink', 4.99, '$4.99', '', 0, 1, JSON.stringify([{ label: '+ Fries', price: '$6.99' }, { label: 'Meal (Fries + Drink)', price: '$7.99' }])],
      [getCatId('cajun-sandwich'), 'Yamy Cajun Sandwich (2 PCS)', 'Choose Your Protein: Catfish, Shrimp, or Chicken. Meal includes Fries + Drink', 7.99, '$7.99', 'BEST VALUE', 0, 2, JSON.stringify([{ label: '+ Fries', price: '$9.99' }, { label: 'Meal (Fries + Drink)', price: '$10.99' }])],

      // Chicken Nuggets & Kids Meal
      [getCatId('nuggets-kids'), '10 pcs Nuggets', 'Made with 100% White Meat Chicken', 6.99, '$6.99', '', 0, 1, '[]'],
      [getCatId('nuggets-kids'), '10 pcs Nuggets Combo', 'Includes Fries & Soda', 9.99, '$9.99', '', 0, 2, '[]'],
      [getCatId('nuggets-kids'), 'Kids Nuggets Meal', 'Includes 6 pcs Nuggets, Fries & Kids Drink', 6.99, '$6.99', '', 0, 3, '[]'],

      // Po'Boy & Pasta
      [getCatId('poboy'), 'Shrimp Pasta Bowl', 'Creamy pasta with sautéed shrimp and Cajun seasoning. Includes Egg, Potato & Broccoli', 12.99, '$12.99', '', 0, 1, JSON.stringify([{ label: 'Extra Shrimp (5 pcs)', price: '$4.99' }, { label: 'Extra Chicken (4 oz)', price: '$3.99' }, { label: 'Extra Black Mussels (1/2 lb)', price: '$4.99' }, { label: 'Extra Cajun Sausage (1 pc)', price: '$3.99' }])],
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

      // Beignets
      [getCatId('beignets'), 'Beignets (3 pcs)', 'Hot French-style pastries dusted with powdered sugar. Add Dipping Sauce (+$0.50): Chocolate, Strawberry, Honey', 5.99, '$5.99', '', 0, 1, JSON.stringify([{ label: '6 pcs', price: '$9.99' }, { label: '9 pcs', price: '$13.99' }, { label: 'Dipping Sauce (Chocolate / Strawberry / Honey)', price: '+$0.50' }])],

      // Sides
      [getCatId('sides'), 'Hush Puppies (10)', 'Golden fried hush puppies', 5.99, '$5.99', '', 0, 1, '[]'],
      [getCatId('sides'), 'Coleslaw', 'Fresh creamy coleslaw', 0.99, '$0.99', '', 0, 2, '[]'],
      [getCatId('sides'), 'Fries Small', 'Crispy golden french fries (Small)', 3.99, '$3.99', '', 0, 3, '[]'],
      [getCatId('sides'), 'Fries Large', 'Crispy golden french fries (Large)', 5.99, '$5.99', '', 0, 4, '[]'],
      [getCatId('sides'), 'Extra Sauce', 'Side dipping sauce', 0.50, '$0.50', '', 0, 5, '[]'],
      [getCatId('sides'), 'Side Yamy Special Rice', 'Side portion of our signature fried rice', 4.50, '$4.50', '', 0, 6, '[]'],
      [getCatId('sides'), 'Side White Rice', 'Side portion of steamed white rice', 2.50, '$2.50', '', 0, 7, '[]'],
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
