import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { classNames } from '../../lib/utils';
import { Button } from '../ui/Button';
import { Menu, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAssessment } from '../../context/AssessmentContext';

export function Header({ onLoginClick }: { onLoginClick: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { activeSession } = useAssessment();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const publicNavigation = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/#about' },
    { name: 'Assessment', href: '/#assessment' },
    { name: 'Contact', href: '/#contact' },
  ];

  const protectedNavigation = [
    { name: 'Take Test', href: '/dashboard' },
    { name: 'Manage Questions', href: '/manage-questions' },
    { name: 'Test History', href: '/history' },
    { name: 'Settings', href: '/settings' },
  ];

  const currentNavigation = user ? protectedNavigation : publicNavigation;

  return (
    <header className="bg-white border-b border-gray-200 shrink-0">
      <div className="h-1 w-full bg-[#E31837]"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 outline-none focus-visible:ring-2 focus-visible:ring-[#E31837] rounded-sm p-1 -ml-1">
              <div className="w-10 h-10 bg-[#E31837] flex items-center justify-center rounded-sm shrink-0">
                <span className="text-white font-bold text-2xl leading-none">H</span>
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-gray-900 font-extrabold text-lg tracking-tight">HONDA</span>
                <span className="text-gray-500 text-[10px] uppercase font-semibold tracking-widest">Cars India</span>
              </div>
            </Link>
          </div>
          
          <nav className="hidden md:flex space-x-8 items-center">
            {currentNavigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={classNames(
                  "text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#E31837] rounded-sm px-2 py-1",
                  location.pathname === item.href || (item.href !== '/' && location.pathname.includes(item.href))
                    ? "text-[#E31837] font-semibold"
                    : "text-gray-600 hover:text-gray-900"
                )}
              >
                {item.name}
              </Link>
            ))}
            
            {user ? (
              <div className="flex items-center space-x-4 border-l border-gray-200 pl-8">
                {activeSession && (
                  <div className="text-xs uppercase font-bold tracking-widest mr-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-sm flex flex-col">
                    <span className="block text-[9px] text-gray-400">Active Candidate</span>
                    <span className="text-[#E31837]">{activeSession.candidateName}</span>
                  </div>
                )}
                <div className="text-xs text-gray-500 uppercase font-bold tracking-widest mr-2">
                  <span className="block text-[10px] text-gray-400">Admin</span>
                  {user.username}
                </div>
                <Button onClick={handleLogout} variant="outline" size="sm" className="space-x-2">
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </Button>
              </div>
            ) : (
              <Button onClick={onLoginClick} variant="primary">
                Take Test
              </Button>
            )}
          </nav>

          <div className="flex items-center md:hidden">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {currentNavigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="block px-3 py-2 rounded-sm text-sm font-bold uppercase tracking-widest text-gray-700 hover:text-[#E31837] hover:bg-gray-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <div className="px-3 py-2 flex flex-col space-y-2 border-t border-gray-100 pt-4 mt-2">
              {user ? (
                <>
                  {activeSession && (
                    <div className="px-3 py-2 text-xs uppercase font-bold tracking-widest bg-gray-50 border border-gray-200 rounded-sm mb-2">
                      <span className="block text-[9px] text-gray-400">Active Candidate</span>
                      <span className="text-[#E31837]">{activeSession.candidateName}</span>
                    </div>
                  )}
                  <div className="px-3 py-2 text-xs text-gray-500 uppercase font-bold tracking-widest">
                    Logged in as: {user.username}
                  </div>
                  <Button onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }} variant="outline" className="w-full flex justify-center space-x-2">
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </Button>
                </>
              ) : (
                <Button onClick={() => {
                  setIsMobileMenuOpen(false);
                  onLoginClick();
                }} variant="primary" className="w-full">
                  Take Test
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
