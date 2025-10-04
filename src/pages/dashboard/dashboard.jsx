import React from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import Dashboard from '../../components/dashboard/dashboard'
import WorkflowDashboard from '../../components/dashboard/workflowDashboard'
import N8nCredentials from '../../components/credentials/n8nCredentials'


function DashboardPage() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      console.log('Logging out user...');
      
      // Clear localStorage tokens
      localStorage.removeItem('authmate_access_token');
      localStorage.removeItem('authmate_refresh_token');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      
      // Clear chrome storage if available
      if (typeof chrome !== 'undefined' && chrome.storage) {
        try {
          chrome.storage.local.remove(['authmate_access_token', 'authmate_refresh_token'], () => {
            if (chrome.runtime.lastError) {
              console.warn('Chrome storage clear error:', chrome.runtime.lastError);
            } else {
              console.log('Chrome storage cleared successfully');
            }
          });
        } catch (chromeError) {
          console.warn('Chrome storage not available:', chromeError);
        }
      }
      
      console.log('Tokens cleared, redirecting to landing page...');
      
      // Use React Router navigate instead of window.location
      navigate('/', { replace: true });
      
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback to window location if navigate fails
      window.location.href = '/';
    }
  };

  return (
    <>
    <div className='min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-gray-900 p-4 relative overflow-hidden'>
      <div className="absolute top-4 right-4 z-50">
        <button 
          onClick={handleLogout}
          className='group bg-red-500/80 hover:bg-red-500 backdrop-blur-lg border border-red-400/30 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-all duration-200 hover:scale-105 shadow-lg'
        >
          <LogOut className="w-4 h-4 group-hover:rotate-12 transition-transform" />
          Logout
        </button>
      </div>
      <Dashboard />
      <N8nCredentials />
      <WorkflowDashboard />
    </div>
    </>
  )
}

export default DashboardPage
