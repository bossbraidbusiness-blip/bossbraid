import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase";
import { BraiderProfile, Service, Booking as BookingType } from "../types";
import { format, addDays, isSameDay, startOfDay } from "date-fns";
import { motion, AnimatePresence } from "motion/react";
import { Calendar as CalendarIcon, Clock, CreditCard, ShieldCheck, ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const TIME_SLOTS = ["09:00 AM", "10:30 AM", "12:00 PM", "01:30 PM", "03:00 PM", "04:30 PM"];

export default function Booking() {
  const { braiderId, serviceId } = useParams();
  const navigate = useNavigate();
  const [braider, setBraider] = useState<BraiderProfile | null>(null);
  const [service, setService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(new Date(), 1));
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!braiderId || !serviceId) return;
      try {
        const userDoc = await getDoc(doc(db, "users", braiderId));
        const braiderDoc = await getDoc(doc(db, "braiders", braiderId));
        
        if (userDoc.exists() && braiderDoc.exists()) {
          const bData = { ...userDoc.data(), ...braiderDoc.data() } as BraiderProfile;
          setBraider(bData);
          const s = bData.services.find(s => s.id === serviceId);
          if (s) setService(s);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load booking details");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [braiderId, serviceId]);

  const handleBooking = async () => {
    if (!auth.currentUser || !braider || !service || !selectedTime) return;
    
    setBookingLoading(true);
    try {
      const items = [{
        name: service.name,
        price: service.price,
        quantity: 1,
        description: `Braiding service with ${braider.displayName} on ${format(selectedDate, "yyyy-MM-dd")} at ${selectedTime}`
      }];
      
      const baseUrl = window.location.origin;
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          successUrl: `${baseUrl}/booking-success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${baseUrl}/booking/${braiderId}/${serviceId}`,
          braiderStripeAccountId: braider.stripeAccountId,
          feeTier: braider.feeTier || 0.15,
          isDeposit: true,
          depositAmount,
          customerId: auth.currentUser.uid,
          metadata: {
            braiderId: braider.uid,
            serviceId: service.id,
            date: format(selectedDate, "yyyy-MM-dd"),
            time: selectedTime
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
      
      // Fallback: Create booking record and show success
      const bookingData: Omit<BookingType, "id"> = {
        customerId: auth.currentUser.uid,
        braiderId: braider.uid,
        serviceId: service.id,
        date: format(selectedDate, "yyyy-MM-dd"),
        time: selectedTime,
        status: "pending",
        totalPrice: service.price,
        depositPaid: true,
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, "bookings"), bookingData);
      setStep(3);
      toast.success("Booking confirmed!");
    } catch (error) {
      console.error("Booking error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to complete booking");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-liquid-purple border-t-liquid-green rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!braider || !service) {
    return <div className="text-center py-20">Booking details not found.</div>;
  }

  const depositAmount = Math.round(service.price * 0.2);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Progress Bar */}
      <div className="flex items-center justify-between px-4">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-all ${step >= s ? "liquid-gradient" : "glass text-gray-500"}`}>
              {step > s ? <CheckCircle2 size={16} /> : s}
            </div>
            <span className={`text-sm font-bold hidden md:block ${step >= s ? "text-white" : "text-gray-500"}`}>
              {s === 1 ? "Select Time" : s === 2 ? "Payment" : "Confirmed"}
            </span>
            {s < 3 && <div className={`w-12 md:w-24 h-1 rounded-full ${step > s ? "liquid-gradient" : "bg-white/5"}`}></div>}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            <div className="lg:col-span-2 space-y-6">
              <div className="glass-card space-y-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <CalendarIcon className="text-liquid-purple" />
                  Select Date
                </h2>
                <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                  {[...Array(14)].map((_, i) => {
                    const date = addDays(new Date(), i + 1);
                    const isSelected = isSameDay(date, selectedDate);
                    return (
                      <button
                        key={i}
                        onClick={() => setSelectedDate(date)}
                        className={`flex-shrink-0 w-20 h-24 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all ${isSelected ? "liquid-gradient scale-105 shadow-lg shadow-liquid-purple/20" : "glass hover:bg-white/10"}`}
                      >
                        <span className="text-xs uppercase font-bold opacity-60">{format(date, "EEE")}</span>
                        <span className="text-2xl font-bold">{format(date, "d")}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="glass-card space-y-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Clock className="text-liquid-green" />
                  Select Time
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {TIME_SLOTS.map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`py-4 rounded-2xl font-bold transition-all ${selectedTime === time ? "liquid-gradient scale-[1.02] shadow-lg shadow-liquid-purple/20" : "glass hover:bg-white/10"}`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="glass-card space-y-6 sticky top-24">
                <h3 className="text-xl font-bold">Booking Summary</h3>
                <div className="flex items-center gap-4 p-4 glass rounded-2xl">
                  <img src={service.image || `https://picsum.photos/seed/${service.id}/100/100`} alt={service.name} className="w-16 h-16 rounded-xl object-cover" />
                  <div>
                    <div className="font-bold">{service.name}</div>
                    <div className="text-xs text-gray-400">with {braider.displayName}</div>
                  </div>
                </div>
                
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Date</span>
                    <span className="font-bold">{format(selectedDate, "MMMM d, yyyy")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Time</span>
                    <span className="font-bold">{selectedTime || "Not selected"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Duration</span>
                    <span className="font-bold">{service.duration} mins</span>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex justify-between text-lg">
                    <span className="font-bold">Total</span>
                    <span className="text-liquid-green font-bold">${service.price}</span>
                  </div>
                </div>

                <button
                  disabled={!selectedTime}
                  onClick={() => setStep(2)}
                  className="w-full liquid-gradient py-4 rounded-2xl font-bold text-lg disabled:opacity-50 disabled:scale-100 hover:scale-105 transition-transform flex items-center justify-center gap-2"
                >
                  Continue to Payment <ArrowRight size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-2xl mx-auto space-y-8"
          >
            <div className="glass-card space-y-8">
              <div className="flex items-center justify-between">
                <button onClick={() => setStep(1)} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
                  <ChevronLeft size={20} /> Back
                </button>
                <h2 className="text-2xl font-bold">Secure Checkout</h2>
                <div className="w-10"></div>
              </div>

              <div className="p-6 liquid-gradient rounded-3xl space-y-6 relative overflow-hidden">
                <div className="absolute top-[-20%] right-[-10%] w-48 h-48 bg-white/10 blur-3xl rounded-full"></div>
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <p className="text-white/60 text-sm uppercase font-bold tracking-widest">Deposit Due Now</p>
                    <h3 className="text-5xl font-display font-bold">${depositAmount}</h3>
                  </div>
                  <ShieldCheck size={48} className="text-white/40" />
                </div>
                <p className="text-sm text-white/80 leading-relaxed">
                  A 20% deposit is required to secure your booking. The remaining <span className="font-bold">${service.price - depositAmount}</span> will be paid to the braider after the service.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 uppercase tracking-wider">Card Details</label>
                  <div className="glass p-4 rounded-2xl flex items-center gap-4">
                    <CreditCard className="text-gray-500" />
                    <input type="text" placeholder="4242 4242 4242 4242" className="bg-transparent border-none focus:ring-0 w-full" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass p-4 rounded-2xl">
                    <input type="text" placeholder="MM/YY" className="bg-transparent border-none focus:ring-0 w-full" />
                  </div>
                  <div className="glass p-4 rounded-2xl">
                    <input type="text" placeholder="CVC" className="bg-transparent border-none focus:ring-0 w-full" />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <button
                  onClick={handleBooking}
                  disabled={bookingLoading}
                  className="w-full liquid-gradient py-5 rounded-2xl font-bold text-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-3 shadow-xl shadow-liquid-purple/20"
                >
                  {bookingLoading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : (
                    <>
                      Pay ${depositAmount} & Confirm
                      <ArrowRight size={20} />
                    </>
                  )}
                </button>
                <p className="text-center text-xs text-gray-500 flex items-center justify-center gap-2">
                  <ShieldCheck size={14} />
                  Payments secured by BraidBoss Stripe Integration
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-8 py-12"
          >
            <div className="w-32 h-32 liquid-gradient rounded-full mx-auto flex items-center justify-center shadow-2xl shadow-liquid-green/20 animate-morph">
              <CheckCircle2 size={64} className="text-white" />
            </div>
            
            <div className="space-y-4">
              <h2 className="text-5xl font-display font-bold tracking-tighter">You're All Set!</h2>
              <p className="text-xl text-gray-400 max-w-md mx-auto">
                Your booking with <span className="text-white font-bold">{braider.displayName}</span> is confirmed. 
                Get ready to boss up your style!
              </p>
            </div>

            <div className="glass-card max-w-md mx-auto p-8 space-y-6">
              <div className="flex justify-between items-center text-left">
                <div>
                  <div className="text-xs text-gray-500 uppercase font-bold">Appointment</div>
                  <div className="text-lg font-bold">{service.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500 uppercase font-bold">Date & Time</div>
                  <div className="text-lg font-bold">{format(selectedDate, "MMM d")} @ {selectedTime}</div>
                </div>
              </div>
              <div className="pt-4 border-t border-white/10 flex gap-4">
                <button onClick={() => navigate("/profile")} className="flex-1 glass py-3 rounded-xl font-bold hover:bg-white/10 transition-all">
                  View Booking
                </button>
                <button onClick={() => navigate("/")} className="flex-1 liquid-gradient py-3 rounded-xl font-bold hover:scale-105 transition-transform">
                  Home
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
