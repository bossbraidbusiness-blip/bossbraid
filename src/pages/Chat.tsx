import { useState, useEffect, useRef, FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { collection, query, where, getDocs, addDoc, onSnapshot, orderBy, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { ChatMessage, Booking, UserProfile } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Send, ArrowLeft, MoreVertical, Phone, Video, Calendar, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export default function Chat() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
  const [inputText, setInputText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bookingId) return;

    // Fetch booking and other user info
    const fetchInfo = async () => {
      const bookingDoc = await getDoc(doc(db, "bookings", bookingId));
      if (bookingDoc.exists()) {
        const bData = bookingDoc.data() as Booking;
        setBooking(bData);
        
        const otherId = auth.currentUser?.uid === bData.customerId ? bData.braiderId : bData.customerId;
        const uDoc = await getDoc(doc(db, "users", otherId));
        if (uDoc.exists()) {
          setOtherUser(uDoc.data() as UserProfile);
        }
      }
    };
    fetchInfo();

    // Listen for messages
    const q = query(
      collection(db, "chats"), 
      where("bookingId", "==", bookingId),
      orderBy("createdAt", "asc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage));
      setMessages(msgs);
      setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    });

    return () => unsubscribe();
  }, [bookingId]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !auth.currentUser || !bookingId) return;

    try {
      await addDoc(collection(db, "chats"), {
        bookingId,
        senderId: auth.currentUser.uid,
        text: inputText,
        createdAt: new Date().toISOString(),
      });
      setInputText("");
    } catch (error: any) {
      toast.error("Failed to send message");
    }
  };

  if (!booking || !otherUser) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-liquid-purple border-t-liquid-green rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto h-[80vh] flex flex-col glass-card p-0 overflow-hidden">
      {/* Chat Header */}
      <div className="glass p-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="hover:text-liquid-purple transition-colors">
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full liquid-gradient p-0.5">
              <div className="w-full h-full rounded-full bg-liquid-dark flex items-center justify-center overflow-hidden">
                {otherUser.photoURL ? (
                  <img src={otherUser.photoURL} alt={otherUser.displayName} className="w-full h-full object-cover" />
                ) : (
                  <div className="font-bold text-liquid-green">{otherUser.displayName[0]}</div>
                )}
              </div>
            </div>
            <div>
              <h3 className="font-bold">{otherUser.displayName}</h3>
              <p className="text-[10px] text-liquid-green flex items-center gap-1 uppercase tracking-widest font-bold">
                <ShieldCheck size={10} /> Online
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="glass p-3 rounded-full hover:bg-white/10 transition-all"><Phone size={18} /></button>
          <button className="glass p-3 rounded-full hover:bg-white/10 transition-all"><Video size={18} /></button>
          <button className="glass p-3 rounded-full hover:bg-white/10 transition-all"><MoreVertical size={18} /></button>
        </div>
      </div>

      {/* Booking Info Banner */}
      <div className="bg-liquid-purple/10 px-6 py-3 flex items-center justify-between text-xs font-bold border-b border-liquid-purple/20">
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-liquid-purple" />
          Appointment: {format(new Date(booking.date), "MMM dd")} @ {booking.time}
        </div>
        <span className="text-liquid-purple uppercase tracking-widest">Status: {booking.status}</span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
        {messages.map((msg, i) => {
          const isMe = msg.senderId === auth.currentUser?.uid;
          return (
            <motion.div 
              key={msg.id}
              initial={{ opacity: 0, x: isMe ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[70%] space-y-1`}>
                <div className={`p-4 rounded-2xl ${isMe ? "liquid-gradient rounded-tr-none" : "glass rounded-tl-none"}`}>
                  <p className="text-sm leading-relaxed">{msg.text}</p>
                </div>
                <p className={`text-[10px] text-gray-500 ${isMe ? "text-right" : "text-left"}`}>
                  {format(new Date(msg.createdAt), "HH:mm")}
                </p>
              </div>
            </motion.div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="glass p-6 border-t border-white/10">
        <div className="glass-card p-2 flex items-center gap-4 border-none">
          <input 
            type="text" 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..." 
            className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder:text-gray-500 px-4"
          />
          <button 
            type="submit"
            disabled={!inputText.trim()}
            className="liquid-gradient p-4 rounded-2xl hover:scale-105 transition-transform disabled:opacity-50 disabled:scale-100"
          >
            <Send size={20} />
          </button>
        </div>
      </form>
    </div>
  );
}
