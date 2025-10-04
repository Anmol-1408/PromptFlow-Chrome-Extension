import React, { useEffect, Suspense, useState } from 'react';
import { MemoryRouter, Routes, Route, useNavigate, Navigate } from 'react-router-dom';

// Custom ProtectedRoute component for extension
const ExtensionProtectedRoute = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // null = loading
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check localStorage first
        const localToken = localStorage.getItem('accessToken');
        
        if (localToken) {
          setIsAuthenticated(true);
          return;
        }

        // Check chrome storage if available
        if (typeof chrome !== 'undefined' && chrome.storage) {
          chrome.storage.local.get(['accessToken'], (result) => {
            if (chrome.runtime.lastError) {
              console.warn('Chrome storage error:', chrome.runtime.lastError);
              setIsAuthenticated(false);
              return;
            }
            
            if (result.authmate_access_token) {
              setIsAuthenticated(true);
            } else {
              setIsAuthenticated(false);
            }
          });
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Auth check error:', error);
        setIsAuthenticated(false);
      }
    };

    checkAuth();
  }, []);

  // Loading state
  if (isAuthenticated === null) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-gray-900">
        <div className="relative">
          <img
            alt="PromptFlow Logo"
            src="/icon.svg"
            className="mx-auto h-16 w-auto opacity-80 animate-pulse"
          />
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Render protected content if authenticated
  return children;
};

const Landing = React.lazy(() => import('./pages/landing/landing'));
const Dashboard = React.lazy(() => import('./pages/dashboard/dashboard'));
const LoginPage = React.lazy(() => import('./pages/login/loginPage'));
// const RegisterPage = React.lazy(() => import('./pages/register/Register'));
// const BetaAnnouncementPage = React.lazy(() => import('./pages/betaAnnouncement/betaAnnouncement'));
// const ProfilePage = React.lazy(() => import('./pages/profile/profile'));
const NotFound = React.lazy(() => import('./pages/notFound/notFound'));

function App() {
  const [isPopup, setIsPopup] = useState(false);
  const [initialRoute, setInitialRoute] = useState('/');

  useEffect(() => {
    // Check URL parameters for initial route
    const urlParams = new URLSearchParams(window.location.search);
    const routeParam = urlParams.get('route');

    console.log('URL Parameters:', urlParams.toString());
    console.log('Route Parameter:', routeParam);

    if (routeParam) {
      setInitialRoute(`/${routeParam}`);
      console.log('Setting initial route to:', `/${routeParam}`);
    }

    // Detect if running as browser extension popup
    const checkIfPopup = () => {
      const isExtension = typeof chrome !== 'undefined' && chrome.extension;
      // Updated dimensions for larger popup
      const isSmallWindow = window.innerWidth <= 600 && window.innerHeight <= 700;

      console.log('Extension check:', isExtension);
      console.log('Window dimensions:', window.innerWidth, 'x', window.innerHeight);
      console.log('Is small window:', isSmallWindow);

      // If route parameter exists, we're definitely NOT in popup mode
      if (routeParam) {
        setIsPopup(false);
        document.body.classList.remove('extension-popup');
        console.log('Route parameter exists, forcing full app mode');
        return;
      }

      if (isExtension && isSmallWindow) {
        setIsPopup(true);
        document.body.classList.add('extension-popup');
        console.log('Setting as popup mode');
        return;
      }

      // Default to full app mode
      setIsPopup(false);
      document.body.classList.remove('extension-popup');
      console.log('Setting as full app mode (default)');
    };

    checkIfPopup();
  }, []);

  // If it's a popup, show appropriate content based on auth state
  if (isPopup) {
    console.log('Rendering popup mode');
    return (

      <Suspense
        fallback={
          <div className="flex justify-center items-center min-h-screen bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-200">
            <div className="relative">
              <img
                alt="PromptFlow Logo"
                src="/favicon.svg"
                className="mx-auto h-28 w-auto opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20 animate-shimmer" />
            </div>
          </div>
        }
      >
        <MemoryRouter initialEntries={['/']} initialIndex={0}>
          <AuthRedirectHandler />
          <Routes>
            {/* Landing page for non-authenticated users */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<LoginPage />} />
            {/* <Route path="/register" element={<RegisterPage />} /> */}

            {/* Protected routes for authenticated users */}
            <Route path="/dashboard" element={
              <ExtensionProtectedRoute>
                <Dashboard />
              </ExtensionProtectedRoute>
            } />
            
            {/* Catch all - redirect to landing */}
            <Route path="*" element={<Landing />} />
          </Routes>
        </MemoryRouter>
      </Suspense>
    );
  }

  // If NOT popup mode (including when route parameter is present), show full app
  console.log('Rendering full app mode with initial route:', initialRoute);

  function AuthRedirectHandler() {
    const navigate = useNavigate();

    useEffect(() => {
      // Custom auth redirect logic for extension
      const checkAuthAndRedirect = async () => {
        try {
          const localToken = localStorage.getItem('authmate_access_token');
          
          if (!localToken && typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.get(['authmate_access_token'], (result) => {
              if (!chrome.runtime.lastError && !result.authmate_access_token) {
                // Not authenticated, stay on current route or go to login if on protected route
                const currentPath = window.location.pathname;
                if (currentPath === '/dashboard') {
                  navigate('/login');
                }
              }
            });
          } else if (!localToken) {
            // Not authenticated and no chrome storage
            const currentPath = window.location.pathname;
            if (currentPath === '/dashboard') {
              navigate('/login');
            }
          }
        } catch (error) {
          console.error('Auth redirect error:', error);
        }
      };

      checkAuthAndRedirect();
    }, [navigate]);

    return null;
  }


  return (
    <>
      <Suspense
        fallback={
          <div className="flex justify-center items-center min-h-screen bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-200">
            <div className="relative">
              <img
                alt="PromptFlow Logo"
                src="/favicon.svg"
                className="mx-auto h-28 w-auto opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20 animate-shimmer" />
            </div>
          </div>
        }
      >
        <MemoryRouter initialEntries={[initialRoute]} initialIndex={0}>
          <AuthRedirectHandler />
          <Routes>
            {/* Landing page: keep original title */}
            <Route path="/" element={<Landing />} />
            {/* Other public routes with dynamic titles */}
            <Route
              path="/login"
              element={<LoginPage />}
            />
            {/* <Route
              path="/register"
              element={<RegisterPage />}
            /> */}
            <Route path="/dashboard" element={
              <ExtensionProtectedRoute>
                <Dashboard />
              </ExtensionProtectedRoute>
            } />

            {/* Protected Routes - Uncomment when needed */}
            {/* <Route path="/*" element={
                <ExtensionProtectedRoute>
                  <Routes>
                    <Route path="/profile" element={<ProfilePage />} />
                    Add more protected routes here
                  </Routes>
                </ExtensionProtectedRoute>
              } /> */}

            <Route path="*" element={<NotFound />} />
          </Routes>
        </MemoryRouter>
      </Suspense>
    </>
  )
}

export default App
