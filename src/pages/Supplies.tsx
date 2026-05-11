import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  Star, 
  ShoppingCart, 
  ArrowRight, 
  MapPin, 
  Package, 
  Zap, 
  ShieldCheck, 
  TrendingUp,
  Tag
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCategory, Product } from '../types';

const CATEGORIES: ProductCategory[] = [
  "braiding hair", 
  "edge control", 
  "gels", 
  "beads", 
  "clips", 
  "combs", 
  "bonnets", 
  "hair care", 
  "salon tools", 
  "accessories", 
  "wholesale bundles",
  "hair products",
  "beauty bundles"
];

// Mock data for initial UI
const MOCK_PRODUCTS: Product[] = [
  {
    id: "p1",
    sellerId: "s1",
    name: "Pre-Stretched Kanekalon #1B",
    brand: "Noir Braid Co.",
    category: "braiding hair",
    price: 6.99,
    wholesalePrice: 4.50,
    description: "Premium pre-stretched braiding hair for knotless and feed-in styles. Tangle-free and lightweight.",
    image: "https://picsum.photos/seed/hair1/800/800",
    rating: 4.9,
    reviewCount: 120,
    markets: ["New York", "Chicago"],
    isPromoted: true,
    isVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "p2",
    sellerId: "s2",
    name: "Elite Edge Control - Extreme Hold",
    brand: "Glow Beauty Labs",
    category: "edge control",
    price: 12.99,
    wholesalePrice: 8.00,
    description: "24-hour extreme hold with no flake or buildup. Infused with argan oil for healthy edges.",
    image: "https://picsum.photos/seed/edge1/800/800",
    rating: 4.8,
    reviewCount: 350,
    markets: ["Los Angeles", "Atlanta"],
    isPromoted: false,
    isVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "p3",
    sellerId: "s1",
    name: "Precision Silver Parting Clips",
    brand: "Noir Braid Co.",
    category: "clips",
    price: 15.00,
    wholesalePrice: 10.00,
    description: "Heavy-duty aluminum parting clips for clean sectioning and precision artistry.",
    image: "https://picsum.photos/seed/clips1/800/800",
    rating: 4.7,
    reviewCount: 45,
    markets: ["Global"],
    isPromoted: true,
    isVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "p4",
    sellerId: "s3",
    name: "Raiders Silver & Black Bead Set",
    brand: "Vegas Custom Braids",
    category: "accessories",
    price: 25.00,
    wholesalePrice: 15.00,
    description: "Limited edition team-inspired beads. Premium metallic silver and matte black finish.",
    image: "https://picsum.photos/seed/beads1/800/800",
    rating: 5.0,
    reviewCount: 28,
    markets: ["Las Vegas", "Oakland"],
    isPromoted: true,
    isVerified: true,
    createdAt: new Date().toISOString()
  }
];

