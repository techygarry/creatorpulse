import mongoose from 'mongoose';

const newsletterSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  htmlContent: {
    type: String,
    required: true
  },
  selectedPosts: [{
    title: String,
    url: String,
    summary: String
  }],
  status: {
    type: String,
    enum: ['draft', 'sent'],
    default: 'draft'
  },
  sentTo: [{
    email: String,
    sentAt: Date,
    status: String
  }],
  socialPosts: {
    facebook: String,
    instagram: String,
    linkedin: String
  }
}, {
  timestamps: true
});

export default mongoose.model('Newsletter', newsletterSchema);
