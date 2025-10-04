import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import HeroImg from '../../assets/Hero.webp';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Bot,
  Loader2,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

import { AuthMateClient, tokenStorage } from 'authmate';

// Replace with your actual AuthMate API key
const apiKey = import.meta.env.VITE_AUTHMATE_API_KEY;

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  const [isPopupContext, setIsPopupContext] = React.useState(false);

  React.useEffect(() => {
    const checkContext = () => {
      const isSmall = window.innerWidth <= 600 && window.innerHeight <= 700;
      setIsPopupContext(isSmall);
    };
    checkContext();
    window.addEventListener('resize', checkContext);
    return () => window.removeEventListener('resize', checkContext);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setErrors({}); // Clear previous errors

    try {
      const payload = {
        email: formData.email,
        password: formData.password
      };

      // Login with JWT
      const loginRes = await AuthMateClient.loginWithJWT(apiKey, payload);

      console.log('Login submitted:', formData);
      console.log('JWT Login Response:', loginRes);
      
      if (loginRes && loginRes.data && loginRes.data.tokens) {
        // Store tokens safely
        try {
          localStorage.setItem('accessToken', loginRes.data.tokens.access);
          localStorage.setItem('refreshToken', loginRes.data.tokens.refresh);
        } catch (storageError) {
          console.warn('localStorage not available:', storageError);
        }

        // Store in chrome storage if available
        if (typeof chrome !== 'undefined' && chrome.storage) {
          try {
            chrome.storage.local.set({ 
              accessToken: loginRes.data.tokens.access, 
              refreshToken: loginRes.data.tokens.refresh 
            }, () => {
              if (chrome.runtime.lastError) {
                console.warn('Chrome storage error:', chrome.runtime.lastError);
              }
            });
          } catch (chromeError) {
            console.warn('Chrome storage not available:', chromeError);
          }
        }

        // Handle successful login here
        navigate('/dashboard');
      } else {
        throw new Error('Invalid response format from authentication service');
      }

    } catch (error) {
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed. Please try again.';
      
      if (error.response) {
        // Server responded with error
        if (error.response.status === 401) {
          errorMessage = 'Invalid email or password.';
        } else if (error.response.status === 429) {
          errorMessage = 'Too many login attempts. Please try again later.';
        } else if (error.response.status >= 500) {
          errorMessage = 'Server error. Please try again later.';
        } else if (error.response.data && error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-purple-900 to-gray-900 relative overflow-hidden ${isPopupContext ? 'px-4 py-6 min-h-[600px]' : 'px-6 py-12'}`}>
      {/* Background Effects & Hero Image */}
      <div className="absolute inset-0 -z-10">
        <div className="relative h-full w-full overflow-hidden">
          <img
            src={HeroImg}
            alt="Hero Background"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70 dark:opacity-100 opacity-0"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/30 via-transparent to-purple-900/30 dark:opacity-100 opacity-20"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white/20 dark:opacity-0 opacity-100"></div>
        </div>
      </div>
      {/* Main Login Card */}
      <div className={`w-full mx-auto relative z-10 ${isPopupContext ? 'max-w-2xl px-4 py-8' : 'max-w-md px-8 py-12'}`}>
        <div className="bg-gray-900/80 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl flex flex-col items-center p-8">
          {/* Header */}
          <motion.div variants={fadeInUp} className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-700 to-purple-700 rounded-2xl flex items-center justify-center shadow-lg">
                <Bot className="w-8 h-8 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Welcome Back</h1>
            <p className="text-gray-400">Sign in to your PromptFlow account</p>
          </motion.div>

          {/* General Error Message */}
          {errors.general && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <span className="text-red-300">{errors.general}</span>
            </motion.div>
          )}

          {/* Login Form */}
          <motion.form variants={fadeInUp} onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-white">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className={`w-5 h-5 transition-colors duration-200 ${focusedField === 'email' ? 'text-blue-400' : 'text-gray-400'
                    }`} />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  className={`w-full pl-12 pr-4 py-4 bg-gray-800 border-2 rounded-xl text-white placeholder-gray-400 transition-all duration-200 focus:outline-none ${errors.email
                    ? 'border-red-400 focus:border-red-400'
                    : focusedField === 'email'
                      ? 'border-blue-400 focus:ring-4 focus:ring-blue-400/20'
                      : 'border-white/20 hover:border-white/40'
                    }`}
                  placeholder="Enter your email"
                />
                {errors.email && (
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                    <AlertCircle className="w-5 h-5 text-red-400" />
                  </div>
                )}
              </div>
              {errors.email && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-400 text-sm flex items-center gap-1"
                >
                  <AlertCircle className="w-4 h-4" />
                  {errors.email}
                </motion.p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-white">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className={`w-5 h-5 transition-colors duration-200 ${focusedField === 'password' ? 'text-blue-400' : 'text-gray-400'
                    }`} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  className={`w-full pl-12 pr-12 py-4 bg-gray-800 border-2 rounded-xl text-white placeholder-gray-400 transition-all duration-200 focus:outline-none ${errors.password
                    ? 'border-red-400 focus:border-red-400'
                    : focusedField === 'password'
                      ? 'border-blue-400 focus:ring-4 focus:ring-blue-400/20'
                      : 'border-white/20 hover:border-white/40'
                    }`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
                {errors.password && (
                  <div className="absolute inset-y-0 right-12 pr-4 flex items-center">
                    <AlertCircle className="w-5 h-5 text-red-400" />
                  </div>
                )}
              </div>
              {errors.password && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-400 text-sm flex items-center gap-1"
                >
                  <AlertCircle className="w-4 h-4" />
                  {errors.password}
                </motion.p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-200 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-white/20 bg-white/10 text-blue-500 focus:ring-blue-500 focus:ring-offset-0"
                />
                Remember me
              </label>
              <a href="#" className="text-sm text-blue-300 hover:text-blue-400 transition-colors">
                Forgot password?
              </a>
            </div>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className={`w-full py-4 rounded-xl font-semibold text-white transition-all duration-200 flex items-center justify-center gap-2 ${loading
                ? 'bg-gray-600 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 shadow-lg hover:shadow-xl transform hover:scale-105'
                }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </motion.form>


          {/* <motion.div variants={fadeInUp} className="my-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/20"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white/10 text-gray-400 rounded-full">Or continue with</span>
              </div>
            </div>
          </motion.div>

         
          <motion.div variants={fadeInUp} className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-2 py-3 px-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all duration-200 text-white">
              <Github className="w-5 h-5" />
              GitHub
            </button>
            <button className="flex items-center justify-center gap-2 py-3 px-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl transition-all duration-200 text-white">
              <Chrome className="w-5 h-5" />
              Google
            </button>
          </motion.div> */}

          {/* Sign Up Link */}
          <motion.div variants={fadeInUp} className="mt-8 text-center">
            <p className="text-gray-300">
              Don't have an account?{' '}
              <a target='_blank' href="https://promptflow.me/register" className="text-blue-300 hover:text-blue-400 font-medium transition-colors">
                Sign up for free
              </a>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Login;
