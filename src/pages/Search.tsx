import { useState, useEffect } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { BraiderProfile } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search as SearchIcon, 
  MapPin, 
  Star, 
  Filter, 
  SlidersHorizontal, 
  ArrowRight, 
  X, 
  ChevronDown,
  Clock,
  DollarSign,
  CheckCircle2
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../lib/utils";

export default function Search() {
  const [braiders, setBraiders] = useState<BraiderProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("All Styles");
  const [showFilters, setShowFilters] = useState(false);
  
  // Advanced Filters
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [minRating, setMinRating] = useState(0);
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  useEffect(() => {
    const fetchBraiders = async () => {
      try {
        const q = query(collection(db, "users"), where("role", "==", "braider"));
        const querySnapshot = await getDocs(q);
        const braiderList: any[] = [];
        
        for (const doc of querySnapshot.docs) {
          const userData = doc.data();
          const braiderDoc = await getDocs(query(collection(db, "braiders"), where("uid", "==", doc.id)));
          const braiderData = braiderDoc.docs[0]?.data() || {};
          braiderList.push({ ...userData, ...braiderData });
        }
        
        setBraiders(braiderList);
      } catch (error) {
        console.error("Error fetching braiders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBraiders();
  }, []);

  const filteredBraiders = braiders.filter(b => {
    const matchesSearch = b.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         b.location?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStyle = selectedStyle === "All Styles" || 
                        b.services?.some(s => s.category.toLowerCase() === selectedStyle.toLowerCase() || 
                                             s.name.toLowerCase().includes(selectedStyle.toLowerCase()));
    
    const matchesPrice = true; // Simplified for now as price is per service
    const matchesRating = (b.rating || 5.0) >= minRating;
    
    return matchesSearch && matchesStyle && matchesRating;
  });

  const styles = ["All Styles", "Knotless", "Locs", "Stitch", "Fulani", "Boho", "Box Braids"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero Search Section */}
      <div className="relative overflow-hidden rounded-[40px] bg-zinc-900/50 border border-white/5 p-8 md:p-16">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-accent-purple/10 to-transparent blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-1/2 h-full bg-gradient-to-r from-accent-green/10 to-transparent blur-3xl -z-10" />
        
        <div className="max-w-2xl space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tighter leading-none">
              Discover Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-purple via-white to-accent-green italic">
                Signature Style
              </span>
            </h1>
            <p className="text-xl text-zinc-400 max-w-lg">
              The world's most elite braiders, curated for the modern aesthetic. 
              Book your next masterpiece today.
            </p>
          </motion.div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative group">
              <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-accent-green transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Search by name, location, or style..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-3xl py-5 pl-16 pr-6 text-lg focus:ring-2 focus:ring-accent-purple/50 focus:border-accent-purple transition-all outline-none"
              />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`px-8 py-5 rounded-3xl border flex items-center justify-center gap-3 font-bold transition-all ${showFilters ? 'bg-white text-black border-white' : 'bg-zinc-800/50 border-white/10 hover:bg-zinc-800'}`}
            >
              <SlidersHorizontal size={20} />
              Filters
            </button>
          </div>
        </div>
      </div>

      {/* Quick Style Filter */}
      <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
        {styles.map((style) => (
          <button 
            key={style}
            onClick={() => setSelectedStyle(style)}
            className={`px-8 py-3 rounded-full whitespace-nowrap transition-all border font-medium ${
              selectedStyle === style 
                ? "bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.3)]" 
                : "bg-zinc-900/50 border-white/5 text-zinc-400 hover:border-white/20"
            }`}
          >
            {style}
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Sidebar Filters / Mobile Drawer */}
        <AnimatePresence>
          {showFilters && (
            <>
              {/* Mobile Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowFilters(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden"
              />
              
              <motion.aside 
                initial={{ opacity: 0, x: -100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className={cn(
                  "space-y-8 shrink-0 z-[60]",
                  "fixed inset-y-0 left-0 w-[85vw] max-w-sm bg-zinc-950 p-8 overflow-y-auto lg:relative lg:inset-auto lg:w-80 lg:bg-transparent lg:p-0 lg:overflow-visible lg:z-0"
                )}
              >
                <div className="p-8 rounded-[32px] bg-zinc-900/50 border border-white/5 space-y-10 lg:sticky lg:top-24">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold">Refine Search</h3>
                    <button onClick={() => setShowFilters(false)} className="text-zinc-500 hover:text-white">
                      <X size={20} />
                    </button>
                  </div>

                {/* Rating Filter */}
                <div className="space-y-4">
                  <label className="text-sm font-bold uppercase tracking-widest text-zinc-500">Minimum Rating</label>
                  <div className="flex gap-2">
                    {[4, 4.5, 4.8, 5].map((rating) => (
                      <button
                        key={rating}
                        onClick={() => setMinRating(rating)}
                        className={`flex-1 py-3 rounded-2xl border transition-all flex flex-col items-center justify-center gap-1 ${
                          minRating === rating ? 'bg-accent-purple/20 border-accent-purple text-white' : 'bg-black/20 border-white/5 text-zinc-500 hover:border-white/20'
                        }`}
                      >
                        <Star size={14} className={minRating === rating ? 'fill-accent-purple' : ''} />
                        <span className="text-xs font-bold">{rating}+</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Availability Toggle */}
                <div className="flex items-center justify-between p-4 rounded-2xl bg-black/20 border border-white/5">
                  <div className="space-y-1">
                    <p className="font-bold">Available Now</p>
                    <p className="text-xs text-zinc-500">Show active slots only</p>
                  </div>
                  <button 
                    onClick={() => setOnlyAvailable(!onlyAvailable)}
                    className={`w-12 h-6 rounded-full transition-all relative ${onlyAvailable ? 'bg-accent-green' : 'bg-zinc-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${onlyAvailable ? 'left-7' : 'left-1'}`} />
                  </button>
                </div>

                <button 
                  onClick={() => {
                    setMinRating(0);
                    setOnlyAvailable(false);
                    setSelectedStyle("All Styles");
                    setSearchTerm("");
                  }}
                  className="w-full py-4 rounded-2xl border border-white/10 text-zinc-400 font-bold hover:bg-white/5 transition-all"
                >
                  Reset All
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

        {/* Results Grid */}
        <div className="flex-1 space-y-8">
          <div className="flex items-center justify-between">
            <p className="text-zinc-500 font-medium">
              Showing <span className="text-white font-bold">{filteredBraiders.length}</span> elite braiders
            </p>
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-400">
              Sort by: 
              <button className="flex items-center gap-1 text-white hover:text-accent-purple transition-colors">
                Recommended <ChevronDown size={16} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-[500px] rounded-[40px] bg-zinc-900/50 animate-pulse border border-white/5" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {filteredBraiders.map((braider, i) => (
                <motion.div 
                  key={braider.uid}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="group relative rounded-[48px] bg-white/[0.02] border border-white/5 overflow-hidden hover:border-white/20 transition-all duration-700 hover:bg-white/[0.04]"
                >
                  {/* Image Section */}
                  <div className="h-80 relative overflow-hidden bg-deep-navy">
                    <img 
                      src={braider.photoURL || `https://picsum.photos/seed/style-${braider.uid}/1000/1000`} 
                      alt={braider.displayName} 
                      className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-105 grayscale group-hover:grayscale-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-midnight via-transparent to-transparent opacity-80" />
                    
                    {/* Floating Badges */}
                    <div className="absolute top-8 left-8 flex gap-3">
                      <div className="glass px-5 py-2.5 rounded-full flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] backdrop-blur-3xl border border-white/10">
                        <Star size={12} className="text-gold-accent fill-gold-accent shadow-[0_0_10px_rgba(201,154,46,0.5)]" />
                        {braider.rating?.toFixed(1) || "5.0"}
                      </div>
                      {braider.stripeAccountId && (
                        <div className="glass px-5 py-2.5 rounded-full flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] backdrop-blur-3xl border border-white/10 text-glow-lavender">
                          <CheckCircle2 size={12} />
                          Verified Artist
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Content Section */}
                  <div className="p-10 space-y-8">
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <h3 className="text-4xl font-display font-bold tracking-tighter uppercase italic text-ice-white group-hover:text-white transition-colors">
                          {braider.displayName}
                        </h3>
                        <div className="flex items-center gap-2.5 text-white/30 font-black uppercase tracking-[0.2em] text-[9px] italic">
                          <MapPin size={14} className="text-electric-violet" />
                          {braider.location || "Urban Studio, NY"}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20 italic">Curated from</p>
                        <p className="text-3xl font-display font-medium text-ice-white italic">
                          ${braider.services?.length ? Math.min(...braider.services.map(s => s.price)) : "—"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {braider.services?.slice(0, 2).map((s: any) => (
                        <span key={s.id} className="px-5 py-2 rounded-full bg-white/5 border border-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-white/40 italic">
                          {s.name}
                        </span>
                      ))}
                      {braider.services?.length > 2 && (
                        <span className="px-5 py-2 rounded-full bg-white/5 border border-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-white/20 italic">
                          +{braider.services.length - 2} Options
                        </span>
                      )}
                    </div>

                    <div className="pt-6 flex items-center gap-6">
                      <Link 
                        to={`/braider/${braider.uid}`}
                        className="flex-1 bg-white text-black py-6 rounded-full font-black uppercase tracking-[0.3em] text-[10px] flex items-center justify-center gap-4 hover:bg-electric-violet hover:text-white transition-all duration-700 shadow-2xl shadow-black group/btn"
                      >
                        Reserve Session
                        <ArrowRight size={16} className="group-hover/btn:translate-x-2 transition-transform" />
                      </Link>
                      <button className="p-6 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all duration-700 text-white/30 hover:text-white">
                        <Clock size={20} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {!loading && filteredBraiders.length === 0 && (
            <div className="text-center py-32 space-y-6 rounded-[40px] bg-zinc-900/30 border border-dashed border-white/10">
              <div className="w-24 h-24 bg-zinc-800 rounded-full flex items-center justify-center mx-auto">
                <SearchIcon size={40} className="text-zinc-600" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">No Masters Found</h2>
                <p className="text-zinc-500 max-w-sm mx-auto">
                  We couldn't find any braiders matching your current filters. 
                  Try expanding your search or resetting filters.
                </p>
              </div>
              <button 
                onClick={() => {
                  setSearchTerm("");
                  setSelectedStyle("All Styles");
                  setMinRating(0);
                }}
                className="px-8 py-4 bg-white text-black rounded-2xl font-bold hover:bg-accent-green transition-all"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
