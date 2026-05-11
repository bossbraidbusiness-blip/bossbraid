import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Toaster } from 'sonner';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';
import { UserProfile } from './types';

import LandingPage from './pages/LandingPage';
import BraiderCalendar from './pages/braider/Calendar';
import SuccessHub from './pages/braider/SuccessHub';
import Academy from './pages/braider/Academy';
import OnboardingWizard from './pages/braider/OnboardingWizard';
import PaperclipDashboard from './pages/admin/PaperclipDashboard';
import Search from './pages/Search';
import BraiderProfile from './pages/BraiderProfile';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import Supplies from './pages/Supplies';
import Shop from './pages/Shop';
import SellerDashboard from './pages/seller/Dashboard';
import SupplierDashboard from './pages/supplier/Dashboard';
import SupplierOnboarding from './pages/supplier/Onboarding';
import AdminSuppliesManager from './pages/admin/SuppliesManager';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import TrendReport from './pages/TrendReport';
import Deliveries from './pages/Deliveries';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
        if (userDoc.exists()) {
          setUser(userDoc.data() as UserProfile);
        } else {
          const newUser: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || "",
            displayName: firebaseUser.displayName || "User",
            photoURL: firebaseUser.photoURL || undefined,
            role: "customer",
            createdAt: new Date().toISOString(),
          };
          setUser(newUser);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-black">
        <div className="w-16 h-16 border-4 border-accent-purple border-t-accent-green rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-black text-white font-sans selection:bg-accent-purple/30">
        <Navbar 
          user={user} 
          dashboardLink={
            user?.role === "braider" ? (
              <Link 
                to="/dashboard" 
                className="text-xs md:text-xs font-black uppercase tracking-widest hover:text-accent-purple transition-colors text-2xl md:text-xs"
              >
                Dashboard
              </Link>
            ) : user?.role === "admin" ? (
              <Link 
                to="/paperclip" 
                className="text-xs md:text-xs font-black uppercase tracking-widest hover:text-accent-purple transition-colors text-2xl md:text-xs text-accent-purple"
              >
                AI Ops
              </Link>
            ) : null
          }
        />
        <main>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/search" element={<Search />} />
            <Route path="/braider/:id" element={<BraiderProfile />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* Protected Routes */}
            <Route 
              path="/calendar" 
              element={user?.role === "braider" ? <BraiderCalendar /> : <Navigate to="/auth" />} 
            />
            <Route 
              path="/dashboard" 
              element={user?.role === "braider" ? <BraiderCalendar /> : <Navigate to="/auth" />} 
            />
            <Route 
              path="/success-hub" 
              element={user?.role === "braider" ? <SuccessHub /> : <Navigate to="/auth" />} 
            />
            <Route 
              path="/academy" 
              element={user ? <Academy /> : <Navigate to="/auth" />} 
            />
            <Route 
              path="/onboarding" 
              element={user?.role === "braider" ? <OnboardingWizard /> : <Navigate to="/auth" />} 
            />
            <Route 
              path="/paperclip" 
              element={user?.role === "admin" ? <PaperclipDashboard /> : <Navigate to="/" />} 
            />
            <Route 
              path="/profile" 
              element={user ? <Profile /> : <Navigate to="/auth" />} 
            />
            <Route path="/supplies" element={<Supplies />} />
            <Route path="/supplies/:id" element={<ProductDetail />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/fashion" element={<Shop />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/trend-report" element={<TrendReport />} />
            <Route path="/deliveries" element={<Deliveries />} />
            
            {/* Seller Ecosystem Routes */}
            <Route 
              path="/seller/onboarding" 
              element={user ? <SupplierOnboarding /> : <Navigate to="/auth" />} 
            />
            <Route 
              path="/seller/dashboard" 
              element={user && ["seller", "braider"].includes(user.role) ? <SellerDashboard /> : <Navigate to="/auth" />} 
            />
            <Route 
              path="/storefront/:id" 
              element={<BraiderProfile />} 
            />

            {/* Admin Supplies */}
            <Route 
              path="/admin/supplies" 
              element={user?.role === "admin" ? <AdminSuppliesManager /> : <Navigate to="/" />} 
            />
          </Routes>
        </main>
        <Footer />
        <Toaster position="top-center" richColors />
      </div>
    </Router>
  );
}
