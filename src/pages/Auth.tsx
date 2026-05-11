import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db, googleProvider } from "../firebase";
import { signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { motion } from "motion/react";
import { Mail, Lock, User, ArrowRight, ShieldCheck, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { UserRole } from "../types";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let userCredential;
      if (isLogin) {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Create user profile in Firestore
        await setDoc(doc(db, "users", userCredential.user.uid), {
          uid: userCredential.user.uid,
          email,
          displayName,
          role,
          createdAt: new Date().toISOString(),
        });
        if (role === "braider") {
          await setDoc(doc(db, "braiders", userCredential.user.uid), {
            uid: userCredential.user.uid,
            services: [],
            gallery: [],
            rating: 5.0,
            reviewCount: 0,
            availability: {},
          });
        }
      }
      toast.success(isLogin ? "Welcome back!" : "Account created successfully!");
      navigate(role === "braider" ? "/dashboard" : "/");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const userDoc = await getDoc(doc(db, "users", result.user.uid));
      if (!userDoc.exists()) {
        // New user from Google
        await setDoc(doc(db, "users", result.user.uid), {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName,
          photoURL: result.user.photoURL,
          role: "customer", // Default to customer
          createdAt: new Date().toISOString(),
        });
      }
      toast.success("Signed in with Google!");
      navigate("/");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card w-full max-w-md p-10 space-y-8 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-liquid-purple/20 blur-3xl rounded-full"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-liquid-green/10 blur-3xl rounded-full"></div>

        <div className="text-center space-y-2 relative z-10">
          <h1 className="text-4xl font-display font-bold tracking-tighter">
            {isLogin ? "Welcome Back" : "Join the Tribe"}
          </h1>
          <p className="text-gray-400">
            {isLogin ? "Sign in to your BraidBoss account" : "Start your braiding journey today"}
          </p>
        </div>

        {!isLogin && (
          <div className="flex gap-4 p-1 glass rounded-2xl relative z-10">
            <button 
              onClick={() => setRole("customer")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${role === "customer" ? "liquid-gradient font-bold" : "hover:bg-white/5"}`}
            >
              <UserCheck size={18} />
              Customer
            </button>
            <button 
              onClick={() => setRole("braider")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${role === "braider" ? "liquid-gradient font-bold" : "hover:bg-white/5"}`}
            >
              <ShieldCheck size={18} />
              Braider
            </button>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4 relative z-10">
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-400">Display Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input 
                  type="text" 
                  required 
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full glass bg-transparent border-none focus:ring-2 focus:ring-liquid-purple rounded-2xl py-3 pl-12 pr-4"
                  placeholder="Your name"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full glass bg-transparent border-none focus:ring-2 focus:ring-liquid-purple rounded-2xl py-3 pl-12 pr-4"
                placeholder="email@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full glass bg-transparent border-none focus:ring-2 focus:ring-liquid-purple rounded-2xl py-3 pl-12 pr-4"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full liquid-gradient py-4 rounded-2xl font-bold text-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
          >
            {loading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : (
              <>
                {isLogin ? "Sign In" : "Create Account"}
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </form>

        <div className="relative z-10">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-liquid-dark px-2 text-gray-500">Or continue with</span>
          </div>
        </div>

        <button 
          onClick={handleGoogleSignIn}
          className="w-full glass py-4 rounded-2xl font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-3 relative z-10"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          Google
        </button>

        <p className="text-center text-gray-400 text-sm relative z-10">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-liquid-purple font-bold hover:underline"
          >
            {isLogin ? "Sign Up" : "Sign In"}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
