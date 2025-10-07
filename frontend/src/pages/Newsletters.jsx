import { useState, useEffect } from 'react';
import { getUserNewsletters } from '../services/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Calendar, Plus } from 'lucide-react';

export default function Newsletters() {
  const [newsletters, setNewsletters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNewsletters();
  }, []);

  const fetchNewsletters = async () => {
    try {
      const response = await getUserNewsletters();
      setNewsletters(response.data);
    } catch (error) {
      toast.error('Failed to fetch newsletters');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Newsletters</h1>
          <p className="text-gray-600 mt-2">Manage and send your newsletters</p>
        </div>
        <Link to="/content" className="btn-primary flex items-center space-x-2">
          <Plus className="w-5 h-5" />
          <span>Create New</span>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p className="text-gray-600">Loading newsletters...</p>
        </div>
      ) : newsletters.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600 mb-4">You haven't created any newsletters yet.</p>
          <Link to="/content" className="btn-primary inline-block">
            Create Your First Newsletter
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {newsletters.map((newsletter) => (
            <div key={newsletter._id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-xl font-semibold text-gray-900">{newsletter.title}</h3>
                <span className={`px-3 py-1 rounded-full text-sm ${
                  newsletter.status === 'sent'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {newsletter.status}
                </span>
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(newsletter.createdAt).toLocaleDateString()}</span>
                </span>
                {newsletter.status === 'sent' && (
                  <span className="flex items-center space-x-1">
                    <Mail className="w-4 h-4" />
                    <span>{newsletter.sentTo?.length || 0} recipients</span>
                  </span>
                )}
              </div>
              <p className="text-gray-700 mb-4 line-clamp-2">
                {newsletter.selectedPosts?.length || 0} articles selected
              </p>
              <Link
                to={`/newsletters/${newsletter._id}`}
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                View Details →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
