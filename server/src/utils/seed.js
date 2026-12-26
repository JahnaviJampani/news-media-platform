import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { createSeedArticles } from '../data/seedData.js';
import Article from '../models/Article.js';
import User from '../models/User.js';

// Seeds the MongoDB database with default users and sample articles.
async function seed() {
  // Use the local MongoDB connection string when MONGO_URI is not configured.
  if (!process.env.MONGO_URI) {
    process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/news_media_platform';
  }

  // Establish a connection to MongoDB before performing database operations.
  await connectDB();

  // Check whether the script was executed with the --reset argument.
  const shouldReset = process.argv.includes('--reset');

  // Delete all existing users and articles when reset mode is enabled.
  if (shouldReset) {
    await Promise.all([User.deleteMany({}), Article.deleteMany({})]);
    console.log('Cleared existing users and articles.');
  }

  // Define the default admin and reader accounts.
  // Passwords can be customized through environment variables.
  const defaultUsers = [
    {
      name: 'Admin Editor',
      email: 'admin@newsmedia.com',
      password: process.env.SEED_ADMIN_PASSWORD || 'Admin@1234',
      role: 'admin',
    },
    {
      name: 'Sample Reader',
      email: 'reader@newsmedia.com',
      password: process.env.SEED_READER_PASSWORD || 'Reader@1234',
      role: 'user',
    },
  ];

  // Create default accounts only when their email addresses do not already exist.
  // This prevents duplicate user records during repeated seed executions.
  for (const userData of defaultUsers) {
    const exists = await User.exists({ email: userData.email });

    if (!exists) {
      await User.create(userData);
      console.log(`Seeded user: ${userData.email} (${userData.role})`);
    }
  }

  // Retrieve the admin account to associate it with the sample articles.
  const adminUser = await User.findOne({ email: 'admin@newsmedia.com' });

  // Generate the predefined sample article data.
  const sampleArticles = createSeedArticles();

  // Insert sample articles only when an article with the same slug does not exist.
  for (const item of sampleArticles) {
    const exists = await Article.exists({ slug: item.slug });

    if (!exists) {
      await Article.create({
        title: item.title,
        slug: item.slug,
        summary: item.summary,
        content: item.content,
        category: item.category,
        imageUrl: item.imageUrl,
        author: item.author,

        // Associate the article with the admin account when available.
        authorId: adminUser?._id || null,

        tags: item.tags,
        status: item.status,
        isFeatured: item.isFeatured,
        views: item.views,
        readTime: item.readTime,

        // Convert the publication date into a JavaScript Date object.
        publishedAt: item.publishedAt ? new Date(item.publishedAt) : null,
      });

      console.log(`Seeded article: ${item.title}`);
    }
  }

  // Close the MongoDB connection after all seeding operations are complete.
  await mongoose.disconnect();
  console.log('Database seeding complete.');
}

// Execute the seeding function and handle any errors during execution.
seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});