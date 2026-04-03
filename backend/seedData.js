const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/user');
const Category = require('./models/category');
const Subcategory = require('./models/subcategory');
const Product = require('./models/product');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URL || 'mongodb://localhost:27017/product_voting');
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const sampleCategories = [
  {
    title: 'Electronics',
    description: 'Electronic devices and gadgets'
  },
  {
    title: 'Apparel',
    description: 'Clothing and fashion accessories'
  },
  {
    title: 'Beauty and Personal Care',
    description: 'Beauty products and personal care items'
  },
  {
    title: 'Food, Health',
    description: 'Food items, health supplements and wellness products'
  }
];

const sampleSubcategories = [
  // Electronics subcategories
  { title: 'Mobile Phones', description: 'Smartphones and mobile accessories', categoryId: null },
  { title: 'Laptops', description: 'Laptops and computers', categoryId: null },
  { title: 'TVs', description: 'Televisions and home entertainment', categoryId: null },
  { title: 'Cameras', description: 'Digital cameras and photography equipment', categoryId: null },
  
  // Apparel subcategories
  { title: "Men's Clothes", description: "Men's clothing and fashion", categoryId: null },
  { title: "Women's Clothes", description: "Women's clothing and fashion", categoryId: null },
  
  // Beauty and Personal Care subcategories
  { title: 'Makeup', description: 'Cosmetics and makeup products', categoryId: null },
  { title: 'Hair Products', description: 'Hair care and styling products', categoryId: null },
  
  // Food, Health subcategories
  { title: 'Supplements', description: 'Health and nutrition supplements', categoryId: null },
  { title: 'Oil', description: 'Cooking oils and health oils', categoryId: null }
];

const sampleUsers = [
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'user'
  },
  {
    name: 'Sarah Wilson',
    email: 'sarah@example.com',
    password: 'password123',
    role: 'user'
  },
  {
    name: 'Tech Corp',
    email: 'tech@company.com',
    password: 'password123',
    role: 'company',
    companyName: 'Tech Corp'
  },
  {
    name: 'Fashion Brand',
    email: 'fashion@company.com',
    password: 'password123',
    role: 'company',
    companyName: 'Fashion Brand'
  },
  {
    name: 'Food Company',
    email: 'food@company.com',
    password: 'password123',
    role: 'company',
    companyName: 'Food Company'
  },
  {
    name: 'Beauty Brand',
    email: 'beauty@company.com',
    password: 'password123',
    role: 'company',
    companyName: 'Beauty Brand'
  },
  {
    name: 'Sports Gear Co',
    email: 'sports@company.com',
    password: 'password123',
    role: 'company',
    companyName: 'Sports Gear Co'
  },
  {
    name: 'Auto Parts Ltd',
    email: 'auto@company.com',
    password: 'password123',
    role: 'company',
    companyName: 'Auto Parts Ltd'
  }
];

