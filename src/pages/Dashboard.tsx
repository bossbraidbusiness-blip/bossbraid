import { useState, useEffect } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import { collection, query, where, getDocs, updateDoc, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { Booking, BraiderProfile, Service } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  LayoutDashboard, Calendar, Scissors, DollarSign, Settings, 
  Check, X, Clock, User, Plus, Trash2, Edit3, TrendingUp, 
  Users, Star, ChevronRight, Save
} from "lucide-react";
import { toast } from "sonner";
import { format, isSameDay, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";

const MOCK_DATA = [
  { name: "Mon", earnings: 400 },
  { name: "Tue", earnings: 300 },
  { name: "Wed", earnings: 600 },
  { name: "Thu", earnings: 800 },
  { name: "Fri", earnings: 500 },
  { name: "Sat", earnings: 900 },
  { name: "Sun", earnings: 700 },
];

export default function Dashboard() {
  const location = useLocation();
  const [braider, setBraider] = useState<BraiderProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!auth.currentUser) return;
      try {
        const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
        const braiderDoc = await getDoc(doc(db, "braiders", auth.currentUser.uid));
        if (userDoc.exists() && braiderDoc.exists()) {
          setBraider({ ...userDoc.data(), ...braiderDoc.data() } as BraiderProfile);
        }

        const q = query(collection(db, "bookings"), where("braiderId", "==", auth.currentUser.uid));
        const snapshot = await getDocs(q);
        setBookings(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Booking)));
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="h-[60vh] flex items-center justify-center"><div className="w-12 h-12 border-4 border-liquid-purple border-t-liquid-green rounded-full animate-spin"></div></div>;

  const navItems = [
    { icon: LayoutDashboard, label: "Overview", path: "/dashboard" },
    { icon: Calendar, label: "Calendar", path: "/dashboard/calendar" },
    { icon: Scissors, label: "Services", path: "/dashboard/services" },
    { icon: DollarSign, label: "Earnings", path: "/dashboard/earnings" },
    { icon: Settings, label: "Settings", path: "/dashboard/settings" },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8 min-h-[80vh]">
      {/* Sidebar Nav */}
      <aside className="lg:w-64 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold ${isActive ? "liquid-gradient shadow-lg shadow-liquid-purple/20" : "glass hover:bg-white/10"}`}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 space-y-8">
        <Routes>
          <Route path="/" element={<Overview braider={braider!} bookings={bookings} />} />
          <Route path="/calendar" element={<CalendarView braider={braider!} bookings={bookings} />} />
          <Route path="/services" element={<ServicesManager braider={braider!} setBraider={setBraider} />} />
          <Route path="/earnings" element={<EarningsAnalytics bookings={bookings} />} />
          <Route path="/settings" element={<SettingsView braider={braider!} setBraider={setBraider} />} />
        </Routes>
      </main>
    </div>
  );
}

