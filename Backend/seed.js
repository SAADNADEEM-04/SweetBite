const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const loadEnv = require('./config/loadEnv');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const Review = require('./models/Review');

loadEnv();

const SEED_FILE = path.join(__dirname, 'data', 'seedData.json');

/**
 * Seed bakery products and reviews from Backend/data/seedData.json into MongoDB.
 * Pass --reset to clear existing products and reviews before seeding.
 */
const seedDatabase = async () => {
  const shouldReset = process.argv.includes('--reset');

  if (!fs.existsSync(SEED_FILE)) {
    throw new Error(`Seed data file not found at ${SEED_FILE}`);
  }

  const rawData = fs.readFileSync(SEED_FILE, 'utf8');
  const { products = [], reviews = [] } = JSON.parse(rawData);

  await connectDB();

  try {
    if (shouldReset) {
      await Product.deleteMany({});
      await Review.deleteMany({});
      if (products.length > 0) {
        await Product.insertMany(products);
      }
      if (reviews.length > 0) {
        await Review.insertMany(reviews);
      }
      console.log(
        `Database reset and seeded: ${products.length} products, ${reviews.length} reviews.`
      );
      return;
    }

    const existingNames = new Set(
      (await Product.find({}, 'name').lean()).map((doc) => doc.name)
    );
    const missingProducts = products.filter(
      (item) => !existingNames.has(item.name)
    );

    if (missingProducts.length > 0) {
      await Product.insertMany(missingProducts);
    }

    const existingReviewCount = await Review.countDocuments();
    let insertedReviews = 0;
    if (existingReviewCount === 0 && reviews.length > 0) {
      await Review.insertMany(reviews);
      insertedReviews = reviews.length;
    }

    console.log(
      `Seed complete: added ${missingProducts.length} new product(s) (${existingNames.size} already existed) and ${insertedReviews} review(s).`
    );
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`);
    process.exit(1);
  });
