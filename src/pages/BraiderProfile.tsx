import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, collection, query, where, getDocs, addDoc, limit } from "firebase/firestore";
import { db, auth } from "../firebase";
import { BraiderProfile, Service, Booking } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  Star, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  ArrowLeft, 
  Share2, 
  Heart,
  Calendar as CalendarIcon,
  ChevronRight,
  ShieldCheck,
  MessageSquare,
  Info,
  X,
  ShoppingBag,
  Plus,
  Check,
  Settings,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";
import { Product } from "../types";
import { cn } from "../lib/utils";
import { favoriteService } from "../services/favoriteService";

export default function BraiderProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [braider, setBraider] = useState<BraiderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isDeposit, setIsDeposit] = useState(false);
  const [depositAmount, setDepositAmount] = useState(50);

  useEffect(() => {
    const fetchBraider = async () => {
      if (!id) return;
      try {
        const userDoc = await getDoc(doc(db, "users", id));
        if (!userDoc.exists()) {
          toast.error("Braider not found");
          navigate("/search");
          return;
        }
        const userData = userDoc.data();
        
        const braiderQuery = query(collection(db, "braiders"), where("uid", "==", id));
        const braiderSnap = await getDocs(braiderQuery);
        const braiderData = braiderSnap.docs[0]?.data() || {};
        
        setBraider({ ...userData, ...braiderData } as BraiderProfile);

        // Fetch recommended products for this braider
        const productsQuery = query(collection(db, "products"), limit(5)); // Simplified: just fetch some products for now
        const productsSnap = await getDocs(productsQuery);
        const productsList = productsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setRecommendedProducts(productsList);

        // Check if favorite
        if (auth.currentUser) {
          const favStatus = await favoriteService.isFavorite(auth.currentUser.uid, id);
          setIsFavorite(favStatus);
        }
      } catch (error) {
        console.error("Error fetching braider:", error);
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchBraider();
  }, [id, navigate]);

  const toggleFavorite = async () => {
    if (!auth.currentUser) {
      toast.error("Please login to save favorites");
      navigate("/auth");
      return;
    }
    if (!id) return;

    try {
      const newStatus = await favoriteService.toggleFavorite(auth.currentUser.uid, id);
      setIsFavorite(newStatus);
      toast.success(newStatus ? "Added to favorites" : "Removed from favorites");
    } catch (error) {
      toast.error("Failed to update favorites");
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      toast.error("Please login to book");
      navigate("/auth");
      return;
    }
    if (!selectedService || !bookingDate || !bookingTime) {
      toast.error("Please fill all booking details");
      return;
    }

    setIsSubmitting(true);
    try {
      const totalPrice = selectedService.price + recommendedProducts
        .filter(p => selectedProducts.includes(p.id))
        .reduce((acc, p) => acc + p.price, 0);

      const bookingData: any = {
        customerId: auth.currentUser.uid,
        braiderId: id!,
        serviceId: selectedService.id,
        date: bookingDate,
        time: bookingTime,
        status: "pending",
        totalPrice,
        depositPaid: isDeposit,
        depositAmount: isDeposit ? depositAmount : 0,
        productIds: selectedProducts,
        createdAt: new Date().toISOString(),
      };

      // Create booking in Firestore
      const bookingRef = await addDoc(collection(db, "bookings"), bookingData);

      // Call Stripe Checkout API
      const checkoutItems = [
        {
          name: selectedService.name,
          description: `Service booking for ${bookingDate} @ ${bookingTime}`,
          price: selectedService.price,
          quantity: 1
        },
        ...recommendedProducts
          .filter(p => selectedProducts.includes(p.id))
          .map(p => ({
            name: p.name,
            description: p.brand,
            price: p.price,
            quantity: 1
          }))
      ];

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: checkoutItems,
          successUrl: `${window.location.origin}/booking/${bookingRef.id}/success`,
          cancelUrl: `${window.location.origin}/braider/${id}`,
          braiderStripeAccountId: braider.stripeAccountId,
          feeTier: braider.feeTier || 0.15,
          isDeposit,
          depositAmount: isDeposit ? depositAmount : 0
        })
      });

      const session = await response.json();
      
      if (session.url) {
        // In a real app, we'd redirect to Stripe
        // window.location.href = session.url;
        
        // For this demo, we'll just show the calculation and success
        console.log("Stripe Session Calculation:", session.calculation);
        toast.success(`Booking request sent! Platform Fee: $${session.calculation.platformFee}`);
        setIsBookingModalOpen(false);
        setSelectedService(null);
      } else {
        throw new Error("Failed to create checkout session");
      }
    } catch (error) {
      console.error("Booking error:", error);
      toast.error("Failed to create booking");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDuration = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h}h`;
    return `${m}m`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-12 h-12 border-4 border-accent-purple border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!braider) return null;

  return (
    <div className="min-h-screen bg-black pb-20">
      {/* Hero Header */}
      <div className="relative h-[50vh] overflow-hidden">
        <img 
          src={braider.photoURL || `https://picsum.photos/seed/${braider.uid}/1920/1080`} 
          alt={braider.displayName}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
        
        <div className="absolute top-8 left-8 right-8 flex justify-between items-center">
          <button 
            onClick={() => navigate(-1)}
            className="p-4 rounded-full glass hover:bg-white/10 transition-all"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex gap-4">
            {auth.currentUser?.uid === id && (
              <button 
                onClick={() => navigate("/dashboard/settings")}
                className="px-8 py-4 rounded-full bg-midnight/60 border border-gold-accent/30 text-gold-accent flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.2em] backdrop-blur-3xl hover:bg-gold-accent hover:text-midnight transition-all duration-700 shadow-2xl shadow-black"
              >
                <Settings size={18} />
                Manage Profile
              </button>
            )}
            <button className="p-4 rounded-full glass hover:bg-white/10 transition-all">
              <Share2 size={24} />
            </button>
            <button 
              onClick={toggleFavorite}
              className={cn(
                "p-4 rounded-full glass transition-all",
                isFavorite ? "text-red-500 bg-red-500/10" : "text-white hover:bg-white/10"
              )}
            >
              <Heart size={24} className={isFavorite ? "fill-red-500" : ""} />
            </button>
          </div>
        </div>

        <div className="absolute bottom-12 left-8 right-8 max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-3">
              {braider.reviewCount > 50 && braider.rating >= 4.8 && (
                <div className="px-4 py-1.5 rounded-full bg-accent-green text-black text-xs font-black uppercase tracking-widest">
                  Elite Master
                </div>
              )}
              {braider.reviewCount > 0 ? (
                <div className="flex items-center gap-1 text-yellow-400 font-bold">
                  <Star size={16} className="fill-yellow-400" />
                  {braider.rating?.toFixed(1)} ({braider.reviewCount} reviews)
                </div>
              ) : (
                <div className="flex items-center gap-1 text-zinc-400 font-bold">
                  <Star size={16} />
                  New Artist (0 reviews)
                </div>
              )}
            </div>
            <h1 className="text-6xl md:text-8xl font-display font-medium tracking-tighter text-ice-white">
              {braider.displayName}
            </h1>
            <div className="flex flex-wrap items-center gap-6 text-ice-white/60 font-medium">
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-electric-violet" />
                {braider.location || "Urban Studio, NY"}
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-glow-lavender" />
                Verified Professional
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-20 grid grid-cols-1 lg:grid-cols-3 gap-20">
        {/* Left Column: Bio & Services */}
        <div className="lg:col-span-2 space-y-24">
          <section className="space-y-8">
            <h2 className="text-3xl font-display font-bold tracking-tight text-white uppercase italic">Artist Statement</h2>
            <p className="text-2xl text-ice-white/70 leading-relaxed max-w-3xl font-light">
              {braider.bio || "Dedicated to the art of craftsmanship and the celebration of cultural identity through premium braiding services."}
            </p>
          </section>

          <section className="space-y-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
              <div className="space-y-3">
                <h2 className="text-6xl font-display font-bold tracking-tighter uppercase italic">Service Menu</h2>
                <p className="text-ice-white/40 font-bold tracking-[0.2em] uppercase text-[10px]">Precision Artistry & Protective Styling</p>
              </div>
              <div className="flex items-center gap-2 text-zinc-400 font-bold text-sm">
                <span className="w-12 h-[1px] bg-white/20"></span>
                {braider.services?.length || 0} OPTIONS AVAILABLE
              </div>
            </div>
            
            <div className="grid gap-8">
              {braider.services && braider.services.length > 0 ? (
                braider.services.map((service) => (
                  <motion.div 
                    key={service.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="group relative"
                  >
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-10 p-10 rounded-[48px] bg-white/[0.02] border border-white/5 hover:border-white/20 transition-all duration-700 hover:bg-white/[0.04] group/item">
                      <div className="flex flex-col md:flex-row items-start md:items-center gap-10 flex-1">
                        <div className="relative w-40 h-40 rounded-[32px] overflow-hidden shrink-0 border border-white/10 group-hover/item:border-white/30 transition-all duration-700">
                          <img 
                            src={service.image || `https://picsum.photos/seed/braid-${service.id}/500/500`} 
                            alt={service.name}
                            className="w-full h-full object-cover transition-transform duration-1000 group-hover/item:scale-110"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-700" />
                        </div>
                        
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <div className="flex items-center gap-4">
                              <h3 className="text-4xl font-display font-medium tracking-tighter text-ice-white group-hover/item:text-white transition-colors uppercase italic">{service.name}</h3>
                              <span className="px-4 py-1.5 rounded-full bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-white/40 border border-white/10">
                                {service.category}
                              </span>
                            </div>
                            <p className="text-ice-white/60 text-lg leading-relaxed max-w-xl font-light italic">"{service.description}"</p>
                          </div>
                          
                          <div className="flex items-center gap-8">
                            <div className="flex items-center gap-2.5 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">
                              <Clock size={14} className="text-electric-violet" />
                              {formatDuration(service.duration)}
                            </div>
                            <div className="w-1.5 h-1.5 rounded-full bg-white/10" />
                            <div className="flex items-center gap-2.5 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">
                              <ShieldCheck size={14} className="text-glow-lavender" />
                              Elite Craftsmanship
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-8 border-t md:border-t-0 border-white/5 pt-8 md:pt-0">
                        <div className="text-left md:text-right">
                          <p className="text-5xl font-display font-medium tracking-tighter text-ice-white italic">${service.price}</p>
                          <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.2em] mt-2 italic">Standard Rate</p>
                        </div>
                        <button 
                          onClick={() => {
                            setSelectedService(service);
                            setIsBookingModalOpen(true);
                          }}
                          className="px-12 py-6 bg-white text-black rounded-full font-black uppercase tracking-[0.2em] text-[10px] hover:bg-electric-violet hover:text-white transition-all duration-500 hover:scale-[1.05] active:scale-[0.98] shadow-2xl shadow-black"
                        >
                          Reserve Session
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="p-16 rounded-[40px] bg-zinc-900/20 border border-white/5 border-dashed flex flex-col items-center justify-center text-center space-y-4">
                  <div className="p-4 rounded-full bg-white/5 text-zinc-500">
                    <Info size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xl font-bold">No services listed yet</p>
                    <p className="text-zinc-500">This braider hasn't added any services to their menu.</p>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="space-y-12">
            <div className="flex items-end justify-between border-b border-white/10 pb-6">
              <h2 className="text-4xl font-display font-bold tracking-tight uppercase italic">Portfolio Gallery</h2>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Visual Excellence</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {(braider.gallery?.length ? braider.gallery : [1, 2, 3, 4, 5, 6]).map((img, i) => (
                <div key={i} className="aspect-[4/5] rounded-[32px] overflow-hidden border border-white/5 group relative">
                  <img 
                    src={typeof img === 'string' ? img : `https://picsum.photos/seed/braid-${braider.uid}-${i}/800/1000`} 
                    alt="Portfolio"
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Sticky Info */}
        <div className="space-y-8">
          <div className="p-10 rounded-[48px] bg-zinc-900/40 border border-white/10 space-y-10 sticky top-24 backdrop-blur-3xl">
            <div className="space-y-6">
              <h3 className="text-2xl font-display font-bold uppercase italic tracking-tight">Booking Policy</h3>
              <ul className="space-y-6 text-sm text-ice-white/60">
                <li className="flex gap-4">
                  <CheckCircle2 size={18} className="text-electric-violet shrink-0" />
                  <span className="font-light leading-relaxed tracking-wide">Non-refundable $25 deposit required for all exclusive sessions.</span>
                </li>
                <li className="flex gap-4">
                  <CheckCircle2 size={18} className="text-electric-violet shrink-0" />
                  <span className="font-light leading-relaxed tracking-wide">Hair must be meticulously prepared unless service includes a wash.</span>
                </li>
                <li className="flex gap-4">
                  <CheckCircle2 size={18} className="text-electric-violet shrink-0" />
                  <span className="font-light leading-relaxed tracking-wide">15-minute grace period for arrivals. Respect the craft.</span>
                </li>
              </ul>
            </div>

            <div className="h-px bg-white/5" />

            <div className="space-y-4">
              <h3 className="text-xl font-bold">Location</h3>
              <div className="aspect-video rounded-2xl bg-zinc-800 flex items-center justify-center border border-white/5 overflow-hidden relative">
                <img 
                  src="https://picsum.photos/seed/map/400/200" 
                  alt="Map" 
                  className="w-full h-full object-cover opacity-50"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="p-3 bg-accent-purple rounded-full shadow-[0_0_20px_rgba(168,85,247,0.5)]">
                    <MapPin size={24} className="text-white" />
                  </div>
                </div>
              </div>
              <p className="text-sm text-zinc-400 text-center">{braider.location || "123 Braider Lane, Brooklyn, NY"}</p>
            </div>

            <button className="w-full py-5 rounded-3xl border border-white/10 font-bold flex items-center justify-center gap-3 hover:bg-white/5 transition-all">
              <MessageSquare size={20} />
              Message Braider
            </button>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {isBookingModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsBookingModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-zinc-900 border border-white/10 rounded-[40px] overflow-hidden shadow-2xl"
            >
              <div className="p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold tracking-tight">Book Appointment</h3>
                  <button onClick={() => setIsBookingModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full">
                    <X size={24} />
                  </button>
                </div>

                <div className="p-6 rounded-3xl bg-white/5 border border-white/5 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10">
                    <img 
                      src={selectedService?.image || `https://picsum.photos/seed/${selectedService?.id}/200/200`} 
                      alt={selectedService?.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg leading-tight">{selectedService?.name}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <p className="text-accent-green font-bold">${selectedService?.price}</p>
                      <div className="w-1 h-1 rounded-full bg-zinc-700" />
                      <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1">
                        <Clock size={12} /> {selectedService ? formatDuration(selectedService.duration) : ""}
                      </p>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleBooking} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Select Date</label>
                    <input 
                      type="date" 
                      required
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 outline-none focus:border-accent-purple transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-zinc-500">Select Time</label>
                    <div className="grid grid-cols-3 gap-2">
                      {["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"].map((time) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setBookingTime(time)}
                          className={`py-3 rounded-xl border font-bold text-sm transition-all ${
                            bookingTime === time ? 'bg-accent-purple border-accent-purple text-white' : 'bg-black/20 border-white/5 text-zinc-500 hover:border-white/20'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                      <div className="space-y-1">
                        <label className="text-xs font-black uppercase tracking-[0.3em] text-equity-orange italic">AI Style Engine</label>
                        <h4 className="text-xl font-display font-medium uppercase italic tracking-tight">Complete The Look</h4>
                      </div>
                      <Sparkles size={18} className="text-equity-orange" />
                    </div>
                    
                    <div className="space-y-8 max-h-[400px] overflow-y-auto pr-4 no-scrollbar">
                      {/* Hair & Supplies */}
                      <div className="space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 italic">Essential Foundation</p>
                        <div className="grid grid-cols-1 gap-3">
                          {recommendedProducts.filter(p => ["braiding hair", "edge control", "gels"].includes(p.category)).map((product) => (
                            <button
                              key={product.id}
                              type="button"
                              onClick={() => {
                                setSelectedProducts(prev => 
                                  prev.includes(product.id) 
                                    ? prev.filter(id => id !== product.id) 
                                    : [...prev, product.id]
                                );
                              }}
                              className={cn(
                                "flex items-center gap-4 p-5 rounded-[24px] border transition-all duration-500 text-left group",
                                selectedProducts.includes(product.id) 
                                  ? "bg-equity-orange/10 border-equity-orange shadow-2xl shadow-equity-orange/10" 
                                  : "bg-white/[0.03] border-white/5 hover:border-white/20"
                              )}
                            >
                              <div className="w-16 h-16 rounded-[16px] overflow-hidden border border-white/10 shrink-0 bg-deep-navy">
                                <img src={product.image} alt={product.name} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" />
                              </div>
                              <div className="flex-1">
                                <p className="font-bold text-sm text-ice-white group-hover:text-white transition-colors uppercase italic">{product.name}</p>
                                <p className="text-[9px] font-black uppercase tracking-[0.1em] text-white/30 mt-1 italic">${product.price} • {product.brand}</p>
                              </div>
                              {selectedProducts.includes(product.id) ? (
                                <div className="p-2 rounded-full bg-equity-orange text-white">
                                  <Check size={14} />
                                </div>
                              ) : (
                                <div className="p-2 rounded-full bg-white/5 text-white/20 group-hover:text-white transition-colors">
                                  <Plus size={14} />
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Fashion & Outfits */}
                      <div className="space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 italic">Curated Ensemble</p>
                        <div className="grid grid-cols-1 gap-3">
                          {/* Mocking some fashion products for the demo look */}
                          {[
                            { id: "f1", name: "Silver Streetwear Set", price: 125, brand: "Raiders Collab", image: "https://picsum.photos/seed/fit1/400/400" },
                            { id: "f2", name: "Gilded Hoop Collection", price: 38, brand: "Noir Jewelry", image: "https://picsum.photos/seed/acc1/400/400" }
                          ].map((product) => (
                            <button
                              key={product.id}
                              type="button"
                              onClick={() => {
                                setSelectedProducts(prev => 
                                  prev.includes(product.id) 
                                    ? prev.filter(id => id !== product.id) 
                                    : [...prev, product.id]
                                );
                              }}
                              className={cn(
                                "flex items-center gap-4 p-5 rounded-[24px] border transition-all duration-500 text-left group",
                                selectedProducts.includes(product.id) 
                                  ? "bg-gold-accent/10 border-gold-accent shadow-2xl shadow-gold-accent/10" 
                                  : "bg-white/[0.03] border-white/5 hover:border-white/20"
                              )}
                            >
                              <div className="w-16 h-16 rounded-[16px] overflow-hidden border border-white/10 shrink-0 bg-deep-navy">
                                <img src={product.image} alt={product.name} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" />
                              </div>
                              <div className="flex-1">
                                <p className="font-bold text-sm text-ice-white group-hover:text-white transition-colors uppercase italic">{product.name}</p>
                                <p className="text-[9px] font-black uppercase tracking-[0.1em] text-white/30 mt-1 italic">${product.price} • {product.brand}</p>
                              </div>
                              {selectedProducts.includes(product.id) ? (
                                <div className="p-2 rounded-full bg-gold-accent text-black">
                                  <Check size={14} />
                                </div>
                              ) : (
                                <div className="p-2 rounded-full bg-white/5 text-white/20 group-hover:text-white transition-colors">
                                  <Plus size={14} />
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 p-6 rounded-3xl bg-accent-purple/5 border border-accent-purple/10">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="font-bold text-sm">Pay Deposit Only</p>
                        <p className="text-xs text-zinc-500">Secure your spot with a partial payment</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsDeposit(!isDeposit)}
                        className={cn(
                          "w-12 h-6 rounded-full transition-all relative",
                          isDeposit ? "bg-accent-purple" : "bg-zinc-700"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                          isDeposit ? "left-7" : "left-1"
                        )} />
                      </button>
                    </div>
                    {isDeposit && (
                      <div className="pt-2 flex items-center gap-4">
                        <label className="text-xs font-bold text-zinc-400">Deposit Amount:</label>
                        <div className="flex-1 flex gap-2">
                          {[25, 50, 75].map(amt => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => setDepositAmount(amt)}
                              className={cn(
                                "px-4 py-2 rounded-xl text-xs font-bold border transition-all",
                                depositAmount === amt ? "bg-accent-purple border-accent-purple text-white" : "bg-black/20 border-white/5 text-zinc-500"
                              )}
                            >
                              ${amt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4">
                    <button 
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full liquid-gradient py-5 rounded-3xl font-bold text-lg flex items-center justify-center gap-3 hover:scale-[1.02] transition-transform disabled:opacity-50"
                    >
                      {isSubmitting ? "Processing..." : "Confirm Booking Request"}
                      <ChevronRight size={20} />
                    </button>
                    <p className="text-center text-[10px] text-zinc-500 mt-4 uppercase tracking-widest font-bold">
                      By booking, you agree to the braider's policy
                    </p>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Sticky CTA */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 p-6 bg-black/80 backdrop-blur-xl border-t border-white/10 z-40">
        <button 
          onClick={() => {
            if (braider.services && braider.services.length > 0) {
              setSelectedService(braider.services[0]);
              setIsBookingModalOpen(true);
            } else {
              toast.error("No services available to book");
            }
          }}
          className="w-full py-5 bg-white text-black rounded-3xl font-black uppercase tracking-widest text-xs shadow-[0_0_30px_rgba(255,255,255,0.2)]"
        >
          Book Now — Starting at ${braider.services?.[0]?.price || "0"}
        </button>
      </div>
    </div>
  );
}
