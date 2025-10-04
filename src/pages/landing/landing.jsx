import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Hero from '../../components/dashboard/hero'

function Landing() {
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already authenticated
    const checkAuth = async () => {
      try {
        // Check chrome storage for tokens
        if (typeof chrome !== 'undefined' && chrome.storage) {
          chrome.storage.local.get(['authmate_access_token'], (result) => {
            if (chrome.runtime.lastError) {
              console.log('Chrome storage not available');
              return;
            }
            if (result.authmate_access_token) {
              navigate('/dashboard');
            }
          });
        }
        
        // Check localStorage as fallback
        const localToken = localStorage.getItem('accessToken');
        if (localToken) {
          navigate('/dashboard');
        }
      } catch (error) {
        console.log('Auth check failed:', error);
        // Continue to show landing page if auth check fails
      }
    };

    checkAuth();
  }, [navigate]);

  return (
    <div>
      <Hero />
    </div>
  )
}

export default Landing
