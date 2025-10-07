import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getContentByCategory, triggerScraping } from '../services/api';
import toast from 'react-hot-toast';
import { ExternalLink, CheckSquare, Square, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Content() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [content, setContent] = useState([]);
  const [selectedPosts, setSelectedPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scraping, setScraping] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.selectedCategories?.length > 0) {
      setSelectedCategory(user.selectedCategories[0]);
    }
  }, [user]);

  useEffect(() => {
    if (selectedCategory) {
      fetchContent();
    }
  }, [selectedCategory]);

  const fetchContent = async () => {
    setLoading(true);
    try {
      const response = await getContentByCategory(selectedCategory, 20, 0);
      console.log(response.data);
      setContent(response.data.content);
    } catch (error) {
      toast.error('Failed to fetch content');
    } finally {
      setLoading(false);
    }
  };
  
  const handleScrapeContent = async () => {
    if (!selectedCategory) {
      toast.error('Please select a category first');
      return;
    }
    
    setScraping(true);
    try {
      const response = await triggerScraping(selectedCategory);
      toast.success(`Successfully scraped ${response.data.count} new items`);
      // Refresh content after scraping
      fetchContent();
    } catch (error) {
      console.error('Scraping error:', error);
      toast.error('Failed to scrape content');
    } finally {
      setScraping(false);
    }
  };

  const togglePost = (post) => {
    setSelectedPosts(prev =>
      prev.find(p => p._id === post._id)
        ? prev.filter(p => p._id !== post._id)
        : [...prev, post]
    );
  };

  const handleCreateNewsletter = () => {
    if (selectedPosts.length === 0) {
      toast.error('Please select at least one post');
      return;
    }
    navigate('/newsletters/create', { state: { selectedPosts } });
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Content Library</h1>
          <p className="text-gray-600 mt-2">Browse and select articles for your newsletter</p>
        </div>
        {selectedPosts.length > 0 && (
          <button onClick={handleCreateNewsletter} className="btn-primary">
            Create Newsletter ({selectedPosts.length})
          </button>
        )}
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Category
        </label>
        <div className="flex items-center gap-4">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-field max-w-xs"
          >
            <option value="">Choose a category</option>
            {user?.selectedCategories?.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button 
            onClick={handleScrapeContent}
            disabled={scraping || !selectedCategory}
            className="btn-secondary flex items-center gap-2"
          >
            {scraping ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Scraping...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>Scrape New Content</span>
              </>
            )}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading content...</p>
        </div>
      ) : scraping ? (
        <div className="text-center py-12">
          <div className="flex flex-col items-center">
            <RefreshCw className="w-8 h-8 text-primary-600 animate-spin mb-4" />
            <p className="text-gray-600">Scraping new content for {selectedCategory}...</p>
            <p className="text-gray-500 text-sm mt-2">This may take a moment</p>
          </div>
        </div>
      ) : content.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600">No content available for this category yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {content.map((post) => (
            <div key={post._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start space-x-4">
                <button
                  onClick={() => togglePost(post)}
                  className="mt-1 flex-shrink-0"
                >
                  {selectedPosts.find(p => p._id === post._id) ? (
                    <CheckSquare className="w-6 h-6 text-primary-600" />
                  ) : (
                    <Square className="w-6 h-6 text-gray-400" />
                  )}
                </button>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 mb-3">{post.summary}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      Source: {post.source} • {new Date(post.scrapedAt).toLocaleDateString()}
                    </span>
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-700 flex items-center space-x-1"
                    >
                      <span>Read more</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
