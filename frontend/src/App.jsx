import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Content from './pages/Content';
import CreateNewsletter from './pages/CreateNewsletter';
import Newsletters from './pages/Newsletters';
import NewsletterDetail from './pages/NewsletterDetail';
import SendNewsletter from './pages/SendNewsletter';
import EmailLists from './pages/EmailLists';

const queryClient = new QueryClient();

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }
  
  return user ? <Layout>{children}</Layout> : <Navigate to="/login" />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Toaster position="top-right" />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/content" element={<PrivateRoute><Content /></PrivateRoute>} />
            <Route path="/newsletters" element={<PrivateRoute><Newsletters /></PrivateRoute>} />
            <Route path="/newsletters/create" element={<PrivateRoute><CreateNewsletter /></PrivateRoute>} />
            <Route path="/newsletters/send" element={<PrivateRoute><SendNewsletter /></PrivateRoute>} />
            <Route path="/newsletters/:id" element={<PrivateRoute><NewsletterDetail /></PrivateRoute>} />
            <Route path="/email-lists" element={<PrivateRoute><EmailLists /></PrivateRoute>} />
            <Route path="/" element={<Navigate to="/dashboard" />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
