import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import PaperDetails from './pages/PaperDetails';
import Library from './pages/Library';
import History from './pages/History';
import Interests from './pages/Interests';
import SearchResults from './pages/SearchResults';
import Analytics from './pages/Analytics';
import MyUploads from './pages/MyUploads';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <div className="app-container">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="*" element={
                <ProtectedRoute>
                  <div className="main-layout">
                    <Sidebar />
                    <div className="content-area">
                      <Navbar />
                      <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/interests" element={<Interests />} />
                        <Route path="/paper/:id" element={<PaperDetails />} />
                        <Route path="/library" element={<Library />} />
                        <Route path="/history" element={<History />} />
                        <Route path="/search" element={<SearchResults />} />
                        <Route path="/analytics" element={<Analytics />} />
                        <Route path="/uploads" element={<MyUploads />} />
                      </Routes>
                    </div>
                  </div>
                </ProtectedRoute>
              } />
            </Routes>
          </div>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
