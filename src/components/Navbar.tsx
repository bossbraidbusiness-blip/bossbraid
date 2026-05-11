import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, User, LogOut, LayoutDashboard, Search } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile | null;
  dashboardLink?: React.ReactNode;
}

export default function Navbar({ user, dashboardLink }: NavbarProps) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = React.useState(false);

  const handleSignOut = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-black/50 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="text-2xl font-black uppercase tracking-tighter">
          BRAID <span className="text-accent-purple">BOSS</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-12">
          {dashboardLink}
          <Link to="/search" className="text-[10px] font-black uppercase tracking-[0.2em] hover:text-electric-violet transition-colors">Book Braids</Link>
          <Link to="/shop" className="text-[10px] font-black uppercase tracking-[0.2em] hover:text-electric-violet transition-colors">Shop</Link>
          <Link to="/supplies" className="text-[10px] font-black uppercase tracking-[0.2em] hover:text-electric-violet transition-colors">Supplies</Link>
          <Link to="/fashion" className="text-[10px] font-black uppercase tracking-[0.2em] hover:text-electric-violet transition-colors text-equity-orange">Fashion</Link>
          <Link to="/deliveries" className="text-[10px] font-black uppercase tracking-[0.2em] hover:text-electric-violet transition-colors">Deliveries</Link>
          <Link to="/trend-report" className="text-[10px] font-black uppercase tracking-[0.2em] hover:text-electric-violet transition-colors text-glow-lavender">Trend Report</Link>
          
          {user ? (
            <div className="flex items-center gap-8">
              {["seller", "braider"].includes(user.role) && (
                <Link to="/seller/dashboard" className="text-[10px] font-black uppercase tracking-[0.2em] hover:text-gold-accent transition-colors text-gold-accent">Seller HUB</Link>
              )}
              <div className="relative group">
                <button className="flex items-center gap-3 px-5 py-2.5 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-all">
                  <div className="w-6 h-6 rounded-full bg-electric-violet flex items-center justify-center overflow-hidden shadow-[0_0_15px_rgba(124,92,255,0.4)]">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
                    ) : (
                      <User size={12} className="text-white" />
                    )}
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/70">{user.displayName}</span>
                </button>
                
                <div className="absolute right-0 top-full mt-2 w-48 bg-black border border-white/10 rounded-2xl p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  <Link to="/profile" className="flex items-center gap-2 p-3 hover:bg-white/5 rounded-xl transition-colors text-xs font-bold uppercase tracking-widest">
                    <User size={14} />
                    Profile
                  </Link>
                  <button 
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2 p-3 hover:bg-red-500/10 text-red-400 rounded-xl transition-colors text-xs font-bold uppercase tracking-widest"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link to="/auth" className="px-6 py-2 bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-accent-purple hover:text-white transition-all">
              Join Now
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-black border-b border-white/10"
          >
            <div className="px-6 py-8 flex flex-col gap-6">
              {dashboardLink}
              <Link to="/search" onClick={() => setIsOpen(false)} className="text-2xl font-black uppercase tracking-tighter">Book Braids</Link>
              <Link to="/shop" onClick={() => setIsOpen(false)} className="text-2xl font-black uppercase tracking-tighter">Shop</Link>
              <Link to="/supplies" onClick={() => setIsOpen(false)} className="text-2xl font-black uppercase tracking-tighter">Supplies</Link>
              <Link to="/fashion" onClick={() => setIsOpen(false)} className="text-2xl font-black uppercase tracking-tighter text-equity-orange">Fashion</Link>
              <Link to="/deliveries" onClick={() => setIsOpen(false)} className="text-2xl font-black uppercase tracking-tighter">Deliveries</Link>
              <Link to="/trend-report" onClick={() => setIsOpen(false)} className="text-2xl font-black uppercase tracking-tighter text-glow-lavender">Trend Report</Link>
              {user ? (
                <>
                  <Link to="/profile" onClick={() => setIsOpen(false)} className="text-2xl font-black uppercase tracking-tighter">Profile</Link>
                  <button onClick={handleSignOut} className="text-2xl font-black uppercase tracking-tighter text-red-400 text-left">Sign Out</button>
                </>
              ) : (
                <Link to="/auth" onClick={() => setIsOpen(false)} className="text-2xl font-black uppercase tracking-tighter text-accent-purple">Join Now</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
