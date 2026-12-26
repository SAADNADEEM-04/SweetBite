const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the MONGO_URI environment variable.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error(
      'MONGO_URI is not defined. Copy .env.example to .env and set your MongoDB connection string.'
    );
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB Connected: ${conn.connection.host}`);

  // Clean up stale leftover unique index on orders.orderNumber if present from an older schema.
  try {
    const ordersCollection = conn.connection.collection('orders');
    const indexes = await ordersCollection.indexes();
    if (indexes.some((idx) => idx.name === 'orderNumber_1')) {
      await ordersCollection.dropIndex('orderNumber_1');
      console.log('Dropped stale index: orders.orderNumber_1');
    }
  } catch (err) {
    // Ignore NamespaceNotFound (26) / IndexNotFound (27) when collection or index does not exist.
    if (err.code !== 26 && err.code !== 27) {
      console.warn(`Order index check skipped: ${err.message}`);
    }
  }

  // Re-categorize non-pastry items (croissants, rolls, tarts) and normalize legacy categories.
  try {
    const productsCollection = conn.connection.collection('products');

    const nonPastryResult = await productsCollection.updateMany(
      {
        category: { $regex: /^pastr(y|ies)$/i },
        name: { $regex: /(croissant|roll|tart)/i },
      },
      { $set: { category: 'Croissants & Tarts' } }
    );

    if (nonPastryResult.modifiedCount > 0) {
      console.log(
        `Migrated ${nonPastryResult.modifiedCount} non-pastry item(s) to "Croissants & Tarts"`
      );
    }

    const legacyCategoryMappings = [
      { pattern: /^cake$/i, target: 'Cakes' },
      { pattern: /^pastry$/i, target: 'Pastries' },
      { pattern: /^(muffin|muffins|donut|donuts)$/i, target: 'Muffins & Donuts' },
      { pattern: /^coffee$/i, target: 'Coffee' },
    ];

    for (const { pattern, target } of legacyCategoryMappings) {
      await productsCollection.updateMany(
        { category: { $regex: pattern } },
        { $set: { category: target } }
      );
    }
  } catch (err) {
    if (err.code !== 26) {
      console.warn(`Product category migration skipped: ${err.message}`);
    }
  }
};

module.exports = connectDB;
