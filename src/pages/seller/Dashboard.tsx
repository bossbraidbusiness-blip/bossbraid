import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Package, 
  Plus, 
  TrendingUp, 
  Users, 
  MapPin, 
  BarChart3, 
  Truck, 
  Settings, 
  Search,
  ArrowRight,
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertCircle,
  LayoutGrid,
  ShoppingBag,
  ExternalLink,
  Zap,
  Tag
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MOCK_SALES_DATA = [
  { name: 'Mon', sales: 400 },
  { name: 'Tue', sales: 300 },
  { name: 'Wed', sales: 600 },
  { name: 'Thu', sales: 800 },
  { name: 'Fri', sales: 500 },
  { name: 'Sat', sales: 900 },
  { name: 'Sun', sales: 700 },
];

export default function SellerDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'orders' | 'marketing'>('overview');
  const [isShopifyConnected, setIsShopifyConnected] = useState(false);

  return (
    <div className="min-h-screen bg-black pt-24 pb-32">
      <div className="max-w-7xl mx-auto px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
               <span className="text-equity-orange font-black uppercase tracking-[0.3em] text-[10px] block italic">Commerce Hub — Braid Boss OS</span>
               {isShopifyConnected && (
                 <div className="px-4 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase tracking-[0.2em] italic flex items-center gap-2">
                   <Zap size={10} /> Shopify Connected
                 </div>
               )}
            </div>
            <h1 className="text-6xl md:text-[6rem] font-display font-medium tracking-tighter text-ice-white leading-[0.8] uppercase italic">
              Venture <br /> <span className="text-white not-italic">Infrastructure.</span>
            </h1>
          </div>
          <div className="flex gap-4">
            {!isShopifyConnected ? (
              <button 
                onClick={() => setIsShopifyConnected(true)}
                className="px-8 py-4 rounded-full bg-white/[0.05] border border-white/10 text-white font-black uppercase tracking-[0.2em] text-[10px] hover:bg-white hover:text-black transition-all duration-700 italic flex items-center gap-3"
              >
                Sync with Shopify <ExternalLink size={14} />
              </button>
            ) : (
              <button className="px-8 py-4 rounded-full bg-white text-black font-black uppercase tracking-[0.2em] text-[10px] hover:bg-equity-orange hover:text-white transition-all duration-500 shadow-2xl shadow-black italic">
                Launch Drop
              </button>
            )}
            <button className="p-4 rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all">
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
          {[
            { label: "Marketplace GMV", value: "$12.8K", trend: "+24.5%", icon: <TrendingUp className="text-equity-orange" /> },
            { label: "Open Orders", value: "18", trend: "5 Pickups", icon: <Truck className="text-electric-violet" /> },
            { label: "Store Visibility", value: "2.4K", trend: "+15% Reach", icon: <LayoutGrid className="text-glow-lavender" /> },
            { label: "Community Stake", value: "12%", trend: "Institutional", icon: <ShoppingBag className="text-white" /> }
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-[40px] bg-white/[0.02] border border-white/5 space-y-4"
            >
              <div className="flex justify-between items-start">
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5">
                  {stat.icon}
                </div>
                <span className="text-[10px] font-black tracking-[0.1em] text-white/20 uppercase italic">{stat.trend}</span>
              </div>
              <div>
                <p className="text-4xl font-display font-medium text-ice-white italic">{stat.value}</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mt-1 italic">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-12 border-b border-white/5 mb-12 overflow-x-auto no-scrollbar">
          {['overview', 'inventory', 'orders', 'marketing'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`pb-6 text-[11px] font-black uppercase tracking-[0.3em] transition-all relative italic ${activeTab === tab ? 'text-white' : 'text-white/20 hover:text-white/40'}`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div layoutId="tab-underline-seller" className="absolute bottom-0 left-0 right-0 h-0.5 bg-equity-orange" />
              )}
            </button>
          ))}
        </div>

        {/* Main Dashboard Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {activeTab === 'overview' && (
            <>
              <div className="lg:col-span-2 space-y-12">
                 {/* Revenue Chart */}
                 <div className="p-10 rounded-[48px] bg-white/[0.01] border border-white/5 space-y-8">
                    <div className="flex items-center justify-between">
                       <div className="space-y-1">
                          <h3 className="text-2xl font-display font-medium uppercase italic tracking-tight">Revenue Velocity</h3>
                          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20">Institutional Capital Intake</p>
                       </div>
                       <select className="bg-white/5 border border-white/10 rounded-full px-6 py-2 text-[10px] font-black uppercase tracking-[0.2em] italic outline-none">
                          <option>Past 7 Nodes</option>
                          <option>Past 30 Nodes</option>
                       </select>
                    </div>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={MOCK_SALES_DATA}>
                          <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#FF8A3D" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#FF8A3D" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                          <XAxis 
                            dataKey="name" 
                            stroke="#ffffff20" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false}
                            tick={{ fill: '#ffffff40', fontWeight: 'bold' }}
                          />
                          <YAxis hide />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                            labelStyle={{ color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', fontSize: '10px', fontWeight: 'bold', letterSpacing: '0.1em' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="sales" 
                            stroke="#FF8A3D" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorRevenue)" 
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                 </div>

                 {/* Regional Reach & Activity */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="p-10 rounded-[48px] bg-white/[0.02] border border-white/5 space-y-8">
                       <h3 className="text-xl font-display font-medium uppercase italic tracking-tight border-b border-white/5 pb-6">Market Nodes</h3>
                       <div className="space-y-6">
                          {[
                            { node: "Las Vegas Hub", volume: "$6.2K", index: 92 },
                            { node: "Atlanta Studio", volume: "$3.8K", index: 78 },
                            { node: "Chicago Depot", volume: "$2.8K", index: 64 }
                          ].map((market, i) => (
                            <div key={i} className="space-y-4">
                               <div className="flex items-end justify-between">
                                  <div>
                                     <p className="text-sm font-bold uppercase tracking-tight text-white">{market.node}</p>
                                     <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20 italic">Node Intake: {market.volume}</p>
                                  </div>
                                  <span className="text-[10px] font-black text-equity-orange">{market.index}% Heat</span>
                               </div>
                               <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                  <div className="h-full bg-equity-orange" style={{ width: `${market.index}%` }} />
                               </div>
                            </div>
                          ))}
                       </div>
                    </div>

                    <div className="p-10 rounded-[48px] bg-gold-accent/5 border border-gold-accent/10 space-y-8 relative overflow-hidden group">
                       <div className="absolute top-0 right-0 p-8 opacity-20">
                          <Zap size={48} className="text-gold-accent" />
                       </div>
                       <h3 className="text-xl font-display font-medium uppercase italic tracking-tight text-white relative z-10">AI Commerce Logic</h3>
                       <p className="text-sm text-ice-white/50 font-light italic leading-relaxed relative z-10">
                         "Trend analysis indicates a 40% surge in Silver Accessory interest for Raiders away games. Recommend running a 15% discount for Las Vegas loyalists."
                       </p>
                       <button className="w-full py-4 rounded-full bg-gold-accent text-black text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white transition-all duration-700 italic relative z-10">
                         Execute Growth Strategy
                       </button>
                    </div>
                 </div>
              </div>

              {/* Order Feed */}
              <div className="space-y-8">
                 <div className="flex items-end justify-between border-b border-white/5 pb-4">
                    <h3 className="text-xl font-display font-bold uppercase italic tracking-tight">Active Supply Chain</h3>
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20">Operational Ledger</p>
                 </div>
                 <div className="space-y-6">
                    {[
                      { id: "#B-102", customer: "Amara J.", item: "Raiders Bomber", status: "pickup", time: "12m left" },
                      { id: "#B-101", customer: "Zion W.", item: "Noir Gold Set", status: "shipped", time: "2.4h ago" },
                      { id: "#B-100", customer: "Nia R.", item: "Silk Bonnet", status: "delivery", time: "Arriving 2PM" },
                      { id: "#B-099", customer: "Kyra D.", item: "Elite Edge Gel", status: "processing", time: "Awaiting Stock" }
                    ].map((order, i) => (
                      <div key={i} className="flex items-center gap-6 p-6 rounded-[32px] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
                         <div className={`w-12 h-12 rounded-2xl bg-white/[0.03] flex items-center justify-center shrink-0 ${order.status === 'pickup' ? 'text-equity-orange' : 'text-white/20'}`}>
                            {order.status === 'pickup' ? <MapPin size={18} /> : <Truck size={18} />}
                         </div>
                         <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                               <h4 className="text-sm font-bold uppercase tracking-tight text-ice-white truncate">{order.customer}</h4>
                               <span className="text-[10px] font-black text-white/40 uppercase italic">{order.status}</span>
                            </div>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mt-1 italic">{order.item}</p>
                         </div>
                         <div className="text-right">
                           <p className="text-[9px] font-black uppercase tracking-[0.1em] text-white/40 mb-1">{order.id}</p>
                           <p className="text-[10px] font-bold text-white italic">{order.time}</p>
                         </div>
                      </div>
                    ))}
                 </div>
                 <button className="w-full py-6 rounded-[32px] border border-white/5 text-[11px] font-black uppercase tracking-[0.4em] text-white/20 hover:bg-white/5 hover:text-white transition-all italic">
                    Audit Fulfillment Logs
                 </button>
              </div>
            </>
          )}

          {activeTab === 'inventory' && (
            <div className="lg:col-span-3 space-y-12">
               <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="relative flex-1 w-full md:max-w-md">
                     <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                     <input 
                       type="text" 
                       placeholder="Audit SKUs, Variants, or Tags..."
                       className="w-full bg-white/[0.03] border border-white/10 rounded-full py-5 pl-14 pr-8 text-sm focus:outline-none focus:border-equity-orange transition-all font-light italic"
                     />
                  </div>
                  <div className="flex gap-4">
                     <button className="px-10 py-4 rounded-full bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:bg-white/10 hover:text-white transition-all italic">
                        SKU Bulk Update
                     </button>
                     <button className="px-10 py-4 rounded-full bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] hover:bg-equity-orange hover:text-white transition-all duration-700 italic flex items-center gap-3">
                        <Plus size={14} /> New Listing
                     </button>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                  {[
                    { name: "Raiders Bomber", sku: "SKU-RB-01", stock: 12, variants: 4, visibility: "High" },
                    { name: "Silk Night Bonnet", sku: "SKU-SB-01", stock: 85, variants: 1, visibility: "Medium" },
                    { name: "Gold Loc Set", sku: "SKU-GL-01", stock: 42, variants: 2, visibility: "High" },
                    { name: "Custom Braid Bead", sku: "SKU-CB-01", stock: 500, variants: 8, visibility: "Trending" }
                  ].map((product, i) => (
                    <div key={i} className="p-10 rounded-[48px] bg-white/[0.02] border border-white/5 space-y-8 group hover:bg-white/[0.04] transition-all duration-700">
                       <div className="flex justify-between items-start">
                          <div className="w-20 h-20 rounded-[24px] bg-deep-navy border border-white/5 overflow-hidden">
                             <div className="w-full h-full bg-white/[0.03]" />
                          </div>
                          <button className="p-3 text-white/20 hover:text-white transition-colors">
                             <MoreVertical size={20} />
                          </button>
                       </div>
                       <div className="space-y-1">
                          <h4 className="text-xl font-display font-bold tracking-tighter uppercase italic text-ice-white group-hover:text-equity-orange transition-colors">{product.name}</h4>
                          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 italic">{product.sku}</p>
                       </div>
                       <div className="grid grid-cols-2 gap-4 border-y border-white/5 py-6">
                          <div className="space-y-1">
                             <p className="text-3xl font-display font-medium text-ice-white italic">{product.stock}</p>
                             <p className="text-[9px] text-white/20 font-black uppercase tracking-[0.2em] italic">Inventory</p>
                          </div>
                          <div className="text-right space-y-1">
                             <p className="text-3xl font-display font-medium text-white italic">{product.variants}</p>
                             <p className="text-[9px] text-white/20 font-black uppercase tracking-[0.2em] italic">Variants</p>
                          </div>
                       </div>
                       <button className="w-full py-4 text-[9px] font-black uppercase tracking-[0.2em] border border-white/10 rounded-full hover:bg-white text-black transition-all duration-700 italic">
                          Manage SKU
                       </button>
                    </div>
                  ))}
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
