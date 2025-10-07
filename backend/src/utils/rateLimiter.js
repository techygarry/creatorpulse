/**
 * Simple rate limiter for OpenAI API calls
 * Implements a token bucket algorithm to limit API requests
 */

class RateLimiter {
  constructor(maxTokens = 60, refillRate = 1, refillInterval = 1000) {
    this.maxTokens = maxTokens;        // Maximum tokens in the bucket
    this.tokens = maxTokens;           // Current tokens available
    this.refillRate = refillRate;      // Tokens to add per interval
    this.lastRefill = Date.now();      // Last time tokens were refilled
    this.refillInterval = refillInterval; // Interval in ms to refill tokens
    this.queue = [];                   // Queue of pending requests
    this.processing = false;           // Flag to track if we're processing the queue
  }

  /**
   * Refill tokens based on elapsed time
   */
  refill() {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    
    if (elapsed >= this.refillInterval) {
      const intervalsElapsed = Math.floor(elapsed / this.refillInterval);
      const tokensToAdd = intervalsElapsed * this.refillRate;
      
      this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
      this.lastRefill = now - (elapsed % this.refillInterval);
    }
  }

  /**
   * Process the queue of pending requests
   */
  async processQueue() {
    if (this.processing || this.queue.length === 0) return;
    
    this.processing = true;
    
    while (this.queue.length > 0) {
      this.refill();
      
      if (this.tokens < 1) {
        // Not enough tokens, wait for refill
        const waitTime = this.refillInterval - (Date.now() - this.lastRefill);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      
      // We have tokens, process the next request
      const { resolve } = this.queue.shift();
      this.tokens -= 1;
      resolve();
    }
    
    this.processing = false;
  }

  /**
   * Acquire a token before making an API call
   * Returns a promise that resolves when a token is available
   */
  async acquire() {
    this.refill();
    
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return Promise.resolve();
    }
    
    // No tokens available, add to queue
    return new Promise(resolve => {
      this.queue.push({ resolve });
      this.processQueue();
    });
  }
}

// Create a singleton instance for the application
const openAIRateLimiter = new RateLimiter(
  60,   // 60 requests per minute max (OpenAI's default tier limit)
  1,    // Refill 1 token per interval
  1000  // Refill interval of 1 second
);

export default openAIRateLimiter;