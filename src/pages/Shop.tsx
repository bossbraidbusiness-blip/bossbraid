import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  Star, 
  ShoppingCart, 
  ArrowRight, 
  MapPin, 
  Zap, 
  ShieldCheck, 
  TrendingUp,
  ShoppingBag,
  Heart,
  LayoutGrid,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCategory, Product } from '../types';

const SHOP_CATEGORIES: ProductCategory[] = [
  "streetwear",
  "boutique",
  "jewelry",
  "shoes",
  "game-day",
  "accessories",
  "hair care",
  "bonnets"
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: "fs1",
    sellerId: "v1",
    name: "Raiders Edition Bomber Jacket",
    brand: "Noir Atelier",
    category: "streetwear",
    price: 185.00,
    description: "Premium weight satin bomber with custom chain-stitch embroidery. Raiders silver/black colorway.",
    image: "https://picsum.photos/seed/jacket1/1000/1250",
    rating: 5.0,
    reviewCount: 42,
    markets: ["Las Vegas", "Oakland"],
    isPromoted: true,
    isVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "fs2",
    sellerId: "v2",
    name: "Gilded Loc Jewelry Set",
    brand: "Equity Ornaments",
    category: "jewelry",
    price: 45.00,
    description: "Hand-crafted 18k gold plated hair jewelry. Elevate your braids with premium metalwork.",
    image: "https://picsum.photos/seed/jewelry1/1000/1250",
    rating: 4.9,
    reviewCount: 88,
    markets: ["Global"],
    isPromoted: false,
    isVerified: true,
    createdAt: new Date().toISOString()
  },
  {
    id: "fs3",
    sellerId: "v3",
    name: "Noir Silk Night Bonnet",
    brand: "Braid Boss Essentials",
    category: "bonnets",
    price: 32.00,
    description: "100% Mulberry silk bonnet. Double-layered for maximum style protection.",
    image: "https://picsum.photos/seed/bonnet1/1000/1250",
    rating: 4.8,
    reviewCount: 210,
    markets: ["Global"],
    isPromoted: true,
    isVerified: true,
    createdAt: new Date().toISOString()
  }
];

