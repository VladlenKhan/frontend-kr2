import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Cart from './pages/Cart';
import Admin from './pages/Admin';
import { getProfile } from './api/api';

export default function App() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        getProfile().then((res) => {
            if (res?.error) setUser(null);
            else setUser(res);
        });
    }, []);

    return (
        <Router>
            <Navbar user={user} onLogout={() => setUser(null)} />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login onLogin={(u) => setUser(u)} />} />
                <Route path="/register" element={<Register />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/admin" element={<Admin />} />
            </Routes>
        </Router>
    );
}