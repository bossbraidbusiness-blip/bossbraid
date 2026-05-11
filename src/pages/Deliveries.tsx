import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Package, 
  MapPin, 
  Truck, 
  Clock, 
  Zap, 
  CheckCircle2, 
  Search,
  ArrowRight,
  ShieldCheck,
  Smartphone
} from 'lucide-react';

const MOCK_DELIVERIES = [
  {
    id: 'D-8821',
    status: 'in_transit',
    item: 'Essential Braiding Bundle',
    destination: 'Noir Studio, Brooklyn',
    eta: '12 mins',
    type: 'hyper_local',
    runner: 'Marcus J.',
    progress: 75
  },
  {
    id: 'D-8822',
    status: 'preparing',
    item: 'Raiders Custom Beads',
    destination: 'Elite Braids, Harlem',
    eta: '45 mins',
    type: 'van_ready',
    runner: 'Sasha K.',
    progress: 20
  },
  {
    id: 'D-8823',
    status: 'delivered',
    item: 'Silk Edge Control (Bulk)',
    destination: 'Braid Lab, Queens',
    eta: 'Completed',
    type: 'hyper_local',
    runner: 'David R.',
    progress: 100
  }
];

export default function Deliveries() {
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active');

  return (
    <div className="min-h-screen bg-black pt-24 pb-32">
      {/* Logistics Ops Header */}
      <section className="relative h-[40vh] flex flex-col justify-center px-8 border-b border-white/5 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-equity-orange/5 blur-[150px] rounded-full animate-pulse" />
        </div>
        
        <div className="max-w-7xl mx-auto w-full relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4 text-electric-violet">
              <Truck size={20} />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] italic">Beauty Logistics</span>
            </div>
            <h1 className="text-6xl md:text-[7rem] font-display font-medium tracking-tighter text-ice-white leading-[0.8] uppercase italic">
              Rapid <span className="text-white not-italic">Flow.</span>
            </h1>
            <p className="text-xl md:text-2xl text-ice-white/50 max-w-xl font-light italic leading-tight">
              Rapid logistics layer connecting brands to braiders in under 60 minutes. Hyper-local beauty delivery.
            </p>
          </motion.div>

          <div className="hidden md:grid grid-cols-2 gap-4">
             <div className="p-8 rounded-[40px] bg-white/[0.03] border border-white/10 space-y-2">
                <p className="text-4xl font-display font-medium text-emerald-500 italic">28</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 italic">Active Runners</p>
             </div>
             <div className="p-8 rounded-[40px] bg-white/[0.03] border border-white/10 space-y-2">
                <p className="text-4xl font-display font-medium text-white italic">1.2k</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 italic">Monthly Drops</p>
             </div>
          </div>
        </div>
      </section>

      {/* Control Panel */}
      <section className="max-w-7xl mx-auto px-8 py-16 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-4 p-2 bg-white/5 rounded-full border border-white/5">
           {['active', 'completed', 'all'].map(t => (
             <button
               key={t}
               onClick={() => setFilter(t as any)}
               className={`px-8 py-3 rounded-full text-[9px] font-black uppercase tracking-[0.2em] italic transition-all ${filter === t ? 'bg-white text-black shadow-xl' : 'text-white/40 hover:text-white'}`}
             >
               {t}
             </button>
           ))}
        </div>

        <div className="relative w-full md:w-96">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/30" size={16} />
          <input 
            type="text" 
            placeholder="Track Delivery ID..." 
            className="w-full bg-white/[0.03] border border-white/10 rounded-full py-4 pl-14 pr-8 text-sm focus:outline-none focus:border-equity-orange transition-all italic font-light"
          />
        </div>
      </section>

      {/* Delivery Grid */}
      <section className="max-w-7xl mx-auto px-8 grid grid-cols-1 lg:grid-cols-4 gap-12 pb-32">
        <div className="lg:col-span-3 space-y-8">
           <AnimatePresence mode='popLayout'>
             {MOCK_DELIVERIES.filter(d => filter === 'all' || (filter === 'active' && d.status !== 'delivered') || (filter === 'completed' && d.status === 'delivered')).map((delivery, i) => (
               <motion.div
                 key={delivery.id}
                 layout
                 initial={{ opacity: 0, scale: 0.98 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 0.98 }}
                 className="p-10 rounded-[48px] bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group overflow-hidden relative"
               >
                 <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
                    <div className="w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-ice-white font-display text-2xl italic">
                       {delivery.type === 'hyper_local' ? <Zap className="text-gold-accent" /> : <Package className="text-equity-orange" />}
                    </div>

                    <div className="flex-1 space-y-4 text-center md:text-left">
                       <div className="flex items-center justify-center md:justify-start gap-4">
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 italic">{delivery.id}</span>
                          <span className={`px-4 py-1 rounded-full text-[8px] font-black uppercase tracking-[0.1em] italic ${delivery.status === 'delivered' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-equity-orange/10 text-equity-orange border border-equity-orange/20 animate-pulse'}`}>
                             {delivery.status.replace('_', ' ')}
                          </span>
                       </div>
                       <h3 className="text-3xl font-display font-medium text-white italic uppercase tracking-tighter">{delivery.item}</h3>
                       <div className="flex items-center justify-center md:justify-start gap-6 text-[10px] text-white/40 font-black uppercase tracking-[0.2em] italic">
                          <div className="flex items-center gap-2"><MapPin size={12} /> {delivery.destination}</div>
                          <div className="flex items-center gap-2"><Clock size={12} /> {delivery.eta}</div>
                       </div>
                    </div>

                    <div className="w-full md:w-64 space-y-4">
                       <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-white/20 italic">
                          <span>Transmission</span>
                          <span>{delivery.progress}%</span>
                       </div>
                       <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${delivery.progress}%` }}
                            className="h-full bg-equity-orange shadow-glow"
                          />
                       </div>
                       <div className="flex items-center justify-between pt-2">
                          <span className="text-[9px] text-white/20 italic">Runner: {delivery.runner}</span>
                          <button className="text-[9px] font-black text-equity-orange uppercase tracking-[0.1em] group-hover:translate-x-1 transition-transform">Live Track</button>
                       </div>
                    </div>
                 </div>
               </motion.div>
             ))}
           </AnimatePresence>
        </div>

        {/* Local Logistics Stats Card */}
        <div className="space-y-8">
           <div className="p-10 rounded-[64px] bg-white/[0.03] border border-white/10 space-y-8 backdrop-blur-3xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-equity-orange/10 blur-[60px] rounded-full" />
              <div className="relative z-10 space-y-8">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-equity-orange flex items-center justify-center shadow-glow">
                       <Smartphone size={24} className="text-white" />
                    </div>
                    <div>
                       <h3 className="text-xl font-display font-bold uppercase italic tracking-tight">Runner App</h3>
                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-equity-orange">Apply for Node Ops</p>
                    </div>
                 </div>
                 <p className="text-sm text-ice-white/60 font-light leading-relaxed italic">
                    Earn while powering the Braid Boss network. Our AI distributes tasks based on hyper-local demand and supply chain efficiency.
                 </p>
                 <button className="w-full py-5 rounded-full bg-white text-black text-[10px] font-black uppercase tracking-[0.3em] hover:bg-equity-orange hover:text-white transition-all duration-700 italic">
                    Join the Fleet
                 </button>
              </div>
           </div>

           <div className="p-10 rounded-[64px] bg-emerald-500/5 border border-emerald-500/10 space-y-6">
              <div className="flex items-center gap-3 text-emerald-500">
                 <ShieldCheck size={18} />
                 <h3 className="text-lg font-display font-bold uppercase italic tracking-tight">Safe Node</h3>
              </div>
              <p className="text-xs text-ice-white/60 font-light leading-relaxed italic">
                 Institutional-grade verification protocol for all runners and hub distributors. Your assets are secured at every junction.
              </p>
              <div className="h-1 w-full bg-emerald-500/10 rounded-full" />
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-500 italic">SOC 2 Protocol Compliant</p>
           </div>
        </div>
      </section>
    </div>
  );
}
