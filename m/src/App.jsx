// src/App.jsx
import React, { useState, useEffect } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Mainpage from './mainpage.jsx';
import Login from './login.jsx';
import Register from './newaccount.jsx';
import Cart from './cart.jsx';
import Product from './product.jsx';
import Buy from './buy.jsx';
import AdminProducts from './AdminProducts.jsx';
import ForgotPassword from './ForgotPassword.jsx';
import ResetPassword from './ResetPassword.jsx';
import { AuthProvider } from './context/AuthContext';

function App() {
  const [products, setProducts] = useState([]);
  const [slideshowImages, setSlideshowImages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchProducts = async (forceRefresh = false) => {
    try {
      setIsLoading(true);

      // Enhanced cache-busting with multiple techniques
      const timestamp = Date.now();
      const randomNum = Math.random();

      const res = await fetch(`/api/products?t=${timestamp}&v=${randomNum}`, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        },
        // Disable browser cache for this request
        cache: 'no-cache'
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      console.log('App.jsx Fetched Products (Fresh from DB):', data);
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSlideshowImages = async () => {
    try {
      const timestamp = Date.now();
      const randomNum = Math.random();

      const res = await fetch(`/api/slideshow?t=${timestamp}&v=${randomNum}`, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        },
        cache: 'no-cache'
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      console.log('App.jsx Fetched Slideshow Images:', data);
      setSlideshowImages(data);
    } catch (error) {
      console.error('Error fetching slideshow images:', error);
      // Fallback to default images if fetching fails
      setSlideshowImages([]);
    }
  };

  useEffect(() => {
    // Initial fetch with cache-busting
    fetchProducts();
    fetchSlideshowImages();

    // Optional: Set up auto-refresh every 30 seconds to catch database updates
    const interval = setInterval(() => {
      fetchProducts();
      fetchSlideshowImages();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Mainpage products={products} slideshowImages={slideshowImages} isLoading={isLoading} />} />
          <Route path="/login" element={<Login />} />
          <Route path="/newaccount" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/buy" element={<Buy />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/product/:id" element={<Product products={products} isLoading={isLoading} />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
