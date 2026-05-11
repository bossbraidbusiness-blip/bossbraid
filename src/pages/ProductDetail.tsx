import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, 
  ShoppingBag, 
  ChevronLeft, 
  Plus, 
  Minus, 
  Check, 
  ArrowRight,
  Shield,
  Truck,
  RotateCcw,
  Heart
} from 'lucide-react';
import { Product } from '../types';
import { cn } from '../lib/utils';
import { cartService } from '../services/cartService';
import { toast } from 'sonner';
import { auth } from '../firebase';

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
    minOrderQuantity: 10,
    inventoryCount: 500,
    image: "https://picsum.photos/seed/hair1/800/800",
    description: "Premium pre-stretched braiding hair for knotless and feed-in styles. Tangle-free and lightweight.",
    rating: 4.9,
    reviewCount: 120,
    usageStyles: ["Knotless Braids", "Feed-in Braids"],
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
    minOrderQuantity: 5,
    inventoryCount: 200,
    image: "https://picsum.photos/seed/edge1/800/800",
    description: "24-hour extreme hold with no flake or buildup. Infused with argan oil for healthy edges.",
    rating: 4.8,
    reviewCount: 350,
    usageStyles: ["Polished Edges", "Sleek Ponytails"],
    markets: ["Los Angeles", "Atlanta"],
    isPromoted: false,
    isVerified: true,
    createdAt: new Date().toISOString()
  }
];

export default function ProductDetail() {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const product = useMemo(() => {
    return MOCK_PRODUCTS.find(p => p.id === id) || MOCK_PRODUCTS[0];
  }, [id]);

  const handleAddToCart = async () => {
    if (!auth.currentUser) {
      toast.error("Please sign in to add items to cart");
      return;
    }

    setIsAdding(true);
    try {
      await cartService.addToCart(product, quantity);
      setIsAdded(true);
      toast.success(`${product.name} added to cart`);
      setTimeout(() => setIsAdded(false), 2000);
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error("Failed to add item to cart");
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Navigation */}
        <Link 
          to="/supplies" 
          className="inline-flex items-center gap-4 text-white/40 hover:text-white transition-colors mb-12 group"
        >
          <div className="p-3 bg-white/5 rounded-2xl group-hover:bg-white/10 transition-all">
            <ChevronLeft size={20} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">Back to Supplies</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Image Gallery */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="aspect-square bg-white/[0.02] border border-white/10 rounded-[48px] overflow-hidden group">
              <img 
                src={product.image} 
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-square bg-white/[0.02] border border-white/10 rounded-3xl overflow-hidden cursor-pointer hover:border-accent-purple transition-all">
                  <img 
                    src={`https://picsum.photos/seed/product-${i}/400/400`} 
                    alt="Gallery"
                    className="w-full h-full object-cover opacity-40 hover:opacity-100 transition-opacity"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ))}
            </div>
          </motion.div>

          {/* Product Info */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            <div className="mb-8">
              <p className="text-[10px] font-black uppercase tracking-widest text-accent-purple mb-4">{product.brand}</p>
              <h1 className="text-6xl font-black uppercase tracking-tighter leading-none mb-6">{product.name}</h1>
              
              <div className="flex items-center gap-6 mb-8">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={16} className={cn(s <= Math.floor(product.rating) ? "fill-accent-gold text-accent-gold" : "text-white/10")} />
                    ))}
                  </div>
                  <span className="text-sm font-bold">{product.rating}</span>
                </div>
                <span className="text-white/20 text-sm">•</span>
                <span className="text-white/40 text-sm font-medium">{product.reviewCount} verified reviews</span>
              </div>

              <p className="text-4xl font-black tracking-tighter mb-10">${product.price}</p>
              
              <div className="p-8 bg-white/[0.02] border border-white/10 rounded-[32px] mb-10">
                <p className="text-white/60 text-lg leading-relaxed mb-8">
                  {product.description}
                </p>
                
                <div className="space-y-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Best for styles:</p>
                  <div className="flex flex-wrap gap-2">
                    {product.usageStyles.map(style => (
                      <span key={style} className="px-4 py-2 bg-white/5 rounded-full text-[10px] font-black uppercase tracking-widest text-white/60">
                        {style}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-6 mt-auto">
              <div className="flex gap-6">
                <div className="flex items-center bg-white/[0.02] border border-white/10 rounded-2xl p-2 h-16">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-4 hover:bg-white/5 rounded-xl transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-12 text-center font-black text-xl">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-4 hover:bg-white/5 rounded-xl transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button 
                  onClick={handleAddToCart}
                  className={cn(
                    "flex-1 h-16 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 transition-all",
                    isAdded 
                      ? "bg-accent-green text-black" 
                      : "bg-white text-black hover:bg-accent-purple hover:text-white"
                  )}
                >
                  {isAdded ? (
                    <>
                      <Check size={16} /> Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={16} /> Add to Cart — ${(product.price * quantity).toFixed(2)}
                    </>
                  )}
                </button>

                <button className="h-16 w-16 bg-white/[0.02] border border-white/10 rounded-2xl flex items-center justify-center hover:bg-white/5 transition-all group">
                  <Heart size={20} className="text-white/40 group-hover:text-red-500 transition-colors" />
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/5">
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                    <Truck size={20} className="text-white/40" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Fast Shipping</p>
                </div>
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                    <Shield size={20} className="text-white/40" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Secure Payment</p>
                </div>
                <div className="flex flex-col items-center text-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                    <RotateCcw size={20} className="text-white/40" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Easy Returns</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
