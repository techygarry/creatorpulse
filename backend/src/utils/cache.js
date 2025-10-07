/**
 * Simple in-memory cache for OpenAI API responses
 * Helps reduce duplicate API calls for the same content
 */

class Cache {
  constructor(maxSize = 100, ttl = 3600000) { // Default TTL: 1 hour
    this.cache = new Map();
    this.maxSize = maxSize;
    this.ttl = ttl;
  }

  /**
   * Generate a cache key from content
   * @param {string} content - The content to generate a key for
   * @returns {string} - A hash key for the content
   */
  generateKey(content) {
    // Simple hash function for strings
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
      const char = content.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString();
  }

  /**
   * Get an item from the cache
   * @param {string} content - The content to look up
   * @returns {string|null} - The cached value or null if not found
   */
  get(content) {
    const key = this.generateKey(content);
    const item = this.cache.get(key);
    
    if (!item) return null;
    
    // Check if the item has expired
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    
    return item.value;
  }

  /**
   * Set an item in the cache
   * @param {string} content - The content to use as key
   * @param {string} value - The value to cache
   */
  set(content, value) {
    // Manage cache size
    if (this.cache.size >= this.maxSize) {
      // Remove the oldest entry
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
    
    const key = this.generateKey(content);
    this.cache.set(key, {
      value,
      expiry: Date.now() + this.ttl
    });
  }

  /**
   * Clear the entire cache
   */
  clear() {
    this.cache.clear();
  }
}

// Create a singleton instance for the application
const apiCache = new Cache();

export default apiCache;