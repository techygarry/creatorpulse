import Newsletter from '../models/Newsletter.js';
import { generateNewsletterContent, generateSocialPost } from '../utils/aiService.js';
import { sendNewsletter } from '../utils/emailService.js';

export const createNewsletter = async (req, res) => {
  try {
    const { title, selectedPosts } = req.body;

    // Generate newsletter content using AI
    const { content, htmlContent } = await generateNewsletterContent(selectedPosts, title);

    const newsletter = await Newsletter.create({
      userId: req.userId,
      title,
      content,
      htmlContent,
      selectedPosts,
      status: 'draft'
    });

    res.json({ 
      message: 'Newsletter created successfully',
      newsletter 
    });
  } catch (error) {
    console.error('Create newsletter error:', error);
    res.status(500).json({ message: 'Failed to create newsletter' });
  }
};

export const generateSocialPosts = async (req, res) => {
  try {
    const { newsletterId } = req.params;
    const { platforms } = req.body; // ['facebook', 'instagram', 'linkedin']

    const newsletter = await Newsletter.findOne({
      _id: newsletterId,
      userId: req.userId
    });

    if (!newsletter) {
      return res.status(404).json({ message: 'Newsletter not found' });
    }

    const socialPosts = {};

    for (const platform of platforms) {
      socialPosts[platform] = await generateSocialPost(
        newsletter.content,
        platform,
        newsletter.title
      );
    }

    newsletter.socialPosts = { ...newsletter.socialPosts, ...socialPosts };
    await newsletter.save();

    res.json({ 
      message: 'Social posts generated successfully',
      socialPosts 
    });
  } catch (error) {
    console.error('Generate social posts error:', error);
    res.status(500).json({ message: 'Failed to generate social posts' });
  }
};

export const getUserNewsletters = async (req, res) => {
  try {
    const newsletters = await Newsletter.find({ userId: req.userId })
      .sort({ createdAt: -1 });

    res.json(newsletters);
  } catch (error) {
    console.error('Get newsletters error:', error);
    res.status(500).json({ message: 'Failed to fetch newsletters' });
  }
};

export const getNewsletter = async (req, res) => {
  try {
    const newsletter = await Newsletter.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!newsletter) {
      return res.status(404).json({ message: 'Newsletter not found' });
    }

    res.json(newsletter);
  } catch (error) {
    console.error('Get newsletter error:', error);
    res.status(500).json({ message: 'Failed to fetch newsletter' });
  }
};

export const sendNewsletterToList = async (req, res) => {
  try {
    const { newsletterId, emailListId } = req.body;

    const newsletter = await Newsletter.findOne({
      _id: newsletterId,
      userId: req.userId
    });

    if (!newsletter) {
      return res.status(404).json({ message: 'Newsletter not found' });
    }

    // Get email list from user
    const User = (await import('../models/User.js')).default;
    const user = await User.findById(req.userId);
    const emailList = user.emailLists.id(emailListId);

    if (!emailList) {
      return res.status(404).json({ message: 'Email list not found' });
    }

    // Send emails
    const results = await sendNewsletter(
      newsletter.htmlContent,
      newsletter.title,
      emailList.emails
    );

    // Update newsletter status
    newsletter.status = 'sent';
    newsletter.sentTo = results.map(r => ({
      email: r.email,
      sentAt: new Date(),
      status: r.success ? 'sent' : 'failed'
    }));
    await newsletter.save();

    res.json({ 
      message: 'Newsletter sent successfully',
      results 
    });
  } catch (error) {
    console.error('Send newsletter error:', error);
    res.status(500).json({ message: 'Failed to send newsletter' });
  }
};
