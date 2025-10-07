import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createNewsletter, generateSocialPosts } from '../services/api';
import toast from 'react-hot-toast';
import { Sparkles, Facebook, Instagram, Linkedin } from 'lucide-react';

export default function CreateNewsletter() {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedPosts = location.state?.selectedPosts || [];
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [newsletter, setNewsletter] = useState(null);
  const [generatingSocial, setGeneratingSocial] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await createNewsletter(title, selectedPosts);
      setNewsletter(response.data.newsletter);
      toast.success('Newsletter created successfully!');
    } catch (error) {
      toast.error('Failed to create newsletter');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSocial = async () => {
    setGeneratingSocial(true);
    try {
      const response = await generateSocialPosts(newsletter._id, ['facebook', 'instagram', 'linkedin']);
      setNewsletter(prev => ({ ...prev, socialPosts: response.data.socialPosts }));
      toast.success('Social posts generated!');
    } catch (error) {
      toast.error('Failed to generate social posts');
    } finally {
      setGeneratingSocial(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Create Newsletter</h1>

      {!newsletter ? (
        <form onSubmit={handleCreate} className="card">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Newsletter Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              placeholder="Weekly Tech Digest"
              required
            />
          </div>

          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-2">Selected Posts ({selectedPosts.length})</h3>
            <div className="space-y-2">
              {selectedPosts.map((post, idx) => (
                <div key={post._id} className="p-3 bg-gray-50 rounded">
                  <p className="font-medium text-gray-900">{idx + 1}. {post.title}</p>
                </div>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? (
              <span className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 animate-spin" />
                <span>Generating with AI...</span>
              </span>
            ) : (
              'Generate Newsletter'
            )}
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{newsletter.title}</h2>
            <div 
              className="prose max-w-none"
              dangerouslySetInnerHTML={{ __html: newsletter.htmlContent }}
            />
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Social Media Posts</h3>
              {!newsletter.socialPosts?.facebook && (
                <button
                  onClick={handleGenerateSocial}
                  disabled={generatingSocial}
                  className="btn-primary"
                >
                  {generatingSocial ? 'Generating...' : 'Generate Social Posts'}
                </button>
              )}
            </div>

            {newsletter.socialPosts && (
              <div className="space-y-4">
                {newsletter.socialPosts.facebook && (
                  <div className="p-4 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Facebook className="w-5 h-5 text-blue-600" />
                      <span className="font-medium">Facebook</span>
                    </div>
                    <p className="text-gray-700">{newsletter.socialPosts.facebook}</p>
                  </div>
                )}
                {newsletter.socialPosts.instagram && (
                  <div className="p-4 border border-pink-200 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Instagram className="w-5 h-5 text-pink-600" />
                      <span className="font-medium">Instagram</span>
                    </div>
                    <p className="text-gray-700">{newsletter.socialPosts.instagram}</p>
                  </div>
                )}
                {newsletter.socialPosts.linkedin && (
                  <div className="p-4 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Linkedin className="w-5 h-5 text-blue-700" />
                      <span className="font-medium">LinkedIn</span>
                    </div>
                    <p className="text-gray-700">{newsletter.socialPosts.linkedin}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex space-x-4">
            <button
              onClick={() => navigate('/newsletters')}
              className="btn-primary"
            >
              View All Newsletters
            </button>
            <button
              onClick={() => navigate('/newsletters/send', { state: { newsletter } })}
              className="btn-secondary"
            >
              Send to Email List
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
