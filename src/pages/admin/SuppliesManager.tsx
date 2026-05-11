import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  MoreVertical, 
  CheckCircle2, 
  XCircle, 
  Truck, 
  Package, 
  AlertCircle,
  BarChart3,
  ArrowUpRight
} from 'lucide-react';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { db } from '../../firebase';
import { SellerProfile } from '../../types';

export default function AdminSuppliesManager() {
  const [suppliers, setSuppliers] = useState<SellerProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch suppliers (mocking for now since we need to set up the collection)
    const mockSuppliers: SellerProfile[] = [
      {
        uid: "s1",
        email: "noir@example.com",
        displayName: "Noir Braid Team",
        businessName: "Noir Braid Co.",
        logo: "https://picsum.photos/seed/s1/200/200",
        isVerified: true,
        markets: ["New York", "Chicago"],
        rating: 4.9,
        reviewCount: 120,
        role: "seller",
        sellerType: "hair_supplier",
        createdAt: new Date().toISOString()
      },
      {
        uid: "s4",
        email: "pending@example.com",
        displayName: "New Brand HQ",
        businessName: "Silk & Edge",
        logo: "https://picsum.photos/seed/s4/200/200",
        isVerified: false,
        markets: ["Atlanta"],
        rating: 0,
        reviewCount: 0,
        role: "seller",
        sellerType: "brand",
        createdAt: new Date().toISOString()
      }
    ];
    setSuppliers(mockSuppliers);
    setLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-black pt-24 pb-32">
      <div className="max-w-7xl mx-auto px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="space-y-4">
            <span className="text-electric-violet font-black uppercase tracking-[0.3em] text-[10px] block italic">Ecosystem Infrastructure</span>
            <h1 className="text-6xl md:text-[6rem] font-display font-medium tracking-tighter text-ice-white leading-[0.8] uppercase italic">
              Supplies <br /> <span className="text-white not-italic">Ops.</span>
            </h1>
          </div>
          <div className="flex gap-4">
            <div className="px-8 py-4 rounded-full bg-white/[0.02] border border-white/10 flex items-center gap-4">
               <div className="text-right">
                 <p className="text-xl font-display font-medium text-white italic">14.2%</p>
                 <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20 italic">Market Fee Intake</p>
               </div>
               <div className="w-px h-8 bg-white/10" />
               <BarChart3 className="text-electric-violet" size={24} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-12">
            {/* Search and Filters */}
            <div className="flex items-center gap-6">
              <div className="relative flex-1">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                <input 
                  type="text" 
                  placeholder="Audit suppliers, brands, or market nodes..."
                  className="w-full bg-white/[0.03] border border-white/10 rounded-full py-5 pl-14 pr-8 text-sm focus:outline-none focus:border-electric-violet transition-all font-light italic"
                />
              </div>
              <button className="p-5 rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all">
                <Filter size={20} />
              </button>
            </div>

            {/* Suppliers Table/List */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-8 text-[10px] font-black uppercase tracking-[0.3em] text-white/20 italic">
                <span className="w-1/3">Provider Entity</span>
                <span className="flex-1 text-center">Market Node</span>
                <span className="w-48 text-center">Status</span>
                <span className="w-12"></span>
              </div>

              {suppliers.map((supplier, i) => (
                <div key={supplier.uid} className="group relative p-8 rounded-[40px] bg-white/[0.02] border border-white/5 hover:border-white/20 transition-all duration-700 hover:bg-white/[0.04]">
                  <div className="flex items-center justify-between gap-12">
                    <div className="w-1/3 flex items-center gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-deep-navy border border-white/5 overflow-hidden relative">
                         <img src={supplier.logo} alt={supplier.businessName} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000" />
                      </div>
                      <div>
                        <h3 className="text-xl font-display font-bold tracking-tighter uppercase italic text-ice-white group-hover:text-white transition-colors">{supplier.businessName}</h3>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mt-1 italic">{supplier.displayName}</p>
                      </div>
                    </div>

                    <div className="flex-1 text-center flex flex-wrap justify-center gap-2">
                       {supplier.markets.map(market => (
                         <span key={market} className="px-4 py-1 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-[0.2em] text-white/40 italic">{market}</span>
                       ))}
                    </div>

                    <div className="w-48 flex flex-col items-center gap-2">
                       {supplier.isVerified ? (
                         <div className="flex items-center gap-2 text-green-400 font-black uppercase tracking-[0.2em] text-[9px] italic">
                            <CheckCircle2 size={12} />
                            Verified Provider
                         </div>
                       ) : (
                         <div className="flex items-center gap-2 text-gold-accent font-black uppercase tracking-[0.2em] text-[9px] italic">
                            <AlertCircle size={12} />
                            Audit Required
                         </div>
                       )}
                    </div>

                    <div className="w-12 text-right">
                       <button className="p-2 text-white/20 hover:text-white transition-colors">
                          <MoreVertical size={20} />
                       </button>
                    </div>
                  </div>

                  {/* Quick Actions Overlay for Pending */}
                  {!supplier.isVerified && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6 rounded-[40px]">
                       <button className="px-10 py-4 rounded-full bg-white text-black font-black uppercase tracking-[0.2em] text-[10px] hover:bg-green-400 transition-all duration-500 italic flex items-center gap-2">
                          <ShieldCheck size={14} />
                          Approve Stakeholder
                       </button>
                       <button className="px-10 py-4 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 font-black uppercase tracking-[0.2em] text-[10px] hover:bg-red-500 hover:text-white transition-all duration-500 italic flex items-center gap-2">
                          <XCircle size={14} />
                          Reject Entity
                       </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Global Stats */}
          <div className="space-y-10">
            <div className="p-10 rounded-[48px] bg-white/[0.02] border border-white/10 space-y-8 backdrop-blur-3xl">
              <h3 className="text-xl font-display font-bold uppercase italic tracking-tight border-b border-white/5 pb-6">Global Node Health</h3>
              <div className="space-y-8">
                {[
                  { label: "Active Suppliers", value: "32", trend: "+5 MoM" },
                  { label: "Marketplace GMV", value: "$1.2M", trend: "+22%" },
                  { label: "Avg. Fill Rate", value: "94.2%", trend: "Stable" },
                  { label: "Logistics Latency", value: "1.2d", trend: "-0.4d" }
                ].map((stat, i) => (
                  <div key={i} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-[0.2em] text-white/20 italic">
                      <span>{stat.label}</span>
                      <span className="text-electric-violet">{stat.trend}</span>
                    </div>
                    <p className="text-3xl font-display font-medium text-white italic">{stat.value}</p>
                  </div>
                ))}
              </div>
              <button className="w-full py-4 rounded-full bg-electric-violet text-white text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all duration-500 italic">
                Generate Fiscal Report
              </button>
            </div>

            <div className="p-10 rounded-[48px] bg-gold-accent/5 border border-gold-accent/10 space-y-6">
              <div className="flex items-center gap-3 text-gold-accent">
                <AlertCircle size={18} />
                <h3 className="text-lg font-display font-bold uppercase italic tracking-tight">Active Discrepancies</h3>
              </div>
              <p className="text-xs text-ice-white/60 font-light leading-relaxed italic">
                3 orders flagged for logistics delay in the Atlanta region. Audit required for supplier "Silk & Edge".
              </p>
              <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.1em] text-gold-accent group">
                Review Discrepancies <ArrowUpRight size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
