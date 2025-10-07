import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getCategories, updateCategories } from '../services/api';
import toast from 'react-hot-toast';
import { CheckCircle, Circle, Newspaper, Mail, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user, refetchUser } = useAuth();
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState(user?.selectedCategories || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data);
    } catch (error) {
      toast.error('Failed to fetch categories');
    }
  };

  const toggleCategory = (categoryName) => {
    setSelectedCategories(prev =>
      prev.includes(categoryName)
        ? prev.filter(c => c !== categoryName)
        : [...prev, categoryName]
    );
  };

  const handleSaveCategories = async () => {
    setLoading(true);
    try {
      await updateCategories(selectedCategories);
      await refetchUser();
      toast.success('Categories updated successfully!');
    } catch (error) {
      toast.error('Failed to update categories');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <p className="text-gray-600 mt-2">Manage your newsletter preferences and content</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link to="/content" className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Newspaper className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Browse Content</h3>
              <p className="text-sm text-gray-600">View scraped articles</p>
            </div>
          </div>
        </Link>

        <Link to="/newsletters" className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <Mail className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">My Newsletters</h3>
              <p className="text-sm text-gray-600">View & create newsletters</p>
            </div>
          </div>
        </Link>

        <Link to="/email-lists" className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Email Lists</h3>
              <p className="text-sm text-gray-600">Manage subscribers</p>
            </div>
          </div>
        </Link>
      </div>

      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Select Your Categories</h2>
        <p className="text-gray-600 mb-6">Choose topics you're interested in to get relevant content</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {categories.map((category) => (
            <div
              key={category.name}
              onClick={() => toggleCategory(category.name)}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                selectedCategories.includes(category.name)
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start space-x-3">
                {selectedCategories.includes(category.name) ? (
                  <CheckCircle className="w-6 h-6 text-primary-600 flex-shrink-0" />
                ) : (
                  <Circle className="w-6 h-6 text-gray-400 flex-shrink-0" />
                )}
                <div>
                  <h3 className="font-semibold text-gray-900">{category.name}</h3>
                  <p className="text-sm text-gray-600">{category.description}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {category.sources?.length || 0} sources
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleSaveCategories}
          disabled={loading || selectedCategories.length === 0}
          className="btn-primary"
        >
          {loading ? 'Saving...' : 'Save Categories'}
        </button>
      </div>
    </div>
  );
}