export default function Supplies() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | "all">("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    return MOCK_PRODUCTS.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           p.brand.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-black pt-24 pb-32">
      {/* Hero Section */}
      <section className="relative h-[40vh] flex flex-col justify-center px-8 overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-electric-violet/10 to-transparent z-0" />
        <div className="max-w-7xl mx-auto w-full relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="text-electric-violet font-black uppercase tracking-[0.3em] text-[10px] mb-6 block italic">Allied Supplies Marketplace</span>
            <h1 className="text-6xl md:text-[6rem] font-display font-medium tracking-tighter text-ice-white leading-[0.8] uppercase italic mb-8">
              Braid <span className="text-white not-italic">Stock.</span>
            </h1>
            <p className="text-xl md:text-2xl text-ice-white/50 max-w-2xl font-light italic leading-tight">
              Institutional-grade wholesale beauty marketplace. Premium inventory for the high-performance braider.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Navigation & Search */}
      <div className="sticky top-20 z-40 bg-black/80 backdrop-blur-3xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-96">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/30" size={18} />
              <input 
                type="text" 
                placeholder="Search products, brands, or SKUs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/[0.03] border border-white/10 rounded-full py-4 pl-14 pr-8 text-sm focus:outline-none focus:border-electric-violet transition-all font-light italic"
              />
            </div>
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`p-4 rounded-full border transition-all ${isFilterOpen ? 'bg-electric-violet border-electric-violet text-white' : 'border-white/10 text-white/40 hover:text-white'}`}
            >
              <Filter size={18} />
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 md:pb-0">
            <button 
              onClick={() => setSelectedCategory("all")}
              className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap ${selectedCategory === "all" ? 'bg-white text-black' : 'bg-white/5 text-white/40 border border-white/5'}`}
            >
              All Supplies
            </button>
            {CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap ${selectedCategory === cat ? 'bg-white text-black' : 'bg-white/5 text-white/40 border border-white/5'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-16 grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Marketplace Grid */}
        <div className="lg:col-span-3 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
            <AnimatePresence mode='popLayout'>
              {filteredProducts.map((product, idx) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                  className="group relative rounded-[40px] bg-white/[0.02] border border-white/5 overflow-hidden hover:border-white/20 transition-all duration-700"
                >
                  <div className="aspect-square relative overflow-hidden bg-deep-navy">
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-full h-full object-cover transition-transform duration-[1.5s] group-hover:scale-105 grayscale group-hover:grayscale-0"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                    
                    {product.isPromoted && (
                      <div className="absolute top-6 left-6 px-4 py-1.5 bg-gold-accent text-black text-[9px] font-black uppercase tracking-[0.2em] rounded-full flex items-center gap-2 shadow-lg italic">
                        <TrendingUp size={10} />
                        Featured
                      </div>
                    )}
                    
                    <button className="absolute top-6 right-6 p-4 rounded-full bg-black/40 backdrop-blur-xl border border-white/10 text-white/60 hover:text-white transition-all">
                      <ShoppingCart size={18} />
                    </button>
                  </div>

                  <div className="p-8 space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20 italic">{product.brand}</span>
                        <div className="flex items-center gap-1 text-gold-accent">
                          <Star size={10} fill="currentColor" />
                          <span className="text-[10px] font-bold">{product.rating}</span>
                        </div>
                      </div>
                      <h3 className="text-2xl font-display font-medium tracking-tighter text-ice-white uppercase italic leading-none group-hover:text-white transition-colors">
                        {product.name}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/5 pt-6">
                      <div className="space-y-1">
                        <p className="text-3xl font-display font-medium text-ice-white italic">${product.price}</p>
                        <p className="text-[9px] text-white/20 font-black uppercase tracking-[0.2em] italic">Retail Rate</p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-xl font-display font-medium text-electric-violet italic">${product.wholesalePrice}</p>
                        <p className="text-[9px] text-electric-violet font-black uppercase tracking-[0.2em] italic">Wholesale Rate</p>
                      </div>
                    </div>

                    <Link 
                      to={`/supplies/${product.id}`}
                      className="w-full bg-white text-black py-5 rounded-full font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-3 hover:bg-electric-violet hover:text-white transition-all duration-700 shadow-xl"
                    >
                      View Details <ArrowRight size={14} />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Sidebar: AI Recommendations & Filters */}
        <div className="space-y-10">
          {/* AI Advisor Card */}
          <div className="p-10 rounded-[48px] bg-white/[0.03] border border-white/10 space-y-8 backdrop-blur-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-electric-violet/10 blur-[60px] rounded-full" />
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-electric-violet flex items-center justify-center shadow-[0_0_20px_rgba(124,92,255,0.4)]">
                  <Zap size={24} className="text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold uppercase italic tracking-tight">AI Stock Advisor</h3>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-electric-violet">Autonomous Optimization</p>
                </div>
              </div>
              <p className="text-sm text-ice-white/60 font-light leading-relaxed italic">
                "Based on your 12 upcoming Knotless Braid sessions, you are 80% low on pre-stretched hair and edge control. Restock recommended."
              </p>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-white/20">
                  <span>Inventory Health</span>
                  <span className="text-red-400">Critical</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "22%" }}
                    className="h-full bg-red-400"
                  />
                </div>
              </div>
              <button className="w-full py-4 rounded-full border border-electric-violet/30 text-electric-violet text-[10px] font-black uppercase tracking-[0.2em] hover:bg-electric-violet hover:text-white transition-all duration-500 italic">
                Refill Essentials
              </button>
            </div>
          </div>

          {/* Supplier Matching */}
          <div className="p-10 rounded-[48px] bg-white/[0.02] border border-white/5 space-y-8">
            <h3 className="text-xl font-display font-bold uppercase italic tracking-tight border-b border-white/5 pb-6">Local Suppliers</h3>
            <div className="space-y-8">
              {[
                { name: "Noir Braid Co.", location: "New York Hub", rating: 4.9, verified: true },
                { name: "Glow Beauty Labs", location: "Atlanta Studio", rating: 4.8, verified: true },
                { name: "Vegas Custom", location: "West Coast Depot", rating: 5.0, verified: false }
              ].map((supplier, i) => (
                <div key={i} className="flex items-center justify-between group cursor-pointer">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold uppercase tracking-tight text-ice-white group-hover:text-gold-accent transition-colors">{supplier.name}</h4>
                      {supplier.verified && <ShieldCheck size={12} className="text-electric-violet" />}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-white/30 font-black uppercase tracking-[0.2em] italic">
                      <MapPin size={10} />
                      {supplier.location}
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="flex items-center gap-1 text-gold-accent">
                      <Star size={10} fill="currentColor" />
                      <span className="text-[10px] font-bold">{supplier.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/20 hover:text-white transition-colors italic group">
              View All Partners <ArrowRight size={12} className="inline ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* New Arrivals Brief */}
          <div className="p-10 rounded-[48px] bg-gold-accent/5 border border-gold-accent/10 space-y-6">
            <div className="flex items-center gap-3 text-gold-accent">
              <Tag size={18} />
              <h3 className="text-lg font-display font-bold uppercase italic tracking-tight">Wholesale Deals</h3>
            </div>
            <p className="text-xs text-ice-white/60 font-light leading-relaxed italic">
              New bulk bundles of silver Raiders accessories now available from Vegas Custom Braids. 
            </p>
            <Link to="/supplies?category=wholesale bundles" className="inline-block text-[10px] font-black uppercase tracking-[0.2em] text-gold-accent underline underline-offset-8">
              Claim 20% Discount
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
