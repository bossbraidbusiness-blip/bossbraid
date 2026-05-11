import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  ChevronLeft,
  CreditCard,
  ShieldCheck,
  Truck,
  Package
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartItem, Product } from '../types';
import { cn } from '../lib/utils';
import { cartService } from '../services/cartService';
import { auth } from '../firebase';
import { toast } from 'sonner';

export default function Cart() {
  const navigate = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCart = async () => {
      try {
        const cart = await cartService.getCart();
        if (cart) setItems(cart.items);
      } catch (error) {
        console.error("Failed to load cart:", error);
        toast.error("Failed to load your cart");
      } finally {
        setIsLoading(false);
      }
    };
    loadCart();
  }, []);

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + (item.product?.price || 0) * item.quantity, 0);
  }, [items]);

  const shipping = subtotal > 100 ? 0 : 5.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const updateQuantity = async (id: string, delta: number) => {
    const item = items.find(i => i.productId === id);
    if (!item) return;

    const newQuantity = Math.max(1, item.quantity + delta);
    
    // Optimistic update
    setItems(prev => prev.map(i => {
      if (i.productId === id) return { ...i, quantity: newQuantity };
      return i;
    }));

    try {
      await cartService.updateQuantity(id, newQuantity);
    } catch (error) {
      console.error("Failed to update quantity:", error);
      toast.error("Failed to update quantity");
      // Rollback
      const cart = await cartService.getCart();
      if (cart) setItems(cart.items);
    }
  };

  const removeItem = async (id: string) => {
    // Optimistic update
    setItems(prev => prev.filter(item => item.productId !== id));

    try {
      await cartService.removeFromCart(id);
      toast.success("Item removed from cart");
    } catch (error) {
      console.error("Failed to remove item:", error);
      toast.error("Failed to remove item");
      // Rollback
      const cart = await cartService.getCart();
      if (cart) setItems(cart.items);
    }
  };

  const handleCheckout = async () => {
    if (!auth.currentUser) {
      toast.error("Please sign in to checkout");
      return;
    }
    
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    
    setIsCheckingOut(true);
    
    try {
      const cartItems = items.map(item => ({
        name: item.product?.name || "Product",
        price: item.product?.price || 0,
        quantity: item.quantity,
        description: `${item.product?.brand || ""} - ${item.product?.category || "Supplies"}`
      }));
      
      const baseUrl = window.location.origin;
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartItems,
          successUrl: `${baseUrl}/checkout-success`,
          cancelUrl: `${baseUrl}/cart`,
          customerId: auth.currentUser.uid,
          metadata: {
            type: "product_purchase",
            itemCount: items.length
          }
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create checkout session");
      }
      
      const session = await response.json();
      
      // Redirect to Stripe Checkout
      if (session.url) {
        window.location.href = session.url;
        return;
      }
      
      // Fallback
      toast.success("Order placed successfully!");
      navigate("/checkout-success");
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to process checkout");
      setIsCheckingOut(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white/10 border-t-accent-purple rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6 flex flex-col items-center justify-center">
        <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center mb-8">
          <ShoppingBag size={48} className="text-white/20" />
        </div>
        <h1 className="text-5xl font-black uppercase tracking-tighter mb-4 italic">Inventory Exhausted</h1>
        <p className="text-white/40 text-xl mb-12 max-w-md text-center font-light italic">
          Looks like you haven't added any premium supplies to your queue.
        </p>
        <Link 
          to="/supplies"
          className="px-16 py-8 bg-white text-black font-black uppercase tracking-[0.2em] text-[10px] rounded-full hover:bg-electric-violet hover:text-white transition-all duration-700 flex items-center gap-4 italic"
        >
          Explore Allied Supplies <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-16">
          <Link to="/supplies" className="inline-flex items-center gap-4 text-white/40 hover:text-white transition-colors mb-12 group">
            <div className="p-3 bg-white/5 rounded-2xl group-hover:bg-white/10 transition-all">
              <ChevronLeft size={16} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] italic">Back to Supplies</span>
          </Link>
          <h1 className="text-7xl md:text-[6rem] font-display font-medium uppercase tracking-tighter leading-none italic mb-4">
            Supply <span className="text-white not-italic">Queue.</span>
          </h1>
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20 italic">Procurement Infrastructure v2.0</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-8">
            <AnimatePresence mode="popLayout">
              {items.map((item) => (
                <motion.div
                  key={item.productId}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-8 bg-white/[0.02] border border-white/10 rounded-[48px] flex flex-col md:flex-row gap-8 group hover:bg-white/[0.04] transition-all"
                >
                  <div className="w-full md:w-48 aspect-square rounded-[32px] overflow-hidden bg-white/5">
                    <img 
                      src={item.product?.image} 
                      alt={item.product?.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-accent-purple mb-2">{item.product?.brand}</p>
                        <h3 className="text-3xl font-black uppercase tracking-tighter leading-tight">{item.product?.name}</h3>
                      </div>
                      <button 
                        onClick={() => removeItem(item.productId)}
                        className="p-4 bg-white/5 rounded-2xl text-white/20 hover:text-red-500 hover:bg-red-500/10 transition-all"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                    <div className="mt-auto flex flex-col md:flex-row justify-between items-end md:items-center gap-6">
                      <div className="flex items-center bg-white/5 rounded-2xl p-1 h-14">
                        <button 
                          onClick={() => updateQuantity(item.productId, -1)}
                          className="p-3 hover:bg-white/10 rounded-xl transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-12 text-center font-black text-lg">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.productId, 1)}
                          className="p-3 hover:bg-white/10 rounded-xl transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Total</p>
                        <p className="text-3xl font-black tracking-tighter">${((item.product?.price || 0) * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div className="space-y-8">
            <div className="p-10 bg-white/[0.02] border border-white/10 rounded-[48px] sticky top-32">
              <h2 className="text-3xl font-black uppercase tracking-tighter mb-10">Summary</h2>
              
              <div className="space-y-6 mb-10">
                <div className="flex justify-between items-center">
                  <span className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Subtotal</span>
                  <span className="text-xl font-black tracking-tighter">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Shipping</span>
                  <span className="text-xl font-black tracking-tighter">${shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Estimated Tax</span>
                  <span className="text-xl font-black tracking-tighter">${tax.toFixed(2)}</span>
                </div>
                <div className="pt-6 border-t border-white/10 flex justify-between items-center">
                  <span className="text-white font-black uppercase tracking-widest text-[12px]">Total</span>
                  <span className="text-4xl font-black tracking-tighter text-accent-purple">${total.toFixed(2)}</span>
                </div>
              </div>

              <button 
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className={cn(
                  "w-full py-6 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 transition-all",
                  isCheckingOut 
                    ? "bg-white/10 text-white/40 cursor-not-allowed" 
                    : "bg-white text-black hover:bg-accent-purple hover:text-white"
                )}
              >
                {isCheckingOut ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Checkout Now <ArrowRight size={16} />
                  </>
                )}
              </button>

              <div className="mt-10 space-y-6 pt-8 border-t border-white/5">
                <div className="flex items-center gap-4 text-white/40">
                  <ShieldCheck size={20} className="text-accent-green" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Secure Stripe Checkout</span>
                </div>
                <div className="flex items-center gap-4 text-white/40">
                  <Truck size={20} className="text-accent-purple" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Free shipping over $100</span>
                </div>
                <div className="flex items-center gap-4 text-white/40">
                  <Package size={20} className="text-accent-gold" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Eco-friendly packaging</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
