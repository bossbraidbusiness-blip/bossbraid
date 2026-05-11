import { useState, useEffect } from "react";
import { collection, query, where, getDocs, doc, getDoc, updateDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { Booking, UserProfile, BraiderProfile } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, Clock, MapPin, User, Settings, LogOut, ChevronRight, Star, MessageCircle, Heart, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { signOut } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
import { favoriteService } from "../services/favoriteService";

export default function Profile() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [favorites, setFavorites] = useState<BraiderProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"bookings" | "favorites" | "settings">("bookings");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) return;
      try {
        const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
        if (userDoc.exists()) {
          setUser(userDoc.data() as UserProfile);
        }

        const q = query(collection(db, "bookings"), where("customerId", "==", auth.currentUser.uid));
        const snapshot = await getDocs(q);
        setBookings(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Booking)));

        // Fetch Favorites
        const favIds = await favoriteService.getFavorites(auth.currentUser.uid);
        if (favIds.length > 0) {
          const braiderPromises = favIds.map(async (id) => {
            const uDoc = await getDoc(doc(db, "users", id));
            const bQuery = query(collection(db, "braiders"), where("uid", "==", id));
            const bSnap = await getDocs(bQuery);
            const bData = bSnap.docs[0]?.data() || {};
            return { ...uDoc.data(), ...bData } as BraiderProfile;
          });
          const braiderList = await Promise.all(braiderPromises);
          setFavorites(braiderList);
        }
      } catch (error) {
        console.error("Profile fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSignOut = async () => {
    await signOut(auth);
    navigate("/");
  };

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><div className="w-12 h-12 border-4 border-liquid-purple border-t-liquid-green rounded-full animate-spin"></div></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      {/* Profile Header */}
      <div className="glass-card p-10 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-liquid-purple/10 blur-3xl rounded-full"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-liquid-green/5 blur-3xl rounded-full"></div>

        <div className="w-32 h-32 rounded-full glass flex items-center justify-center overflow-hidden border-4 border-white/10 shadow-2xl relative z-10">
          {user?.photoURL ? <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" /> : <User size={48} className="text-gray-500" />}
        </div>
        
        <div className="text-center md:text-left space-y-2 relative z-10 flex-1">
          <h1 className="text-4xl font-display font-bold tracking-tighter">{user?.displayName}</h1>
          <p className="text-gray-400">{user?.email}</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-4 pt-2">
            <span className="px-4 py-1 glass rounded-full text-xs font-bold uppercase tracking-widest text-liquid-green">{user?.role}</span>
            <span className="px-4 py-1 glass rounded-full text-xs font-bold uppercase tracking-widest text-gray-400">Joined {user?.createdAt ? format(new Date(user.createdAt), "MMM yyyy") : "N/A"}</span>
          </div>
        </div>

        <div className="flex gap-4 relative z-10">
          <button onClick={() => setActiveTab("settings")} className="glass p-4 rounded-2xl hover:bg-white/10 transition-all"><Settings size={20} /></button>
          <button onClick={handleSignOut} className="glass p-4 rounded-2xl hover:bg-red-500/20 text-red-400 transition-all"><LogOut size={20} /></button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex gap-2 p-1 glass rounded-2xl w-fit">
            {(["bookings", "favorites"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-8 py-3 rounded-xl transition-all capitalize font-bold ${activeTab === tab ? "liquid-gradient" : "hover:bg-white/5"}`}
              >
                {tab}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "bookings" && (
              <motion.div 
                key="bookings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {bookings.length === 0 ? (
                  <div className="glass-card p-20 text-center space-y-4">
                    <p className="text-gray-400">No bookings found. Time for a new look?</p>
                    <button onClick={() => navigate("/search")} className="liquid-gradient px-8 py-3 rounded-2xl font-bold">Browse Braiders</button>
                  </div>
                ) : (
                  bookings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((booking) => (
                    <div key={booking.id} className="glass-card group hover:border-liquid-purple/50 transition-all">
                      <div className="flex flex-col md:flex-row justify-between gap-6">
                        <div className="flex items-center gap-6">
                          <div className="w-16 h-16 rounded-2xl bg-liquid-purple/20 flex items-center justify-center text-liquid-purple">
                            <Calendar size={28} />
                          </div>
                          <div className="space-y-1">
                            <h3 className="text-xl font-bold">Appointment #{booking.id.slice(0, 6)}</h3>
                            <div className="flex items-center gap-4 text-sm text-gray-400">
                              <span className="flex items-center gap-1"><Clock size={14} /> {booking.date} @ {booking.time}</span>
                              <span className="text-liquid-green font-bold">${booking.totalPrice}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${booking.status === "pending" ? "bg-accent-gold/20 text-accent-gold" : booking.status === "confirmed" ? "bg-liquid-green/20 text-liquid-green" : "bg-white/5 text-gray-500"}`}>
                            {booking.status}
                          </div>
                          <button className="glass p-3 rounded-xl hover:bg-white/10"><MessageCircle size={18} /></button>
                          <button className="glass p-3 rounded-xl hover:bg-white/10"><ChevronRight size={18} /></button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {activeTab === "favorites" && (
              <motion.div 
                key="favorites"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {favorites.length === 0 ? (
                  <div className="glass-card p-20 text-center space-y-4 col-span-full">
                    <p className="text-gray-400">No favorites saved yet.</p>
                    <button onClick={() => navigate("/search")} className="liquid-gradient px-8 py-3 rounded-2xl font-bold">Find Favorites</button>
                  </div>
                ) : (
                  favorites.map((braider) => (
                    <Link 
                      key={braider.uid} 
                      to={`/braider/${braider.uid}`}
                      className="glass-card group hover:border-liquid-purple/50 transition-all p-6"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden glass">
                          {braider.photoURL ? (
                            <img src={braider.photoURL} alt={braider.displayName} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-liquid-purple/10 text-liquid-purple">
                              <User size={24} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold truncate">{braider.displayName}</h4>
                          <p className="text-xs text-gray-400 truncate">{braider.location}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Star size={12} className="text-accent-gold fill-accent-gold" />
                            <span className="text-xs font-bold">{braider.rating || "5.0"}</span>
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-xl glass flex items-center justify-center group-hover:bg-liquid-purple group-hover:text-white transition-all">
                          <ArrowRight size={18} />
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <div className="glass-card space-y-6">
            <h3 className="text-xl font-bold">Account Stats</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 glass rounded-2xl text-center space-y-1">
                <div className="text-2xl font-display font-bold text-liquid-purple">{bookings.length}</div>
                <div className="text-[10px] text-gray-500 uppercase font-bold">Bookings</div>
              </div>
              <div className="p-4 glass rounded-2xl text-center space-y-1">
                <div className="text-2xl font-display font-bold text-liquid-green">0</div>
                <div className="text-[10px] text-gray-500 uppercase font-bold">Reviews</div>
              </div>
            </div>
          </div>

          <div className="glass-card p-8 bg-liquid-purple/5 space-y-4">
            <h4 className="font-bold flex items-center gap-2"><Heart className="text-red-400" /> Style Inspiration</h4>
            <p className="text-sm text-gray-400 leading-relaxed">Save styles you love to your favorites to quickly book them later.</p>
            <button onClick={() => navigate("/search")} className="w-full glass py-3 rounded-xl font-bold hover:bg-white/10">Explore Styles</button>
          </div>
        </div>
      </div>
    </div>
  );
}
