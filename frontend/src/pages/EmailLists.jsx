import { useState, useEffect } from 'react';
import { getEmailLists, uploadEmailList, parseEmailCSV } from '../services/api';
import toast from 'react-hot-toast';
import { Upload, Users, Plus } from 'lucide-react';

export default function EmailLists() {
  const [emailLists, setEmailLists] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [listName, setListName] = useState('');
  const [emails, setEmails] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchEmailLists();
  }, []);

  const fetchEmailLists = async () => {
    try {
      const response = await getEmailLists();
      setEmailLists(response.data);
    } catch (error) {
      toast.error('Failed to fetch email lists');
    }
  };

  const handleCSVUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const response = await parseEmailCSV(file);
      setEmails(response.data.emails.join('\n'));
      toast.success('CSV parsed successfully!');
    } catch (error) {
      toast.error('Failed to parse CSV');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const emailArray = emails.split('\n').map(e => e.trim()).filter(e => e);
      await uploadEmailList(listName, emailArray);
      toast.success('Email list created!');
      setShowForm(false);
      setListName('');
      setEmails('');
      fetchEmailLists();
    } catch (error) {
      toast.error('Failed to create email list');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Email Lists</h1>
          <p className="text-gray-600 mt-2">Manage your subscriber lists</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>New List</span>
        </button>
      </div>

      {showForm && (
        <div className="card mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Create Email List</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                List Name
              </label>
              <input
                type="text"
                value={listName}
                onChange={(e) => setListName(e.target.value)}
                className="input-field"
                placeholder="Newsletter Subscribers"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload CSV or Enter Emails
              </label>
              <div className="flex space-x-4 mb-2">
                <label className="btn-secondary cursor-pointer flex items-center space-x-2">
                  <Upload className="w-5 h-5" />
                  <span>Upload CSV</span>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleCSVUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                value={emails}
                onChange={(e) => setEmails(e.target.value)}
                className="input-field h-40"
                placeholder="email1@example.com&#10;email2@example.com&#10;email3@example.com"
                required
              />
              <p className="text-sm text-gray-500 mt-1">One email per line</p>
            </div>
            <div className="flex space-x-4">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Creating...' : 'Create List'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {emailLists.map((list) => (
          <div key={list._id} className="card">
            <div className="flex items-start justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-900">{list.name}</h3>
              <div className="bg-primary-100 p-2 rounded-lg">
                <Users className="w-5 h-5 text-primary-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-primary-600 mb-2">
              {list.emails?.length || 0}
            </p>
            <p className="text-sm text-gray-600">
              Created {new Date(list.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
