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
      ['House Favorites', 'house-favorites', 1, '⭐'],
      ['Iron Grill Specialties', 'iron-grill', 2, '🔥'],
      ['Bento Box', 'bento-box', 3, '🍱'],
      ['Seafood Boil', 'seafood-boil', 4, '🦐'],
      ['Wings', 'wings', 5, '🍗'],
      ['Fried Seafood Baskets', 'fried-baskets', 6, '🧺'],
      ['Mom\'s Special Rice', 'special-rice', 7, '🍚'],
      ['Drinks & Refreshers', 'drinks', 8, '🥤'],
      ['Soup', 'soup', 9, '🍜'],
      ['Appetizers', 'appetizers', 10, '🥟'],
      ['PoBoy', 'poboy', 11, '🥖'],
      ['Pasta', 'pasta', 12, '🍝'],
      ['Sides', 'sides', 13, '🥗'],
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
      // House Favorites
      [getCatId('house-favorites'), 'Date Night Combo', 'Iron Grilled Chicken or Shrimp, Large Mom\'s Special Rice, 6 Fried Shrimp, 6 Gyoza, 2 Drinks', 34.99, '$34.99', 'POPULAR', 1, 1, '[]'],
      [getCatId('house-favorites'), 'Family Feast', 'Perfect for the whole family. Includes a variety of our best dishes.', 84.99, '$84.99', '', 1, 2, '[]'],
      [getCatId('house-favorites'), 'Party Pack', 'Great for parties and gatherings. Feeds 8-10 people.', 149.99, '$149.99', '', 0, 3, '[]'],
      [getCatId('house-favorites'), 'Ultimate Crew Feast', 'The ultimate feast for large groups. Feeds 12-15 people.', 229.99, '$229.99', 'BEST VALUE', 0, 4, '[]'],

      // Iron Grill
      [getCatId('iron-grill'), 'Iron Grilled Chicken', 'Includes Mixed Vegetables + Choice of Rice', 16.99, '$16.99', '', 0, 1, '[]'],
      [getCatId('iron-grill'), 'Iron Grilled Shrimp', 'Includes Mixed Vegetables + Choice of Rice', 17.99, '$17.99', '', 0, 2, '[]'],
      [getCatId('iron-grill'), 'Iron Grilled Steak', 'Includes Mixed Vegetables + Choice of Rice', 18.99, '$18.99', '', 0, 3, '[]'],
      [getCatId('iron-grill'), 'Iron Grilled Salmon', 'Includes Mixed Vegetables + Choice of Rice', 18.99, '$18.99', '', 0, 4, '[]'],
      [getCatId('iron-grill'), 'Iron Grilled Veg', 'Includes Mixed Vegetables + Choice of Rice', 15.99, '$15.99', '', 0, 5, '[]'],

      // Bento Box
      [getCatId('bento-box'), 'Chicken Bento', 'Complete bento box with chicken, rice, salad, and sides', 20.99, '$20.99', '', 0, 1, '[]'],
      [getCatId('bento-box'), 'Steak Bento', 'Complete bento box with steak, rice, salad, and sides', 22.99, '$22.99', '', 0, 2, '[]'],
      [getCatId('bento-box'), 'Shrimp Bento', 'Complete bento box with shrimp, rice, salad, and sides', 21.99, '$21.99', '', 0, 3, '[]'],
      [getCatId('bento-box'), 'Steak + Shrimp Bento', 'Complete bento box with steak & shrimp, rice, salad, and sides', 24.99, '$24.99', 'POPULAR', 0, 4, '[]'],
      [getCatId('bento-box'), 'Salmon Bento', 'Complete bento box with salmon, rice, salad, and sides', 22.99, '$22.99', '', 0, 5, '[]'],

      // Seafood Boil
      [getCatId('seafood-boil'), 'Shrimp (8 pcs)', 'Fresh shrimp boiled with your choice of sauce and spice level', 11.99, '$11.99', '', 1, 1, JSON.stringify([{label:'16 pcs', price:'$20.99'}])],
      [getCatId('seafood-boil'), 'Crawfish (1 lb)', 'Fresh crawfish boiled with your choice of sauce and spice level', 11.99, '$11.99', '', 1, 2, '[]'],
      [getCatId('seafood-boil'), 'Snow Crab', 'Premium snow crab with your choice of sauce and spice level', 20.99, '$20.99', 'BEST SELLER', 1, 3, '[]'],
      [getCatId('seafood-boil'), 'Black Mussels', 'Fresh mussels boiled with your choice of sauce and spice level', 11.99, '$11.99', '', 1, 4, '[]'],
      [getCatId('seafood-boil'), 'Combo Special', 'Shrimp + Crawfish + Snow Crab', 42.99, '$42.99', 'BEST SELLER', 1, 5, '[]'],
      [getCatId('seafood-boil'), 'Family Combo', 'Large combo for the whole family', 125.99, '$125.99', 'BEST VALUE', 1, 6, '[]'],

      // Wings
      [getCatId('wings'), 'Chicken Wings (7 pcs)', 'Choose your sauce: Honey Garlic, Buffalo, Wet Lemon Pepper, Dry Lemon Pepper', 11.50, '$11.50', '', 0, 1, JSON.stringify([{label:'Honey Garlic'},{label:'Buffalo'},{label:'Wet Lemon Pepper'},{label:'Dry Lemon Pepper'}])],

      // Fried Baskets
      [getCatId('fried-baskets'), 'Catfish Basket', 'Golden fried catfish with fries and coleslaw', 11.99, '$11.99', '', 0, 1, '[]'],
      [getCatId('fried-baskets'), 'Shrimp Basket', 'Crispy fried shrimp with fries and coleslaw', 11.99, '$11.99', '', 0, 2, '[]'],
      [getCatId('fried-baskets'), 'Chicken Tender Basket', 'Tender chicken strips with fries and coleslaw', 11.99, '$11.99', '', 0, 3, '[]'],
      [getCatId('fried-baskets'), 'Oyster Basket', 'Fried oysters with fries and coleslaw', 11.99, '$11.99', '', 0, 4, '[]'],
      [getCatId('fried-baskets'), 'Fried Sampler', 'A sampler of all our fried favorites', 40.99, '$40.99', 'POPULAR', 0, 5, '[]'],

      // Special Rice
      [getCatId('special-rice'), 'Mom\'s Special Rice — Regular', 'Our signature fried rice', 12.99, '$12.99', '', 0, 1, '[]'],
      [getCatId('special-rice'), 'Mom\'s Special Rice — Large', 'Our signature fried rice — large portion', 16.99, '$16.99', '', 0, 2, '[]'],
      [getCatId('special-rice'), 'Mom\'s Special Rice — Tray', 'Our signature fried rice — tray size', 24.99, '$24.99', '', 0, 3, '[]'],
      [getCatId('special-rice'), 'Mom\'s Special Rice — Family Tray', 'Our signature fried rice — family tray', 39.99, '$39.99', 'BEST VALUE', 0, 4, '[]'],

      // Drinks
      [getCatId('drinks'), 'Tropical Lychee Fizz', 'Refreshing lychee soda with tropical twist', 4.99, '$4.99', '', 0, 1, '[]'],
      [getCatId('drinks'), 'Passion Fruit Boba Splash', 'Passion fruit drink with boba pearls', 4.99, '$4.99', '', 0, 2, '[]'],
      [getCatId('drinks'), 'Strawberry Sunset Soda', 'Sweet strawberry soda with sunset gradient', 4.99, '$4.99', '', 0, 3, '[]'],
      [getCatId('drinks'), 'Peach Paradise Fizz', 'Peachy fizzy drink with a tropical vibe', 4.99, '$4.99', '', 0, 4, '[]'],
      [getCatId('drinks'), 'Mom\'s Pink Love Soda', 'Our signature pink soda — made with love', 5.49, '$5.49', 'SIGNATURE', 0, 5, '[]'],
      [getCatId('drinks'), 'Shirley Temple', 'Classic Shirley Temple', 4.99, '$4.99', '', 0, 6, '[]'],

      // Soup
      [getCatId('soup'), 'Miso Soup', 'Traditional Japanese miso soup with tofu and seaweed', 3.99, '$3.99', '', 0, 1, '[]'],
      [getCatId('soup'), 'Seafood Soup', 'Rich seafood broth with mixed seafood', 8.99, '$8.99', '', 0, 2, '[]'],
      [getCatId('soup'), 'Tom Yum Soup', 'Spicy and sour Thai-style soup', 7.99, '$7.99', '', 0, 3, '[]'],

      // Appetizers
      [getCatId('appetizers'), 'Gyoza (6 pcs)', 'Pan-fried Japanese dumplings', 7.99, '$7.99', '', 0, 1, '[]'],
      [getCatId('appetizers'), 'Edamame', 'Steamed soybeans with sea salt', 5.99, '$5.99', '', 0, 2, '[]'],
      [getCatId('appetizers'), 'Fried Calamari', 'Crispy fried calamari with dipping sauce', 9.99, '$9.99', '', 0, 3, '[]'],
      [getCatId('appetizers'), 'Spring Rolls (4 pcs)', 'Crispy vegetable spring rolls', 6.99, '$6.99', '', 0, 4, '[]'],
      [getCatId('appetizers'), 'Crab Rangoon (6 pcs)', 'Cream cheese and crab filled wontons', 8.99, '$8.99', '', 0, 5, '[]'],

      // PoBoy
      [getCatId('poboy'), 'Shrimp PoBoy', 'Fried shrimp on French bread with lettuce, tomato, and remoulade', 12.99, '$12.99', '', 0, 1, '[]'],
      [getCatId('poboy'), 'Catfish PoBoy', 'Fried catfish on French bread with lettuce, tomato, and remoulade', 12.99, '$12.99', '', 0, 2, '[]'],
      [getCatId('poboy'), 'Oyster PoBoy', 'Fried oysters on French bread with lettuce, tomato, and remoulade', 13.99, '$13.99', '', 0, 3, '[]'],

      // Pasta
      [getCatId('pasta'), 'Cajun Shrimp Pasta', 'Creamy cajun pasta with sautéed shrimp', 15.99, '$15.99', '', 0, 1, '[]'],
      [getCatId('pasta'), 'Garlic Butter Salmon Pasta', 'Pasta with garlic butter salmon', 16.99, '$16.99', '', 0, 2, '[]'],
      [getCatId('pasta'), 'Chicken Alfredo', 'Classic chicken alfredo pasta', 14.99, '$14.99', '', 0, 3, '[]'],

      // Sides
      [getCatId('sides'), 'French Fries', 'Crispy golden french fries', 4.99, '$4.99', '', 0, 1, '[]'],
      [getCatId('sides'), 'Corn on the Cob', 'Buttered corn on the cob', 3.99, '$3.99', '', 0, 2, '[]'],
      [getCatId('sides'), 'Coleslaw', 'Fresh creamy coleslaw', 3.99, '$3.99', '', 0, 3, '[]'],
      [getCatId('sides'), 'Steamed Rice', 'White steamed rice', 2.99, '$2.99', '', 0, 4, '[]'],
      [getCatId('sides'), 'Fried Rice', 'Classic fried rice', 5.99, '$5.99', '', 0, 5, '[]'],
      [getCatId('sides'), 'Mixed Vegetables', 'Stir-fried mixed vegetables', 4.99, '$4.99', '', 0, 6, '[]'],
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
