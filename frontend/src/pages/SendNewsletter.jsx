import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getEmailLists, sendNewsletterToList } from '../services/api';
import toast from 'react-hot-toast';
import { Mail, ArrowLeft } from 'lucide-react';

export default function SendNewsletter() {
  const location = useLocation();
  const navigate = useNavigate();
  const newsletter = location.state?.newsletter;
  const [emailLists, setEmailLists] = useState([]);
  const [selectedListId, setSelectedListId] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingLists, setFetchingLists] = useState(true);

  useEffect(() => {
    if (!newsletter) {
      navigate('/newsletters');
      return;
    }
    
    fetchEmailLists();
  }, [newsletter, navigate]);

  const fetchEmailLists = async () => {
    try {
      const response = await getEmailLists();
      setEmailLists(response.data);
    } catch (error) {
      toast.error('Failed to fetch email lists');
    } finally {
      setFetchingLists(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    
    if (!selectedListId) {
      toast.error('Please select an email list');
      return;
    }

    setLoading(true);
    try {
      await sendNewsletterToList(newsletter._id, selectedListId);
      toast.success('Newsletter sent successfully!');
      navigate('/newsletters');
    } catch (error) {
      console.error('Send error:', error);
      toast.error('Failed to send newsletter');
    } finally {
      setLoading(false);
    }
  };

  if (!newsletter) return null;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back
      </button>

      <div className="card">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Send Newsletter</h1>
        
        <div className="mb-6">
          <h2 className="text-lg font-medium text-gray-900 mb-2">Newsletter Details</h2>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="font-medium">{newsletter.title}</p>
            <p className="text-sm text-gray-600 mt-1">
              {newsletter.selectedPosts?.length || 0} articles included
            </p>
          </div>
        </div>

        {fetchingLists ? (
          <div className="text-center py-4">
            <p className="text-gray-600">Loading email lists...</p>
          </div>
        ) : emailLists.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-gray-600 mb-4">You don't have any email lists yet.</p>
            <button 
              onClick={() => navigate('/dashboard')} 
              className="btn-primary"
            >
              Create Email List
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Email List
              </label>
              <select
                value={selectedListId}
                onChange={(e) => setSelectedListId(e.target.value)}
                className="input-field"
                required
              >
                <option value="">Choose an email list</option>
                {emailLists.map(list => (
                  <option key={list._id} value={list._id}>
                    {list.name} ({list.emails.length} recipients)
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end">
              <button 
                type="submit" 
                disabled={loading} 
                className="btn-primary flex items-center space-x-2"
              >
                {loading ? (
                  <>
                    <Mail className="w-5 h-5 animate-pulse" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5" />
                    <span>Send Newsletter</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}