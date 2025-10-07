import ScrapedContent from '../models/ScrapedContent.js';
import { scrapeContent } from '../utils/scraper.js';
import fs from 'fs/promises';
import path from 'path';

export const getAvailableCategories = async (req, res) => {
  try {
    const resourcesPath = path.join(process.cwd(), 'public', 'resources', 'categories.json');
    const data = await fs.readFile(resourcesPath, 'utf-8');
    const categories = JSON.parse(data);
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
};

export const getContentByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 20, skip = 0 } = req.query;
    console.log('category', category, 'limit', limit, 'skip', skip);
    const content = await ScrapedContent.find({ category })
      .sort({ scrapedAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

      console.log('content', content);

    const total = await ScrapedContent.countDocuments({ category });

    res.json({
      content,
      total,
      hasMore: total > (parseInt(skip) + content.length)
    });
  } catch (error) {
    console.error('Get content error:', error);
    res.status(500).json({ message: 'Failed to fetch content' });
  }
};

export const triggerScraping = async (req, res) => {
  try {
    const { category } = req.body;
    
    // This would be called by admin or cron job
    const resourcesPath = path.join(process.cwd(), 'public', 'resources', 'categories.json');
    const data = await fs.readFile(resourcesPath, 'utf-8');
    const categories = JSON.parse(data);
    
    const categoryData = categories.find(cat => cat.name === category);
    
    if (!categoryData) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Scrape content from URLs
    const scrapedData = await scrapeContent(categoryData.sources, category);
    
    res.json({ 
      message: 'Scraping completed',
      itemsScraped: scrapedData.length 
    });
  } catch (error) {
    console.error('Scraping error:', error);
    res.status(500).json({ message: 'Failed to scrape content' });
  }
};
