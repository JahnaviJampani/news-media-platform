import mongoose from 'mongoose';
import { ARTICLE_STATUSES, CATEGORIES } from '../config/constants.js';

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Article title is required.'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters.'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    summary: {
      type: String,
      required: [true, 'Article summary is required.'],
      trim: true,
      maxlength: [300, 'Summary cannot exceed 300 characters.'],
    },
    content: {
      type: String,
      required: [true, 'Article content is required.'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      enum: CATEGORIES,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    sourceUrl: {
      type: String,
      trim: true,
      default: '',
    },
    externalId: {
      type: String,
      trim: true,
      default: null,
      index: true,
    },
    author: {
      type: String,
      trim: true,
      default: 'NEWS.MEDIA Editorial Team',
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ARTICLE_STATUSES,
      default: 'Draft',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    readTime: {
      type: Number,
      default: 1,
      min: 1,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

articleSchema.index({ title: 'text', summary: 'text', tags: 'text' });
articleSchema.index({ status: 1, category: 1, publishedAt: -1 });
articleSchema.index({ status: 1, views: -1, publishedAt: -1 });
articleSchema.index({ status: 1, isFeatured: 1, publishedAt: -1 });

const Article =
  mongoose.models.Article || mongoose.model('Article', articleSchema);

export default Article;

