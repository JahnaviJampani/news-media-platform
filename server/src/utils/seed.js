import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { createSeedArticles } from '../data/seedData.js';
import Article from '../models/Article.js';
import User from '../models/User.js';

async function seed() {
  if (!process.env.MONGO_URI) {
    process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/news_media_platform';
  }

  await connectDB();

  const shouldReset = process.argv.includes('--reset');
  if (shouldReset) {
    await Promise.all([User.deleteMany({}), Article.deleteMany({})]);
    console.log('Cleared existing users and articles.');
  }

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

  for (const userData of defaultUsers) {
    const exists = await User.exists({ email: userData.email });
    if (!exists) {
      await User.create(userData);
      console.log(`Seeded user: ${userData.email} (${userData.role})`);
    }
  }

  const adminUser = await User.findOne({ email: 'admin@newsmedia.com' });
  const sampleArticles = createSeedArticles();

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
        authorId: adminUser?._id || null,
        tags: item.tags,
        status: item.status,
        isFeatured: item.isFeatured,
        views: item.views,
        readTime: item.readTime,
        publishedAt: item.publishedAt ? new Date(item.publishedAt) : null,
      });
      console.log(`Seeded article: ${item.title}`);
    }
  }

  await mongoose.disconnect();
  console.log('Database seeding complete.');
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});

