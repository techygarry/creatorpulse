import mongoose from 'mongoose';

const scrapedContentSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  url: {
    type: String,
    required: true,
    unique: true
  },
  summary: {
    type: String
  },
  content: {
    type: String
  },
  imageUrl: String,
  source: String,
  publishedAt: Date,
  scrapedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

scrapedContentSchema.index({ category: 1, scrapedAt: -1 });

export default mongoose.model('ScrapedContent', scrapedContentSchema);