const sampleProducts = [
  {
    name: 'iPhone 15 Pro',
    description: 'Latest iPhone with titanium design, A17 Pro chip, and professional camera system.',
    targetMarket: 'Apple enthusiasts and professionals',
    launchDate: new Date('2024-12-01'),
    status: 'voting',
    features: ['Titanium Design', 'A17 Pro Chip', '48MP Camera', '5G'],
    images: ['https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'Mobile Phones'
  },
  {
    name: 'Samsung Galaxy S24',
    description: 'Premium Android smartphone with AI features and stunning display.',
    targetMarket: 'Android users and tech lovers',
    launchDate: new Date('2024-11-20'),
    status: 'voting',
    features: ['AI Features', '120Hz Display', '200MP Camera', 'S Pen'],
    images: ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'Mobile Phones'
  },
  {
    name: 'MacBook Pro M3',
    description: 'Powerful laptop with M3 chip, perfect for professionals and creators.',
    targetMarket: 'Professionals and content creators',
    launchDate: new Date('2024-11-15'),
    status: 'voting',
    features: ['M3 Chip', '18-hour Battery', 'Liquid Retina Display', '8GB RAM'],
    images: ['https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'Laptops'
  },
  {
    name: 'Gaming Laptop Pro',
    description: 'High-performance gaming laptop with RTX graphics and fast processor.',
    targetMarket: 'Gamers and content creators',
    launchDate: new Date('2024-11-15'),
    status: 'voting',
    features: ['RTX 4060', '16GB RAM', '1TB SSD', '144Hz Display'],
    images: ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'Laptops'
  },
  {
    name: 'Apple Watch Series 9',
    description: 'Advanced smartwatch with health monitoring and fitness tracking.',
    targetMarket: 'Fitness enthusiasts and tech users',
    launchDate: new Date('2024-10-15'),
    status: 'voting',
    features: ['Health Monitoring', 'GPS', 'Water Resistant', 'Always-On Display'],
    images: ['https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'Cameras'
  },
  {
    name: 'AirPods Pro 3',
    description: 'Wireless earbuds with active noise cancellation and spatial audio.',
    targetMarket: 'Music lovers and professionals',
    launchDate: new Date('2024-12-05'),
    status: 'voting',
    features: ['Active Noise Cancellation', 'Spatial Audio', 'Wireless Charging', '6-hour Battery'],
    images: ['https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'Mobile Phones'
  },
  {
    name: 'Premium Cotton T-Shirt',
    description: 'High-quality cotton t-shirt with modern design and comfortable fit.',
    targetMarket: 'Fashion-conscious consumers',
    launchDate: new Date('2024-10-20'),
    status: 'voting',
    features: ['100% Cotton', 'Modern Design', 'Comfortable Fit', 'Machine Washable'],
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop'],
    categoryTitle: 'Apparel',
    subcategoryTitle: "Men's Clothes"
  },
  {
    name: 'Designer Jeans',
    description: 'Stylish denim jeans with perfect fit and trendy design.',
    targetMarket: 'Fashion enthusiasts',
    launchDate: new Date('2024-11-10'),
    status: 'voting',
    features: ['Premium Denim', 'Perfect Fit', 'Trendy Design', 'Durable'],
    images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500&h=500&fit=crop'],
    categoryTitle: 'Apparel',
    subcategoryTitle: "Men's Clothes"
  },
  {
    name: 'Running Shoes Pro',
    description: 'Professional running shoes with advanced cushioning and support.',
    targetMarket: 'Runners and athletes',
    launchDate: new Date('2024-11-25'),
    status: 'voting',
    features: ['Advanced Cushioning', 'Breathable Material', 'Lightweight', 'Durable'],
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop'],
    categoryTitle: 'Apparel',
    subcategoryTitle: "Men's Clothes"
  },
  {
    name: 'Casual Sneakers',
    description: 'Comfortable sneakers perfect for everyday wear and casual outings.',
    targetMarket: 'Casual wearers',
    launchDate: new Date('2024-12-01'),
    status: 'voting',
    features: ['Comfortable', 'Stylish', 'Versatile', 'Easy to Clean'],
    images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&h=500&fit=crop'],
    categoryTitle: 'Apparel',
    subcategoryTitle: "Men's Clothes"
  },
  {
    name: 'Organic Protein Bars',
    description: 'Healthy protein bars made with organic ingredients and natural flavors.',
    targetMarket: 'Health-conscious consumers',
    launchDate: new Date('2024-11-30'),
    status: 'voting',
    features: ['Organic Ingredients', 'High Protein', 'Natural Flavors', 'No Preservatives'],
    images: ['https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&h=500&fit=crop'],
    categoryTitle: 'Food, Health',
    subcategoryTitle: 'Supplements'
  },
  {
    name: 'Gourmet Chocolates',
    description: 'Premium handcrafted chocolates with exotic flavors and ingredients.',
    targetMarket: 'Chocolate lovers and gift buyers',
    launchDate: new Date('2024-12-15'),
    status: 'voting',
    features: ['Handcrafted', 'Exotic Flavors', 'Premium Quality', 'Gift Packaging'],
    images: ['https://images.unsplash.com/photo-1511381939415-e44015466834?w=500&h=500&fit=crop'],
    categoryTitle: 'Food, Health',
    subcategoryTitle: 'Supplements'
  },
  {
    name: 'Cold Brew Coffee',
    description: 'Smooth cold brew coffee made from premium coffee beans.',
    targetMarket: 'Coffee enthusiasts',
    launchDate: new Date('2024-11-20'),
    status: 'voting',
    features: ['Premium Beans', 'Smooth Taste', 'Ready to Drink', 'No Sugar Added'],
    images: ['https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500&h=500&fit=crop'],
    categoryTitle: 'Food, Health',
    subcategoryTitle: 'Oil'
  },
  {
    name: 'Green Tea Blend',
    description: 'Antioxidant-rich green tea blend with natural herbs and flavors.',
    targetMarket: 'Health-conscious tea drinkers',
    launchDate: new Date('2024-12-01'),
    status: 'voting',
    features: ['Antioxidant Rich', 'Natural Herbs', 'Multiple Flavors', 'Health Benefits'],
    images: ['https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500&h=500&fit=crop'],
    categoryTitle: 'Food, Health',
    subcategoryTitle: 'Supplements'
  },
  {
    name: 'Smart Air Purifier',
    description: 'Intelligent air purifier with HEPA filter and smartphone control.',
    targetMarket: 'Health-conscious families',
    launchDate: new Date('2024-12-10'),
    status: 'voting',
    features: ['HEPA Filter', 'Smart Control', 'Quiet Operation', 'Energy Efficient'],
    images: ['https://images.unsplash.com/photo-1581578731548-c6a0c3f2f7be?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'TVs'
  },
  {
    name: 'Robot Vacuum Cleaner',
    description: 'Automatic vacuum cleaner with mapping technology and app control.',
    targetMarket: 'Busy professionals and families',
    launchDate: new Date('2024-11-15'),
    status: 'voting',
    features: ['Mapping Technology', 'App Control', 'Self-Charging', 'Deep Cleaning'],
    images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'TVs'
  },
  {
    name: 'Yoga Mat Pro',
    description: 'Premium yoga mat with excellent grip and cushioning for all yoga practices.',
    targetMarket: 'Yoga practitioners and fitness enthusiasts',
    launchDate: new Date('2024-11-25'),
    status: 'voting',
    features: ['Excellent Grip', 'Cushioning', 'Non-Slip', 'Easy to Clean'],
    images: ['https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500&h=500&fit=crop'],
    categoryTitle: 'Beauty and Personal Care',
    subcategoryTitle: 'Hair Products'
  },
  {
    name: 'Dumbbell Set',
    description: 'Adjustable dumbbell set for home workouts and strength training.',
    targetMarket: 'Fitness enthusiasts and home gym users',
    launchDate: new Date('2024-12-05'),
    status: 'voting',
    features: ['Adjustable Weight', 'Space Saving', 'Durable', 'Easy to Use'],
    images: ['https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&h=500&fit=crop'],
    categoryTitle: 'Beauty and Personal Care',
    subcategoryTitle: 'Hair Products'
  },
  {
    name: 'Anti-Aging Serum',
    description: 'Premium anti-aging serum with retinol and vitamin C for youthful skin.',
    targetMarket: 'Beauty-conscious consumers',
    launchDate: new Date('2024-11-30'),
    status: 'voting',
    features: ['Retinol Formula', 'Vitamin C', 'Anti-Aging', 'Dermatologist Tested'],
    images: ['https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=500&h=500&fit=crop'],
    categoryTitle: 'Beauty and Personal Care',
    subcategoryTitle: 'Makeup'
  },
  {
    name: 'Hair Growth Shampoo',
    description: 'Natural hair growth shampoo with biotin and essential oils.',
    targetMarket: 'People with hair concerns',
    launchDate: new Date('2024-12-01'),
    status: 'voting',
    features: ['Biotin Formula', 'Natural Ingredients', 'Hair Growth', 'Sulfate Free'],
    images: ['https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=500&h=500&fit=crop'],
    categoryTitle: 'Beauty and Personal Care',
    subcategoryTitle: 'Hair Products'
  },
  {
    name: 'Car Phone Mount',
    description: 'Magnetic car phone mount with wireless charging and adjustable angle.',
    targetMarket: 'Car owners and commuters',
    launchDate: new Date('2024-11-20'),
    status: 'voting',
    features: ['Magnetic Mount', 'Wireless Charging', 'Adjustable', 'Easy Installation'],
    images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'Mobile Phones'
  },
  {
    name: 'Bike Helmet Pro',
    description: 'Safety bike helmet with MIPS technology and ventilation system.',
    targetMarket: 'Cyclists and bike enthusiasts',
    launchDate: new Date('2024-12-10'),
    status: 'voting',
    features: ['MIPS Technology', 'Ventilation', 'Lightweight', 'Safety Certified'],
    images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop'],
    categoryTitle: 'Apparel',
    subcategoryTitle: "Men's Clothes"
  },
  {
    name: 'Programming Course',
    description: 'Complete web development course with hands-on projects and certification.',
    targetMarket: 'Aspiring developers and students',
    launchDate: new Date('2024-12-01'),
    status: 'voting',
    features: ['Hands-on Projects', 'Certification', 'Lifetime Access', 'Mentor Support'],
    images: ['https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'Laptops'
  },
  {
    name: 'Business Strategy Book',
    description: 'Comprehensive guide to business strategy and entrepreneurship.',
    targetMarket: 'Entrepreneurs and business professionals',
    launchDate: new Date('2024-11-15'),
    status: 'voting',
    features: ['Expert Insights', 'Case Studies', 'Practical Tips', 'E-book Available'],
    images: ['https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500&h=500&fit=crop'],
    categoryTitle: 'Electronics',
    subcategoryTitle: 'Laptops'
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Category.deleteMany({});
    await Subcategory.deleteMany({});
    await Product.deleteMany({});

    console.log('Cleared existing data');

    const categories = await Category.insertMany(sampleCategories);
    console.log('Created categories:', categories.length);

    const subcategories = [];
    // Map subcategories to categories in order
    const subcategoryMapping = [
      [0, 1, 2, 3], // Electronics: Mobile Phones, Laptops, TVs, Cameras
      [4, 5],       // Apparel: Men's Clothes, Women's Clothes  
      [6, 7],       // Beauty: Makeup, Hair Products
      [8, 9]        // Food, Health: Supplements, Oil
    ];
    
    for (let categoryIndex = 0; categoryIndex < categories.length; categoryIndex++) {
      const subcategoryIndices = subcategoryMapping[categoryIndex];
      for (const subIndex of subcategoryIndices) {
        const subcategory = { ...sampleSubcategories[subIndex] };
        subcategory.categoryId = categories[categoryIndex]._id;
        subcategories.push(subcategory);
      }
    }
    const createdSubcategories = await Subcategory.insertMany(subcategories);
    console.log('Created subcategories:', createdSubcategories.length);

    const users = await User.insertMany(sampleUsers);
    console.log('Created users:', users.length);

    // Build lookup maps by title
    const categoryByTitle = Object.fromEntries(categories.map(c => [c.title, c]));
    const subcategoriesByCategoryTitle = {};
    for (const sub of createdSubcategories) {
      const cat = categories.find(c => c._id.toString() === sub.categoryId.toString());
      if (!cat) continue;
      if (!subcategoriesByCategoryTitle[cat.title]) subcategoriesByCategoryTitle[cat.title] = {};
      subcategoriesByCategoryTitle[cat.title][sub.title] = sub;
    }

    const products = [];
    const companyUsers = users.filter(user => user.role === 'company');
    let companyIndex = 0;
    for (const sp of sampleProducts) {
      const product = { ...sp };
      const cat = categoryByTitle[product.categoryTitle];
      const subMap = cat ? subcategoriesByCategoryTitle[cat.title] : null;
      const sub = subMap ? subMap[product.subcategoryTitle] : null;

      if (!cat || !sub) {
        // Skip if mapping not found
        continue;
      }
      product.category = cat._id;
      product.subcategory = sub._id;
      product.company = companyUsers[companyIndex % companyUsers.length]._id;
      companyIndex += 1;

      delete product.categoryTitle;
      delete product.subcategoryTitle;
      products.push(product);
    }
    const createdProducts = await Product.insertMany(products);
    console.log('Created products:', createdProducts.length);

    console.log(' Database seeded successfully!');
    console.log('Sample data created:');
    console.log('- Categories:', categories.length);
    console.log('- Subcategories:', createdSubcategories.length);
    console.log('- Users:', users.length);
    console.log('- Products:', createdProducts.length);

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    mongoose.connection.close();
  }
};

seedDatabase();