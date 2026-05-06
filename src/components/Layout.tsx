import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { Button, buttonVariants } from './ui/button';
import { cn } from '../lib/utils';
import { Building2, MessageSquare, LayoutDashboard, LogOut, Menu, X, Landmark, ShieldCheck, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Header = () => {
  const { user, role, name } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = React.useState(false);

  const isAdminOrStaff = role === 'admin' || role === 'staff';

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Feedback', path: '/feedback' },
    { name: 'How It Works', path: '/#how-it-works' },
    { name: 'Public Updates', path: '/updates' },
  ];

  if (isAdminOrStaff) {
    navLinks.push({ name: 'Dashboard', path: '/admin' });
  }

  const handleSignOut = () => {
    signOut(auth);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-blue-600 p-1.5 rounded-lg group-hover:bg-blue-700 transition-colors">
              <Landmark className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-blue-900">Tambo Connect AI</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                  location.pathname === link.path ? 'text-blue-600' : 'text-gray-600'
                }`}
              >
                {link.name}
              </Link>
            ))}
            {user ? (
              <div className="flex items-center gap-4 border-l pl-4 ml-4">
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{name || user.email}</p>
                  <p className="text-xs text-gray-500 capitalize">{role}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={handleSignOut} title="Sign Out">
                  <LogOut className="h-5 w-5 text-gray-400" />
                </Button>
              </div>
            ) : (
              <Link to="/login" className={cn(buttonVariants({ variant: "default", size: "sm" }), "bg-blue-600 hover:bg-blue-700")}>
                Login
              </Link>
            )}
          </nav>

          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2 text-gray-600 hover:text-blue-600">
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50"
                  onClick={() => setIsOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              {!user && (
                <Link
                  to="/login"
                  className="block px-3 py-2 rounded-md text-base font-medium text-blue-600 hover:bg-blue-50"
                  onClick={() => setIsOpen(false)}
                >
                  Login
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const Footer = () => (
  <footer className="bg-slate-900 text-slate-300 py-12 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center gap-2 mb-4 text-white">
            <Landmark className="h-6 w-6" />
            <span className="font-bold text-lg tracking-tight">Barangay Tambo, Parañaque City</span>
          </div>
          <p className="text-sm max-w-sm mb-6">
            Empowering residents through transparent feedback and AI-powered service prioritization. 
            Tambo Connect AI is committed to building a smarter, more responsive community.
          </p>
          <div className="flex gap-4">
            <ShieldCheck className="h-5 w-5 opacity-50" />
            <span className="text-xs uppercase tracking-widest opacity-50">Data Privacy Compliant</span>
          </div>
        </div>
        <div>
          <h4 className="font-bold text-white mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/feedback" className="hover:text-white transition-colors">Submit Feedback</Link></li>
            <li><Link to="/updates" className="hover:text-white transition-colors">Public Updates</Link></li>
            <li><Link to="/#how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
            <li><Link to="/login" className="hover:text-white transition-colors">Staff Login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-white mb-4">Contact Us</h4>
          <ul className="space-y-2 text-sm">
            <li>Barangay Tambo Hall, Querube St.</li>
            <li>Parañaque City, Metro Manila</li>
            <li>Phone: (02) 8XXX-XXXX</li>
            <li>Email: contact@tamboconnect.ph</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 mt-12 pt-8 text-xs text-center">
        &copy; {new Date().getFullYear()} Barangay Tambo, Parañaque City. Powered by Tambo Connect AI. All rights reserved.
      </div>
    </div>
  </footer>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900 pt-16">
      <Header />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
};
