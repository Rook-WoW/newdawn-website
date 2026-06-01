import React from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import FeaturesPage from './pages/FeaturesPage';
import NewsPage from './pages/NewsPage';
import NewsArticlePage from './pages/NewsArticlePage';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import AdminNewsEditPage from './pages/AdminNewsEditPage';

const App = () => {
    const location = useLocation();
    const isHome = location.pathname === '/';

    return (
        <div className={`site ${isHome ? 'site--home' : ''}`}>
            <Header />
            <main className={`site-main ${isHome ? 'site-main--home' : ''}`}>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/features" element={<FeaturesPage />} />
                    <Route path="/news" element={<NewsPage />} />
                    <Route path="/news/:slug" element={<NewsArticlePage />} />
                    <Route path="/signup" element={<SignupPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute admin>
                                <AdminPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/news/:id"
                        element={
                            <ProtectedRoute admin>
                                <AdminNewsEditPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
};

export default App;
