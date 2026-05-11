import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  addMonths, 
  subMonths, 
  isToday,
  startOfWeek,
  endOfWeek,
  isSameMonth
} from 'date-fns';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Clock, 
  Check, 
  X, 
  User, 
  Filter,
  TrendingUp,
  DollarSign,
  Plus,
  ChevronDown,
  MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';

interface Booking {
  id: string;
  customerName: string;
  service: string;
  time: string;
  date: Date;
  status: 'pending' | 'accepted' | 'declined';
  price: number;
}

const MOCK_BOOKINGS: Booking[] = [
  {
    id: '1',
    customerName: 'Sasha Banks',
    service: 'Knotless Braids (Medium)',
    time: '10:00 AM',
    date: new Date(),
    status: 'pending',
    price: 250,
  },
  {
    id: '2',
    customerName: 'Bianca Belair',
    service: 'Stitch Braids',
    time: '02:00 PM',
    date: new Date(),
    status: 'accepted',
    price: 120,
  },
  {
    id: '3',
    customerName: 'Naomi Glow',
    service: 'Box Braids',
    time: '09:00 AM',
    date: new Date(new Date().setDate(new Date().getDate() + 2)),
    status: 'accepted',
    price: 300,
  },
  {
    id: '4',
    customerName: 'Jade Cargill',
    service: 'Cornrows',
    time: '11:00 AM',
    date: new Date(new Date().setDate(new Date().getDate() - 1)),
    status: 'accepted',
    price: 80,
  }
];