export default function Shop() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | "all">("all");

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
      {/* Editorial Hero */}
      <section className="relative h-[60vh] flex flex-col justify-center px-8 overflow-hidden">
        <div className="absolute inset-0 bg-deep-navy">
           <img 
            src="https://picsum.photos/seed/vogue-shirting/1920/1080" 
            alt="Fashion Editorial" 
            className="w-full h-full object-cover opacity-40 grayscale"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent" />
        </div>
        
        <div className="max-w-7xl mx-auto w-full relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="text-equity-orange font-black uppercase tracking-[0.4em] text-[10px] mb-8 block italic">Curated Luxury Marketplace</span>
            <h1 className="text-7xl md:text-[8rem] font-display font-medium tracking-tighter text-ice-white leading-[0.75] uppercase italic mb-8">
              Braid <br /> <span className="text-white not-italic">Shop.</span>
            </h1>
            <p className="text-2xl md:text-3xl text-ice-white/60 max-w-2xl font-light italic leading-tight mb-12">
              Book the braid. Shop the look. <br /> Get it delivered. 
            </p>
            <div className="flex gap-6">
               <button className="px-12 py-6 bg-white text-black font-black uppercase tracking-[0.3em] text-[10px] hover:bg-equity-orange hover:text-white transition-all duration-700 shadow-2xl shadow-black italic">
                 Explore Drop
               </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navigation & Search */}
      <div className="sticky top-20 z-40 bg-black/80 backdrop-blur-3xl border-y border-white/5">
        <div className="max-w-7xl mx-auto px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="relative flex-1 md:w-96">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/30" size={18} />
            <input 
              type="text" 
              placeholder="Search boutique, fashion, or accessories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/10 rounded-full py-4 pl-14 pr-8 text-sm focus:outline-none focus:border-equity-orange transition-all font-light italic"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button 
              onClick={() => setSelectedCategory("all")}
              className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap ${selectedCategory === "all" ? 'bg-white text-black shadow-[0_0_20px_rgba(255,138,61,0.2)]' : 'bg-white/5 text-white/40 border border-white/5'}`}
            >
              The Hub
            </button>
            {SHOP_CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap ${selectedCategory === cat ? 'bg-white text-black shadow-[0_0_20px_rgba(255,138,61,0.2)]' : 'bg-white/5 text-white/40 border border-white/5'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Drop Section */}
      <section className="px-8 py-24 bg-white/[0.01]">
         <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-16 border-b border-white/5 pb-8">
               <div className="space-y-2">
                 <h2 className="text-4xl font-display font-bold uppercase italic tracking-tighter">Elite Marketplace</h2>
                 <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">Institutional Scale Logistics</p>
               </div>
               <div className="flex gap-4">
                  <LayoutGrid size={20} className="text-white/20" />
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
               <AnimatePresence mode='popLayout'>
                 {filteredProducts.map((product, idx) => (
                   <motion.div
                     key={product.id}
                     layout
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     exit={{ opacity: 0, scale: 0.9 }}
                     transition={{ duration: 0.8, delay: idx * 0.1 }}
                     className="group relative rounded-[48px] bg-white/[0.02] border border-white/5 overflow-hidden hover:border-white/20 transition-all duration-700 hover:bg-white/[0.04]"
                   >
                     <div className="aspect-[4/5] relative overflow-hidden bg-deep-navy">
                        <img 
                          src={product.image} 
                          alt={product.name} 
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-[1.5s] group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-transparent to-transparent opacity-80" />
                        
                        <div className="absolute top-8 left-8 flex gap-3">
                           <div className="glass px-5 py-2.5 rounded-full flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] backdrop-blur-3xl border border-white/10 italic">
                             <Sparkles size={12} className="text-equity-orange shadow-[0_0_10px_rgba(255,138,61,0.5)]" />
                             Verified Brand
                           </div>
                        </div>

                        <button className="absolute top-8 right-8 p-6 rounded-full bg-black/40 backdrop-blur-3xl border border-white/10 text-white/40 hover:text-white transition-all">
                           <Heart size={20} />
                        </button>
                     </div>

                     <div className="p-10 space-y-8">
                        <div className="space-y-4">
                           <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 italic">{product.brand}</span>
                              <div className="flex items-center gap-2 text-gold-accent">
                                 <Star size={12} fill="currentColor" />
                                 <span className="text-xs font-bold">{product.rating}</span>
                              </div>
                           </div>
                           <h3 className="text-3xl font-display font-medium tracking-tighter text-ice-white uppercase italic group-hover:text-white transition-colors">
                              {product.name}
                           </h3>
                           <p className="text-ice-white/40 font-light italic text-sm leading-relaxed line-clamp-2">
                             {product.description}
                           </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-white/5 pt-8">
                           <div className="space-y-1">
                              <p className="text-4xl font-display font-medium text-ice-white italic">${product.price}</p>
                              <p className="text-[9px] text-white/20 font-black uppercase tracking-[0.2em] italic">Market Rate</p>
                           </div>
                           <button className="p-6 rounded-full bg-white text-black hover:bg-equity-orange hover:text-white transition-all duration-700 shadow-2xl">
                              <ShoppingCart size={20} />
                           </button>
                        </div>
                     </div>
                   </motion.div>
                 ))}
               </AnimatePresence>
            </div>
         </div>
      </section>

      {/* Complete The Look AI Section */}
      <section className="px-8 py-32 bg-midnight relative overflow-hidden">
         <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-equity-orange/5 blur-[120px] rounded-full" />
         <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center relative z-10">
            <div className="space-y-12">
               <span className="text-equity-orange font-black uppercase tracking-[0.4em] text-[10px] block italic">AI Stylist Engine</span>
               <h2 className="text-6xl md:text-8xl font-display font-bold tracking-tighter leading-[0.8] uppercase italic text-white">COMPLETE <br /> THE LOOK.</h2>
               <p className="text-2xl text-white/50 font-light leading-relaxed italic max-w-xl">
                 Our AI engine analyzes your upcoming braid sessions and orchestrates the perfect fashion and accessory ensemble. Zero friction, elite style.
               </p>
               <div className="space-y-8">
                  <div className="flex items-start gap-8 group">
                     <div className="w-16 h-16 rounded-3xl bg-white/[0.03] border border-white/5 flex items-center justify-center shrink-0 group-hover:border-equity-orange/40 transition-all">
                        <Zap size={28} className="text-equity-orange" />
                     </div>
                     <div className="space-y-2">
                        <h4 className="text-2xl font-display font-bold uppercase italic tracking-tighter">Instant Curation</h4>
                        <p className="text-white/30 font-light italic">Automatic recommendations based on session complexity.</p>
                     </div>
                  </div>
                  <div className="flex items-start gap-8 group">
                     <div className="w-16 h-16 rounded-3xl bg-white/[0.03] border border-white/5 flex items-center justify-center shrink-0 group-hover:border-equity-orange/40 transition-all">
                        <ShoppingBag size={28} className="text-gold-accent" />
                     </div>
                     <div className="space-y-2">
                        <h4 className="text-2xl font-display font-bold uppercase italic tracking-tighter">Unified Delivery</h4>
                        <p className="text-white/30 font-light italic">One-click fulfillment for your entire look.</p>
                     </div>
                  </div>
               </div>
            </div>
            
            <div className="relative aspect-square">
               <div className="absolute inset-x-8 -top-8 -bottom-8 border border-white/10 rounded-[64px] rotate-[5deg] z-0" />
               <div className="absolute inset-0 bg-deep-navy rounded-[64px] overflow-hidden shadow-2xl z-10">
                  <img 
                    src="https://picsum.photos/seed/editorial-braids-fashion/1200/1200" 
                    alt="AI Style Hub" 
                    className="w-full h-full object-cover grayscale opacity-60"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                  <div className="absolute bottom-12 left-12 right-12 p-10 glass rounded-[40px] border border-white/20 backdrop-blur-3xl space-y-6">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-equity-orange flex items-center justify-center text-white font-bold italic shadow-[0_0_15px_#FF8A3D]">AI</div>
                        <h5 className="text-xl font-display font-bold uppercase italic tracking-tight">Knotless Bundle</h5>
                     </div>
                     <div className="space-y-3">
                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30">Components Included:</p>
                        <div className="flex flex-wrap gap-2">
                           <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-[0.1em] text-white/50 italic">Noir Hair x 10</span>
                           <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-[0.1em] text-white/50 italic">Raiders Bomber</span>
                           <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-[0.1em] text-white/50 italic">Edge Gel</span>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </section>
    </div>
  );
}
