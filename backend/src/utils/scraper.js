import axios from 'axios';
import * as cheerio from 'cheerio';
import ScrapedContent from '../models/ScrapedContent.js';
import { summarizeContent } from './aiService.js';

export const scrapeContent = async (sources, category) => {
  const scrapedData = [];

  for (const source of sources) {
    try {
      console.log(`Scraping content from: ${source.url}`);
      
      const response = await axios.get(source.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5'
        },
        timeout: 15000,
        maxRedirects: 5
      });

      const $ = cheerio.load(response.data);
      
      // Improved selectors for better content extraction
      const articles = [];
      
      // Try multiple common selectors for articles
      $('article, .post, .entry, .blog-post, .news-item, .card, .item, div[class*="article"], div[class*="post"]').each((idx, element) => {
        if (idx >= 10) return false; // Limit to 10 articles per source
        
        const $article = $(element);
        
        // Try multiple selectors for title
        let title = $article.find('h1, h2, h3, .title, .headline, .post-title').first().text().trim();
        if (!title) {
          title = $article.find('a[class*="title"]').first().text().trim();
        }
        
        // Try multiple selectors for links
        let link = $article.find('a').first().attr('href');
        if (!link) {
          // Try to find link in title or heading
          link = $article.find('h1 a, h2 a, h3 a, .title a, .headline a').first().attr('href');
        }
        
        // Extract more content for better summarization
        const text = $article.text().trim().substring(0, 1000);
        
        if (title && link) {
          // Ensure URL is absolute
          let fullUrl;
          try {
            fullUrl = link.startsWith('http') ? link : new URL(link, source.url).href;
            
            articles.push({
              title,
              url: fullUrl,
              content: text
            });
          } catch (urlError) {
            console.error(`Error creating URL from ${link}:`, urlError.message);
          }
        }
      });

      console.log(`Found ${articles.length} articles from ${source.name}`);
      
      // If no articles found with standard selectors, try a more generic approach
      if (articles.length === 0) {
        console.log(`No articles found with standard selectors for ${source.url}, trying generic approach`);
        
        // Look for any links with substantial text
        $('a').each((idx, element) => {
          if (idx >= 10 || articles.length >= 10) return false;
          
          const $link = $(element);
          const href = $link.attr('href');
          const title = $link.text().trim();
          
          // Only consider links with meaningful text and proper URLs
          if (title && title.length > 15 && href && !href.startsWith('#') && !href.startsWith('javascript:')) {
            try {
              const fullUrl = href.startsWith('http') ? href : new URL(href, source.url).href;
              const parentText = $link.parent().text().trim().substring(0, 1000);
              
              articles.push({
                title,
                url: fullUrl,
                content: parentText || title
              });
            } catch (urlError) {
              console.error(`Error creating URL from ${href}:`, urlError.message);
            }
          }
        });
      }

      // Save scraped content
      for (const article of articles) {
        try {
          const existingContent = await ScrapedContent.findOne({ url: article.url });
          
          if (!existingContent) {
            console.log(`Processing new article: ${article.title}`);
            
            // Get summary from AI service
            let summary;
            try {
              summary = await summarizeContent(article.content, article.url);
            } catch (summaryError) {
              console.error(`Error summarizing content for ${article.url}:`, summaryError.message);
              summary = article.title; // Fallback to title if summarization fails
            }
            
            const content = await ScrapedContent.create({
              category,
              title: article.title,
              url: article.url,
              content: article.content,
              summary,
              source: source.name,
              publishedAt: new Date(),
              scrapedAt: new Date()
            });
            
            scrapedData.push(content);
          } else {
            console.log(`Article already exists: ${article.title}`);
          }
        } catch (error) {
          console.error('Error saving article:', error);
        }
      }
    } catch (error) {
      console.error(`Error scraping ${source.url}:`, error.message);
    }
  }

  return scrapedData;
};