export default function BraiderCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [bookings, setBookings] = useState<Booking[]>(MOCK_BOOKINGS);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'accepted'>('all');
  
  // New Booking Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBooking, setNewBooking] = useState({
    customerName: '',
    service: '',
    time: '10:00 AM',
    price: '',
    date: format(new Date(), 'yyyy-MM-dd')
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  const filteredBookings = useMemo(() => {
    if (filterStatus === 'all') return bookings;
    return bookings.filter(b => b.status === filterStatus);
  }, [bookings, filterStatus]);

  const selectedDateBookings = filteredBookings.filter(b => isSameDay(b.date, selectedDate));

  const monthStats = useMemo(() => {
    const monthBookings = bookings.filter(b => isSameMonth(b.date, currentDate) && b.status === 'accepted');
    const totalRevenue = monthBookings.reduce((acc, curr) => acc + curr.price, 0);
    const pendingCount = bookings.filter(b => isSameMonth(b.date, currentDate) && b.status === 'pending').length;
    return { totalRevenue, bookingCount: monthBookings.length, pendingCount };
  }, [bookings, currentDate]);

  const handleStatusChange = (id: string, status: 'accepted' | 'declined') => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
  };

  const handleAddBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const booking: Booking = {
      id: Math.random().toString(36).substr(2, 9),
      customerName: newBooking.customerName,
      service: newBooking.service,
      time: newBooking.time,
      date: new Date(newBooking.date + 'T12:00:00'), // Use noon to avoid timezone shifts
      status: 'accepted',
      price: parseFloat(newBooking.price) || 0
    };
    setBookings(prev => [...prev, booking]);
    setIsModalOpen(false);
    setNewBooking({
      customerName: '',
      service: '',
      time: '10:00 AM',
      price: '',
      date: format(new Date(), 'yyyy-MM-dd')
    });
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 flex flex-col md:flex-row justify-between items-end gap-8">
          <div>
            <h1 className="text-5xl font-black uppercase tracking-tighter mb-4">
              Braider <span className="text-accent-purple">Calendar</span>
            </h1>
            <p className="text-white/60 text-lg max-w-2xl">
              Manage your schedule, accept bookings, and track your monthly growth.
            </p>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-8 py-4 bg-white text-black text-[10px] font-black uppercase tracking-widest hover:bg-accent-purple hover:text-white transition-all flex items-center gap-2"
            >
              <Plus size={14} /> New Booking
            </button>
          </div>
        </header>

        {/* Month Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 bg-white/[0.02] border border-white/10 rounded-[32px] flex items-center gap-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-accent-green/10 flex items-center justify-center">
              <DollarSign className="text-accent-green" size={32} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Month Revenue</p>
              <p className="text-3xl font-black tracking-tighter">${monthStats.totalRevenue}</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-8 bg-white/[0.02] border border-white/10 rounded-[32px] flex items-center gap-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-accent-purple/10 flex items-center justify-center">
              <CalendarIcon className="text-accent-purple" size={32} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Confirmed</p>
              <p className="text-3xl font-black tracking-tighter">{monthStats.bookingCount} Sessions</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-8 bg-white/[0.02] border border-white/10 rounded-[32px] flex items-center gap-6"
          >
            <div className="w-16 h-16 rounded-2xl bg-accent-gold/10 flex items-center justify-center">
              <Clock className="text-accent-gold" size={32} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Pending Requests</p>
              <p className="text-3xl font-black tracking-tighter">{monthStats.pendingCount} New</p>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Calendar Grid Section */}
          <div className="lg:col-span-2 space-y-8">
            <div className="p-8 bg-white/[0.02] border border-white/10 rounded-[40px]">
              <div className="flex justify-between items-center mb-12">
                <div className="flex items-center gap-6">
                  <h2 className="text-3xl font-black uppercase tracking-tighter">
                    {format(currentDate, 'MMMM yyyy')}
                  </h2>
                  <div className="flex gap-2">
                    <button onClick={handlePrevMonth} className="p-3 hover:bg-white/10 rounded-full transition-colors">
                      <ChevronLeft size={20} />
                    </button>
                    <button onClick={handleNextMonth} className="p-3 hover:bg-white/10 rounded-full transition-colors">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex bg-white/5 p-1 rounded-xl">
                    {(['all', 'pending', 'accepted'] as const).map((status) => (
                      <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className={cn(
                          "px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all rounded-lg",
                          filterStatus === status ? "bg-white text-black" : "text-white/40 hover:text-white"
                        )}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-4 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-[10px] font-black text-white/20 uppercase tracking-widest">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-4">
                {calendarDays.map((day, idx) => {
                  const dayBookings = bookings.filter(b => isSameDay(b.date, day));
                  const isSelected = isSameDay(day, selectedDate);
                  const isCurrentMonth = isSameMonth(day, currentDate);
                  const hasPending = dayBookings.some(b => b.status === 'pending');
                  const hasAccepted = dayBookings.some(b => b.status === 'accepted');
                  
                  return (
                    <button
                      key={day.toString()}
                      onClick={() => setSelectedDate(day)}
                      className={cn(
                        "aspect-square rounded-3xl flex flex-col items-center justify-center relative transition-all duration-300 group",
                        isSelected ? "bg-accent-purple text-white scale-105 shadow-2xl shadow-purple-500/40" : "hover:bg-white/5",
                        !isCurrentMonth && "opacity-20",
                        isToday(day) && !isSelected && "border border-accent-purple/50"
                      )}
                    >
                      <span className={cn(
                        "text-xl font-black tracking-tighter",
                        isSelected ? "text-white" : "text-white"
                      )}>
                        {format(day, 'd')}
                      </span>
                      
                      <div className="absolute bottom-4 flex gap-1">
                        {hasAccepted && (
                          <div className="w-1.5 h-1.5 rounded-full bg-accent-green" />
                        )}
                        {hasPending && (
                          <div className="w-1.5 h-1.5 rounded-full bg-accent-gold animate-pulse" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Day Details Section */}
          <div className="space-y-8">
            <div className="p-8 bg-white/[0.02] border border-white/10 rounded-[40px] sticky top-32">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-accent-purple mb-1">Schedule for</p>
                  <h3 className="text-3xl font-black uppercase tracking-tighter">
                    {format(selectedDate, 'MMM d')}
                  </h3>
                </div>
                <div className="p-3 bg-white/5 rounded-2xl">
                  <Filter size={18} className="text-white/40" />
                </div>
              </div>
              
              <div className="space-y-4">
                {selectedDateBookings.length === 0 ? (
                  <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[32px]">
                    <CalendarIcon className="mx-auto text-white/10 mb-4" size={48} />
                    <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">No sessions booked</p>
                  </div>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {selectedDateBookings.map((booking) => (
                      <motion.div
                        key={booking.id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="p-6 rounded-[32px] bg-white/5 border border-white/10 group hover:border-white/20 transition-all"
                      >
                        <div className="flex justify-between items-start mb-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-accent-purple/20 flex items-center justify-center">
                              <User size={24} className="text-accent-purple" />
                            </div>
                            <div>
                              <h4 className="font-black uppercase tracking-tighter text-lg">{booking.customerName}</h4>
                              <p className="text-[10px] font-black uppercase tracking-widest text-white/40">{booking.service}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-black tracking-tighter">${booking.price}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full">
                              <Clock size={12} className="text-accent-gold" />
                              <span className="text-[10px] font-black uppercase tracking-widest">{booking.time}</span>
                            </div>
                            <span className={cn(
                              "px-3 py-1.5 rounded-full text-[10px] uppercase font-black tracking-widest",
                              booking.status === 'pending' ? "bg-accent-gold/20 text-accent-gold" :
                              booking.status === 'accepted' ? "bg-accent-green/20 text-accent-green" :
                              "bg-red-500/20 text-red-500"
                            )}>
                              {booking.status}
                            </span>
                          </div>
                          
                          <button className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                            <MoreVertical size={16} className="text-white/40" />
                          </button>
                        </div>

                        {booking.status === 'pending' && (
                          <div className="flex gap-3 mt-6">
                            <button
                              onClick={() => handleStatusChange(booking.id, 'accepted')}
                              className="flex-1 py-4 rounded-2xl bg-accent-green text-black font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
                            >
                              <Check size={14} /> Accept
                            </button>
                            <button
                              onClick={() => handleStatusChange(booking.id, 'declined')}
                              className="flex-1 py-4 rounded-2xl bg-white/5 text-white font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-500/20 hover:text-red-500 transition-all"
                            >
                              <X size={14} /> Decline
                            </button>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>

              <div className="mt-12 pt-8 border-t border-white/5">
                <Link 
                  to="/success-hub" 
                  className="flex items-center justify-between p-6 bg-accent-purple/10 rounded-[32px] group hover:bg-accent-purple/20 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-accent-purple/20 flex items-center justify-center">
                      <TrendingUp className="text-accent-purple" size={24} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-accent-purple">Business Insights</p>
                      <p className="font-black uppercase tracking-tighter">Success Hub</p>
                    </div>
                  </div>
                  <ChevronRight className="text-accent-purple group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsModalOpen(false)}
                className="absolute inset-0 bg-black/90 backdrop-blur-xl"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative w-full max-w-xl bg-[#0A0A0A] border border-white/10 rounded-[40px] p-10 shadow-2xl overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-accent-purple" />
                
                <div className="flex justify-between items-start mb-10">
                  <div>
                    <h2 className="text-4xl font-black uppercase tracking-tighter mb-2">New <span className="text-accent-purple">Booking</span></h2>
                    <p className="text-white/40 text-sm font-bold uppercase tracking-widest">Manual Entry</p>
                  </div>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="p-3 hover:bg-white/5 rounded-2xl transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleAddBooking} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Customer Name</label>
                      <input
                        required
                        type="text"
                        value={newBooking.customerName}
                        onChange={e => setNewBooking({...newBooking, customerName: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent-purple transition-colors"
                        placeholder="e.g. Sarah Jenkins"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Service Type</label>
                      <input
                        required
                        type="text"
                        value={newBooking.service}
                        onChange={e => setNewBooking({...newBooking, service: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent-purple transition-colors"
                        placeholder="e.g. Knotless Braids"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Date</label>
                      <input
                        required
                        type="date"
                        value={newBooking.date}
                        onChange={e => setNewBooking({...newBooking, date: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent-purple transition-colors [color-scheme:dark]"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Time</label>
                      <input
                        required
                        type="text"
                        value={newBooking.time}
                        onChange={e => setNewBooking({...newBooking, time: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent-purple transition-colors"
                        placeholder="e.g. 10:00 AM"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-4">Price ($)</label>
                    <input
                      required
                      type="number"
                      value={newBooking.price}
                      onChange={e => setNewBooking({...newBooking, price: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-accent-purple transition-colors"
                      placeholder="e.g. 150"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-6 bg-white text-black font-black uppercase tracking-widest rounded-2xl hover:bg-accent-purple hover:text-white transition-all mt-4"
                  >
                    Confirm Booking
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
