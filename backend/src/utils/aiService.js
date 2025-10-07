import OpenAI from 'openai';
import openAIRateLimiter from './rateLimiter.js';
import apiCache from './cache.js';

const getOpenAIClient = () => {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
};

export const generateNewsletterContent = async (selectedPosts, title) => {
  const openai = getOpenAIClient();
  try {
    const postsText = selectedPosts.map((post, idx) => 
      `${idx + 1}. ${post.title}\n${post.summary}\nURL: ${post.url}`
    ).join('\n\n');

    const prompt = `Create a professional newsletter with the title "${title}" based on these articles:

${postsText}

Generate:
1. An engaging introduction
2. A summary of each article with key insights
3. A conclusion with actionable takeaways

Format the output as HTML for email.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a professional newsletter writer. Create engaging, well-formatted HTML newsletters."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const content = completion.choices[0].message.content;
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px; }
          h1 { color: #333; border-bottom: 3px solid #4CAF50; padding-bottom: 10px; }
          h2 { color: #4CAF50; margin-top: 30px; }
          .article { background: #f9f9f9; padding: 15px; margin: 15px 0; border-left: 4px solid #4CAF50; }
          .article a { color: #4CAF50; text-decoration: none; font-weight: bold; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        ${content}
        <div class="footer">
          <p>You're receiving this because you subscribed to our newsletter.</p>
          <p>AI Newsletter Platform © ${new Date().getFullYear()}</p>
        </div>
      </body>
      </html>
    `;

    return { content, htmlContent };
  } catch (error) {
    console.error('AI generation error:', error);
    throw new Error('Failed to generate newsletter content');
  }
};

export const generateSocialPost = async (newsletterContent, platform, title) => {
  const openai = getOpenAIClient();
  try {
    const platformSpecs = {
      facebook: { maxLength: 400, style: 'conversational and engaging' },
      instagram: { maxLength: 150, style: 'short, catchy with emojis' },
      linkedin: { maxLength: 300, style: 'professional and insightful' }
    };

    const spec = platformSpecs[platform];

    const prompt = `Create a ${platform} post based on this newsletter titled "${title}":

${newsletterContent.substring(0, 500)}...

Requirements:
- Maximum ${spec.maxLength} characters
- Style: ${spec.style}
- Include relevant hashtags
- Add a call-to-action`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: `You are a social media expert specializing in ${platform} content.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.8,
      max_tokens: 300
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('Social post generation error:', error);
    throw new Error(`Failed to generate ${platform} post`);
  }
};

export const summarizeContent = async (content, url) => {
  try {
    // Ensure content is a string and has reasonable length
    if (!content || typeof content !== 'string') {
      console.warn('Invalid content provided for summarization');
      return 'Summary not available - invalid content';
    }

    // Clean and truncate content to avoid token limits
    const cleanContent = content.trim().substring(0, 1500);
    
    // Check cache first
    const cachedSummary = apiCache.get(cleanContent);
    if (cachedSummary) {
      console.log(`Using cached summary for URL: ${url}`);
      return cachedSummary;
    }
    
    const prompt = `Summarize this article in 2-3 sentences, highlighting the key points:

${cleanContent}${cleanContent.length >= 1500 ? '...' : ''}

URL: ${url}`;

    // Add retry logic with exponential backoff
    let retries = 3;
    let delay = 1000; // Start with 1s delay
    let lastError = null;
    const openai = getOpenAIClient();

    while (retries > 0) {
      try {
        // Wait for rate limiter to allow the request
        await openAIRateLimiter.acquire();
        
        console.log(`Making OpenAI API call for URL: ${url}`);
        const completion = await openai.chat.completions.create({
          model: "gpt-3.5-turbo", // Fallback to 3.5-turbo if needed for cost/speed
          messages: [
            {
              role: "system",
              content: "You are a content summarization expert. Create concise, informative summaries."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.5,
          max_tokens: 150
        });

        // Validate response
        if (completion?.choices?.[0]?.message?.content) {
          const summary = completion.choices[0].message.content;
          
          // Cache the result
          apiCache.set(cleanContent, summary);
          
          return summary;
        } else {
          throw new Error('Invalid API response structure');
        }
      } catch (err) {
        lastError = err;
        console.warn(`Summarization attempt failed (${retries} retries left):`, err.message);
        
        // Check if we should retry based on error type
        if (err.status === 429 || err.status >= 500) {
          retries--;
          // Wait with exponential backoff
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; // Double the delay for next retry
        } else {
          // Don't retry on client errors except rate limits
          break;
        }
      }
    }

    // If we got here, all retries failed
    console.error('All summarization attempts failed:', lastError);
    return 'Summary not available - please try again later';
  } catch (error) {
    console.error('Summarization error:', error);
    return 'Summary not available';
  }
};
