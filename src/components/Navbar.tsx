/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { Leaf, User as UserIcon, LogOut, Menu, X, BarChart2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/dashboard');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const navLinks = [
    { name: 'Templates', path: '/templates' },
    { name: 'Blog', path: '/blog' },
    { name: 'Dashboard', path: '/dashboard', authRequired: true },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#5A5A40]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-1.5 bg-[#5A5A40] rounded-lg group-hover:scale-110 transition-transform">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-xl font-bold text-[#141414] tracking-tight">EcoResume</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              (!link.authRequired || user) && (
                <Link
                  key={link.name}
                  to={link.path}
                  className="text-sm font-medium text-[#141414]/70 hover:text-[#5A5A40] transition-colors"
                >
                  {link.name}
                </Link>
              )
            ))}

            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/dashboard" className="w-8 h-8 rounded-full overflow-hidden border border-[#5A5A40]/20">
                  <img src={user.photoURL || ''} alt={user.displayName || 'User'} className="w-full h-full object-cover" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-[#141414]/70 hover:text-red-600 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="bg-[#5A5A40] text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-[#4A4A30] transition-all hover:shadow-lg active:scale-95"
              >
                Sign In
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-[#5A5A40]/10 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-4">
              {navLinks.map((link) => (
                (!link.authRequired || user) && (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setIsMenuOpen(false)}
                    className="block text-base font-medium text-[#141414]/70 hover:text-[#5A5A40]"
                  >
                    {link.name}
                  </Link>
                )
              ))}
              {user ? (
                <button
                  onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                  className="flex items-center gap-2 text-red-600 font-medium"
                >
                  <LogOut className="w-5 h-5" /> Sign Out
                </button>
              ) : (
                <button
                  onClick={() => { handleLogin(); setIsMenuOpen(false); }}
                  className="w-full bg-[#5A5A40] text-white py-3 rounded-xl font-medium"
                >
                  Sign In
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
