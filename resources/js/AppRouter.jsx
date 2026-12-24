import { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext.jsx';
import AppShell from './components/AppShell.jsx';
import { Toaster } from './components/Toaster.jsx';
import Landing from './pages/Landing.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Participants from './pages/Participants.jsx';
import Schemes from './pages/Schemes.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

function ScrollToTop() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [pathname]);

    return null;
}

function RequireAuth({ children }) {
    const { isAuthenticated } = useApp();
    const location = useLocation();

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/masuk"
                replace
                state={{ from: `${location.pathname}${location.search}` }}
            />
        );
    }

    return children;
}

function LogoutRoute() {
    const { isAuthenticated, logout } = useApp();
    const navigate = useNavigate();
    const handled = useRef(false);

    useEffect(() => {
        if (handled.current) return;
        handled.current = true;
        if (isAuthenticated) logout();
        navigate('/', { replace: true });
    }, [isAuthenticated, logout, navigate]);

    return <div className="min-h-dvh bg-canvas" aria-hidden="true" />;
}

export default function App() {
    return (
        <AppProvider>
            <BrowserRouter>
                <ScrollToTop />
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/masuk" element={<AuthPage mode="login" />} />
                    <Route path="/daftar" element={<AuthPage mode="register" />} />
                    <Route path="/keluar" element={<LogoutRoute />} />
                    <Route
                        path="/panel"
                        element={
                            <RequireAuth>
                                <AppShell />
                            </RequireAuth>
                        }
                    >
                        <Route index element={<Dashboard />} />
                        <Route path="peserta" element={<Participants />} />
                        <Route path="skema" element={<Schemes />} />
                        <Route path="profil" element={<Profile />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                </Routes>
                <Toaster />
            </BrowserRouter>
        </AppProvider>
    );
}
