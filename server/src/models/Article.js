import mongoose from 'mongoose';
import { ARTICLE_STATUSES, CATEGORIES } from '../config/constants.js';

// Defines the structure, validation rules, and database behavior
// for article documents stored in MongoDB.
const articleSchema = new mongoose.Schema(
  {
    // Article headline with required validation and a 150-character limit.
    title: {
      type: String,
      required: [true, 'Article title is required.'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters.'],
    },

    // Unique URL-friendly identifier used to access an article.
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // Short description displayed in article previews and news cards.
    summary: {
      type: String,
      required: [true, 'Article summary is required.'],
      trim: true,
      maxlength: [300, 'Summary cannot exceed 300 characters.'],
    },

    // Main article body displayed on the article details page.
    content: {
      type: String,
      required: [true, 'Article content is required.'],
      trim: true,
    },

    // Restricts articles to the predefined application categories.
    category: {
      type: String,
      required: [true, 'Category is required.'],
      enum: CATEGORIES,
    },

    // Stores the article's cover image URL.
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },

    // Stores the original source URL when an article comes from an external source.
    sourceUrl: {
      type: String,
      trim: true,
      default: '',
    },

    // Stores an external article identifier to help identify imported news.
    // Indexed to support efficient lookups.
    externalId: {
      type: String,
      trim: true,
      default: null,
      index: true,
    },

    // Stores the displayed author or editorial team name.
    author: {
      type: String,
      trim: true,
      default: 'NEWS.MEDIA Editorial Team',
    },

    // References the User document associated with the article's author.
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // Stores keywords associated with the article.
    tags: {
      type: [String],
      default: [],
    },

    // Controls whether an article is a draft or has been published.
    status: {
      type: String,
      enum: ARTICLE_STATUSES,
      default: 'Draft',
    },

    // Determines whether the article should appear in featured sections.
    isFeatured: {
      type: Boolean,
      default: false,
    },

    // Tracks the number of article views.
    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Stores the estimated reading time in minutes.
    readTime: {
      type: Number,
      default: 1,
      min: 1,
    },

    // Records the publication date; remains null for unpublished articles.
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    // Automatically manages createdAt and updatedAt timestamps.
    timestamps: true,

    // Customizes the JSON representation returned when an article is serialized.
    toJSON: {
      transform(_doc, ret) {
        // Exposes MongoDB's _id as a regular id property.
        ret.id = ret._id.toString();

        // Removes MongoDB-specific fields from the returned object.
        delete ret._id;
        delete ret.__v;

        return ret;
      },
    },
  }
);

// Enables text searches across article titles, summaries, and tags.
articleSchema.index({ title: 'text', summary: 'text', tags: 'text' });

// Supports filtering articles by publication status and category,
// with the latest published articles prioritized.
articleSchema.index({ status: 1, category: 1, publishedAt: -1 });

// Supports efficient retrieval of popular articles based on views and publication date.
articleSchema.index({ status: 1, views: -1, publishedAt: -1 });

// Supports filtering and sorting featured published articles.
articleSchema.index({ status: 1, isFeatured: 1, publishedAt: -1 });

// Reuses the existing Article model if already registered;
// otherwise, creates a new model using the article schema.
const Article =
  mongoose.models.Article || mongoose.model('Article', articleSchema);

export default Article;