function Overview({ braider, bookings }: { braider: BraiderProfile; bookings: Booking[] }) {
  const pendingBookings = bookings.filter(b => b.status === "pending");
  const totalEarnings = bookings.filter(b => b.status === "completed" || b.status === "confirmed").reduce((acc, b) => acc + b.totalPrice, 0);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Total Earnings", value: `$${totalEarnings}`, icon: DollarSign, color: "text-liquid-green" },
          { label: "Pending Bookings", value: pendingBookings.length, icon: Clock, color: "text-accent-gold" },
          { label: "Total Clients", value: new Set(bookings.map(b => b.customerId)).size, icon: Users, color: "text-liquid-purple" },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-6 flex items-center gap-6">
            <div className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center ${stat.color}`}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-sm text-gray-400 font-bold uppercase tracking-wider">{stat.label}</p>
              <h3 className="text-3xl font-display font-bold">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">Recent Bookings</h3>
            <Link to="/dashboard/calendar" className="text-liquid-purple text-sm font-bold hover:underline">View Calendar</Link>
          </div>
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <p className="text-gray-500 text-center py-10">No bookings yet.</p>
            ) : (
              bookings.slice(0, 5).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-4 glass rounded-2xl">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-liquid-purple/20 flex items-center justify-center font-bold">C</div>
                    <div>
                      <div className="font-bold">Client #{booking.customerId.slice(0, 4)}</div>
                      <div className="text-xs text-gray-400">{booking.date} @ {booking.time}</div>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${booking.status === "pending" ? "bg-accent-gold/20 text-accent-gold" : "bg-liquid-green/20 text-liquid-green"}`}>
                    {booking.status}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-card space-y-6">
          <h3 className="text-xl font-bold">Revenue Growth</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_DATA}>
                <defs>
                  <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7000FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#7000FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ background: "#1a1a1b", border: "1px solid #ffffff10", borderRadius: "16px" }}
                  itemStyle={{ color: "#7000FF" }}
                />
                <Area type="monotone" dataKey="earnings" stroke="#7000FF" strokeWidth={3} fillOpacity={1} fill="url(#colorEarnings)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function CalendarView({ braider, bookings }: { braider: BraiderProfile; bookings: Booking[] }) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const dayBookings = bookings.filter(b => b.date === format(selectedDate, "yyyy-MM-dd"));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 glass-card p-8">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-bold">{format(new Date(), "MMMM yyyy")}</h3>
          <div className="flex gap-2">
            <button className="glass p-2 rounded-xl hover:bg-white/10"><ChevronRight className="rotate-180" /></button>
            <button className="glass p-2 rounded-xl hover:bg-white/10"><ChevronRight /></button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-4">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
            <div key={d} className="text-center text-xs font-bold text-gray-500 uppercase">{d}</div>
          ))}
          {days.map((day, i) => {
            const isSelected = isSameDay(day, selectedDate);
            const hasBookings = bookings.some(b => b.date === format(day, "yyyy-MM-dd"));
            return (
              <button
                key={i}
                onClick={() => setSelectedDate(day)}
                className={`aspect-square rounded-2xl flex flex-col items-center justify-center relative transition-all ${isSelected ? "liquid-gradient scale-105 shadow-lg shadow-liquid-purple/20" : "glass hover:bg-white/5"}`}
              >
                <span className="text-lg font-bold">{format(day, "d")}</span>
                {hasBookings && !isSelected && <div className="absolute bottom-2 w-1.5 h-1.5 rounded-full bg-liquid-green"></div>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="glass-card space-y-6">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Clock className="text-accent-gold" />
          {format(selectedDate, "MMM d, yyyy")}
        </h3>
        <div className="space-y-4">
          {dayBookings.length === 0 ? (
            <div className="text-center py-20 text-gray-500">No bookings for this day.</div>
          ) : (
            dayBookings.map((booking) => (
              <div key={booking.id} className="p-4 glass rounded-2xl space-y-3">
                <div className="flex justify-between items-start">
                  <div className="font-bold">{booking.time}</div>
                  <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${booking.status === "pending" ? "bg-accent-gold/20 text-accent-gold" : "bg-liquid-green/20 text-liquid-green"}`}>
                    {booking.status}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center"><User size={14} /></div>
                  <div className="text-sm">Client #{booking.customerId.slice(0, 4)}</div>
                </div>
                {booking.status === "pending" && (
                  <div className="flex gap-2 pt-2">
                    <button className="flex-1 bg-liquid-green text-black py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1">
                      <Check size={14} /> Accept
                    </button>
                    <button className="flex-1 glass py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1">
                      <X size={14} /> Decline
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ServicesManager({ braider, setBraider }: { braider: BraiderProfile; setBraider: any }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newService, setNewService] = useState<Partial<Service>>({ name: "", price: 0, duration: 60, description: "" });

  const handleAdd = async () => {
    if (!newService.name || !newService.price) return;
    const service: Service = {
      id: Math.random().toString(36).substr(2, 9),
      name: newService.name,
      price: Number(newService.price),
      duration: Number(newService.duration),
      description: newService.description || "",
      category: "Braid",
    };

    const updatedServices = [...braider.services, service];
    try {
      await updateDoc(doc(db, "braiders", braider.uid), { services: updatedServices });
      setBraider({ ...braider, services: updatedServices });
      setIsAdding(false);
      setNewService({ name: "", price: 0, duration: 60, description: "" });
      toast.success("Service added!");
    } catch (error) {
      toast.error("Failed to add service");
    }
  };

  const handleDelete = async (id: string) => {
    const updatedServices = braider.services.filter(s => s.id !== id);
    try {
      await updateDoc(doc(db, "braiders", braider.uid), { services: updatedServices });
      setBraider({ ...braider, services: updatedServices });
      toast.success("Service removed");
    } catch (error) {
      toast.error("Failed to remove service");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold">Your Services</h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="liquid-gradient px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 transition-transform"
        >
          <Plus size={20} /> Add Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence>
          {isAdding && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card p-6 space-y-4 border-liquid-purple/50"
            >
              <h4 className="font-bold">New Service</h4>
              <input 
                type="text" 
                placeholder="Service Name (e.g. Knotless Braids)" 
                className="w-full glass p-3 rounded-xl border-none focus:ring-2 focus:ring-liquid-purple"
                value={newService.name}
                onChange={(e) => setNewService({ ...newService, name: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="number" 
                  placeholder="Price ($)" 
                  className="w-full glass p-3 rounded-xl border-none focus:ring-2 focus:ring-liquid-purple"
                  value={newService.price}
                  onChange={(e) => setNewService({ ...newService, price: Number(e.target.value) })}
                />
                <input 
                  type="number" 
                  placeholder="Duration (mins)" 
                  className="w-full glass p-3 rounded-xl border-none focus:ring-2 focus:ring-liquid-purple"
                  value={newService.duration}
                  onChange={(e) => setNewService({ ...newService, duration: Number(e.target.value) })}
                />
              </div>
              <textarea 
                placeholder="Description..." 
                className="w-full glass p-3 rounded-xl border-none focus:ring-2 focus:ring-liquid-purple h-24"
                value={newService.description}
                onChange={(e) => setNewService({ ...newService, description: e.target.value })}
              />
              <div className="flex gap-2">
                <button onClick={handleAdd} className="flex-1 liquid-gradient py-3 rounded-xl font-bold">Save Service</button>
                <button onClick={() => setIsAdding(false)} className="px-6 glass rounded-xl font-bold">Cancel</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {braider.services.map((service) => (
          <div key={service.id} className="glass-card group hover:border-liquid-purple/30 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-1">
                <h4 className="text-xl font-bold">{service.name}</h4>
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="text-liquid-green font-bold">${service.price}</span>
                  <span className="flex items-center gap-1"><Clock size={14} /> {service.duration} mins</span>
                </div>
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-2 glass rounded-lg hover:bg-white/10"><Edit3 size={16} /></button>
                <button onClick={() => handleDelete(service.id)} className="p-2 glass rounded-lg hover:bg-red-500/20 text-red-400"><Trash2 size={16} /></button>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">{service.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function EarningsAnalytics({ bookings }: { bookings: Booking[] }) {
  return (
    <div className="space-y-8">
      <div className="glass-card p-8 space-y-8">
        <h3 className="text-2xl font-bold">Earnings Analytics</h3>
        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOCK_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
              <XAxis dataKey="name" stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#ffffff40" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ background: "#1a1a1b", border: "1px solid #ffffff10", borderRadius: "16px" }}
                itemStyle={{ color: "#00FF9D" }}
              />
              <Line type="monotone" dataKey="earnings" stroke="#00FF9D" strokeWidth={4} dot={{ fill: "#00FF9D", strokeWidth: 2, r: 6 }} activeDot={{ r: 8, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-card p-8 space-y-6">
          <h4 className="font-bold flex items-center gap-2"><TrendingUp className="text-liquid-green" /> Top Services</h4>
          <div className="space-y-4">
            {[
              { name: "Knotless Braids", count: 45, revenue: 8100 },
              { name: "Fulani Braids", count: 28, revenue: 4200 },
              { name: "Stitch Braids", count: 15, revenue: 1800 },
            ].map((s, i) => (
              <div key={i} className="flex items-center justify-between p-4 glass rounded-2xl">
                <div className="font-bold">{s.name}</div>
                <div className="text-right">
                  <div className="text-liquid-green font-bold">${s.revenue}</div>
                  <div className="text-xs text-gray-500">{s.count} bookings</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="glass-card p-8 space-y-6">
          <h4 className="font-bold flex items-center gap-2"><Star className="text-accent-gold" /> Performance</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 glass rounded-3xl text-center space-y-2">
              <div className="text-4xl font-display font-bold">4.9</div>
              <div className="text-xs text-gray-400 uppercase font-bold">Avg Rating</div>
            </div>
            <div className="p-6 glass rounded-3xl text-center space-y-2">
              <div className="text-4xl font-display font-bold">98%</div>
              <div className="text-xs text-gray-400 uppercase font-bold">Completion</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsView({ braider, setBraider }: { braider: BraiderProfile; setBraider: any }) {
  const [formData, setFormData] = useState({
    displayName: braider.displayName,
    bio: braider.bio || "",
    location: braider.location || "",
    gallery: braider.gallery || [],
  });
  const [newImageUrl, setNewImageUrl] = useState("");

  const handleSave = async () => {
    try {
      await updateDoc(doc(db, "users", braider.uid), {
        displayName: formData.displayName,
        bio: formData.bio,
        location: formData.location,
      });
      await updateDoc(doc(db, "braiders", braider.uid), {
        gallery: formData.gallery,
      });
      setBraider({ ...braider, ...formData });
      toast.success("Settings updated!");
    } catch (error) {
      toast.error("Failed to update settings");
    }
  };

  const addImage = () => {
    if (!newImageUrl) return;
    if (!newImageUrl.startsWith("http")) {
      toast.error("Please enter a valid image URL");
      return;
    }
    setFormData({ ...formData, gallery: [...formData.gallery, newImageUrl] });
    setNewImageUrl("");
  };

  const removeImage = (index: number) => {
    const newGallery = formData.gallery.filter((_, i) => i !== index);
    setFormData({ ...formData, gallery: newGallery });
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-8 space-y-8">
          <h3 className="text-2xl font-bold">Profile Settings</h3>
          
          <div className="space-y-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full glass flex items-center justify-center overflow-hidden">
                {braider.photoURL ? <img src={braider.photoURL} alt="Profile" className="w-full h-full object-cover" /> : <User size={40} className="text-gray-500" />}
              </div>
              <button className="glass px-6 py-2 rounded-xl text-sm font-bold hover:bg-white/10">Change Photo</button>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-400">Display Name</label>
                <input 
                  type="text" 
                  className="w-full glass p-4 rounded-2xl border-none focus:ring-2 focus:ring-liquid-purple"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-400">Studio Location</label>
                <input 
                  type="text" 
                  className="w-full glass p-4 rounded-2xl border-none focus:ring-2 focus:ring-liquid-purple"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-400">Bio</label>
                <textarea 
                  className="w-full glass p-4 rounded-2xl border-none focus:ring-2 focus:ring-liquid-purple h-32"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                />
              </div>
            </div>

            <button 
              onClick={handleSave}
              className="w-full liquid-gradient py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform"
            >
              <Save size={20} /> Save Changes
            </button>
          </div>
        </div>

        <div className="glass-card p-8 space-y-8">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold">Portfolio Gallery</h3>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{formData.gallery.length} Images</span>
          </div>

          <div className="space-y-4">
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="Paste image URL here..." 
                className="flex-1 glass p-4 rounded-2xl border-none focus:ring-2 focus:ring-liquid-purple"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addImage()}
              />
              <button 
                onClick={addImage}
                className="glass p-4 rounded-2xl hover:bg-liquid-purple hover:text-white transition-all"
              >
                <Plus size={24} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {formData.gallery.length === 0 ? (
                <div className="col-span-2 py-10 text-center glass rounded-3xl border-dashed border-white/10">
                  <p className="text-gray-500 text-sm">No portfolio images yet.</p>
                </div>
              ) : (
                formData.gallery.map((url, index) => (
                  <div key={index} className="relative aspect-square rounded-2xl overflow-hidden group border border-white/5">
                    <img src={url} alt={`Portfolio ${index}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button 
                        onClick={() => removeImage(index)}
                        className="p-3 bg-red-500 text-white rounded-xl hover:scale-110 transition-transform"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
