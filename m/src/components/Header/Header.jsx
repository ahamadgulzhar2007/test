import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import safeStorage from '../../utils/storage';
import './Header.css';

const Header = ({ onSearch, initialSearchTerm = '' }) => {
    const { userInfo, logout } = useContext(AuthContext);
    const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
    const [cartCount, setCartCount] = useState(0);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        setSearchTerm(initialSearchTerm);
    }, [initialSearchTerm]);

    useEffect(() => {
        const updateCartCount = () => {
            let cart = [];
            try {
                const storedCart = safeStorage.get('cartItems');
                cart = storedCart ? JSON.parse(storedCart) : [];
            } catch (e) { cart = []; }
            const total = cart.reduce((sum, item) => sum + item.quantity, 0);
            setCartCount(total);
        };

        updateCartCount();
        const interval = setInterval(updateCartCount, 1000);
        window.addEventListener('storage', updateCartCount);

        return () => {
            clearInterval(interval);
            window.removeEventListener('storage', updateCartCount);
        };
    }, []);

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        if (onSearch) {
            onSearch(value);
        }
    };

    const handleSearchKeyDown = (e) => {
        if (e.key === 'Enter') {
            const term = searchTerm.trim();
            if (location.pathname !== '/') {
                navigate(`/?search=${encodeURIComponent(term)}`);
            } else if (onSearch) {
                onSearch(term);
                if (window.location.search) {
                    navigate('/', { replace: true });
                }
            }
        }
    };

    return (
        <div className="h">
            <Link to="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
                <img src="/shop-logo.png" className="q" alt="Logo" />
                <h1>THE GOLDEN GEMS AND PERFUMES</h1>
            </Link>

            <div className="ks">
                <div className="search-container">
                    <label htmlFor="search-input" className="visually-hidden">Search Products</label>
                    <input
                        type="search"
                        id="search-input"
                        name="search"
                        value={searchTerm}
                        onChange={handleSearchChange}
                        onKeyDown={handleSearchKeyDown}
                        placeholder="🔍 Search"
                        className="Search"
                    />
                </div>
            </div>

            <div className="auth-container">
                {userInfo ? (
                    <div className="user-profile-dropdown">
                        <span className="w profile-trigger">
                            <span className="user-icon">👤</span>
                            <span className="user-name"> {userInfo.name?.split(' ')[0] || 'User'}</span>
                        </span>
                        <div className="dropdown-content">
                            <div className="dropdown-item user-info">
                                <p style={{ fontWeight: 'bold', color: 'gold' }}>{userInfo.name}</p>
                                <p style={{ fontSize: '11px', color: '#ccc' }}>{userInfo.email}</p>
                            </div>
                            {userInfo.isAdmin && (
                                <Link to="/admin/products" className="dropdown-item" style={{ color: 'gold', fontWeight: 'bold' }}>
                                    ⚙️ Admin Dashboard
                                </Link>
                            )}
                            <hr style={{ border: '0', borderTop: '1px solid #444', margin: '5px 0' }} />
                            <button className="dropdown-item logout-btn" onClick={logout}>
                                Logout
                            </button>
                        </div>
                    </div>
                ) : (
                    <Link to="/login" className="w">
                        <span className="desktop-text">SIGN IN</span>
                        <span className="mobile-text">LOGIN</span>
                    </Link>
                )}

                <Link to="/cart" className="j">
                    🛒
                    {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
                </Link>
            </div>
        </div>
    );
};

export default Header;
