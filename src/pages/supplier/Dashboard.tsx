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
  AlertCircle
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

export default function SupplierDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'markets'>('overview');

  return (
    <div className="min-h-screen bg-black pt-24 pb-32">
      <div className="max-w-7xl mx-auto px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="space-y-4">
            <span className="text-gold-accent font-black uppercase tracking-[0.3em] text-[10px] block italic">Strategic Partner Portal</span>
            <h1 className="text-6xl md:text-[6rem] font-display font-medium tracking-tighter text-ice-white leading-[0.8] uppercase italic">
              Noir Braid <br /> <span className="text-white not-italic">Atelier.</span>
            </h1>
          </div>
          <div className="flex gap-4">
            <button className="px-8 py-4 rounded-full bg-white text-black font-black uppercase tracking-[0.2em] text-[10px] hover:bg-gold-accent transition-all duration-500 shadow-2xl shadow-black shadow-gold-accent/10 italic">
              Push New SKU
            </button>
            <button className="p-4 rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white transition-all">
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
          {[
            { label: "Total Revenue", value: "$42.5K", trend: "+12.5%", icon: <TrendingUp className="text-gold-accent" /> },
            { label: "Active Orders", value: "24", trend: "8 Pending", icon: <Truck className="text-electric-violet" /> },
            { label: "Inventory Health", value: "92%", trend: "Stable", icon: <Package className="text-glow-lavender" /> },
            { label: "Partner Braiders", value: "148", trend: "+12 New", icon: <Users className="text-white" /> }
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
                <span className="text-[10px] font-black tracking-[0.1em] text-white/20 uppercase">{stat.trend}</span>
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
          {['overview', 'products', 'orders', 'markets'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`pb-6 text-[10px] font-black uppercase tracking-[0.3em] transition-all relative italic ${activeTab === tab ? 'text-white' : 'text-white/20 hover:text-white/40'}`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold-accent" />
              )}
            </button>
          ))}
        </div>

        {/* Dynamic Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {activeTab === 'overview' && (
            <>
              {/* Chart Section */}
              <div className="lg:col-span-2 space-y-12">
                <div className="p-10 rounded-[48px] bg-white/[0.01] border border-white/5 space-y-8">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-display font-medium uppercase italic tracking-tight">Supply Velocity</h3>
                    <div className="flex gap-2">
                       <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-[0.2em] text-white/40 italic">7 Days</span>
                    </div>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={MOCK_SALES_DATA}>
                        <defs>
                          <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#C99A2E" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#C99A2E" stopOpacity={0}/>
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
                          stroke="#C99A2E" 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorSales)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Market Reach */}
                  <div className="p-10 rounded-[48px] bg-white/[0.02] border border-white/5 space-y-6">
                    <h3 className="text-xl font-display font-bold uppercase italic tracking-tight">Global Markets</h3>
                    <div className="space-y-6">
                      {[
                        { city: "New York Hub", share: "45%", trend: "+5%" },
                        { city: "Atlanta Terminal", share: "22%", trend: "+12%" },
                        { city: "Houston Depot", share: "18%", trend: "-2%" }
                      ].map((market, i) => (
                        <div key={i} className="flex items-center justify-between pb-4 border-b border-white/5 last:border-0 last:pb-0">
                          <div>
                            <p className="text-sm font-bold uppercase tracking-tight text-ice-white">{market.city}</p>
                            <p className="text-[9px] text-white/20 font-black uppercase tracking-[0.2em] italic">{market.share} Market Share</p>
                          </div>
                          <span className={`text-[10px] font-black ${market.trend.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>{market.trend}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Supply Alerts */}
                  <div className="p-10 rounded-[48px] bg-electric-violet/5 border border-electric-violet/10 space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-20">
                      <BarChart3 size={40} className="text-electric-violet" />
                    </div>
                    <h3 className="text-xl font-display font-bold uppercase italic tracking-tight text-white">AI Insights</h3>
                    <div className="space-y-6 relative z-10">
                      <div className="flex gap-4">
                         <AlertCircle size={18} className="text-gold-accent shrink-0" />
                         <p className="text-xs text-ice-white/60 font-light italic leading-relaxed">
                           "Projected spike in Silver & Black accessories demand for Las Vegas region next week. Increase SKU-S04 inventory by 20%."
                         </p>
                      </div>
                      <button className="w-full py-4 text-[9px] font-black uppercase tracking-[0.2em] border border-white/10 rounded-full hover:bg-white/10 transition-colors italic">
                        Deploy Inventory Update
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Orders List */}
              <div className="space-y-8">
                <div className="flex items-end justify-between border-b border-white/5 pb-4">
                  <h3 className="text-xl font-display font-bold uppercase italic tracking-tight">Active Shipments</h3>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20">Marketplace Feed</p>
                </div>
                <div className="space-y-6">
                  {[
                    { id: "#7701", name: "Elite Braids NY", amount: "$420.00", status: "processing", icon: <Clock size={16} className="text-blue-400" /> },
                    { id: "#7698", name: "Noir Artistry", amount: "$150.00", status: "shipped", icon: <Truck size={16} className="text-electric-violet" /> },
                    { id: "#7695", name: "Glow Studio", amount: "$890.00", status: "delivered", icon: <CheckCircle2 size={16} className="text-green-400" /> },
                    { id: "#7692", name: "Royal Locs ATL", amount: "$225.00", status: "processing", icon: <Clock size={16} className="text-blue-400" /> }
                  ].map((order, i) => (
                    <div key={i} className="flex items-center gap-6 p-6 rounded-[32px] bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all group">
                      <div className="w-12 h-12 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0">
                        {order.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold uppercase tracking-tight text-ice-white truncate">{order.name}</h4>
                          <span className="text-sm font-display font-medium text-white">{order.amount}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 italic">{order.id}</span>
                          <span className="w-1 h-1 rounded-full bg-white/10" />
                          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30 italic uppercase">{order.status}</span>
                        </div>
                      </div>
                      <button className="p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowRight size={14} className="text-white/40" />
                      </button>
                    </div>
                  ))}
                </div>
                <button className="w-full py-6 rounded-[32px] border border-white/5 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/5 transition-all italic text-white/20 hover:text-white">
                  Audit Transaction Ledger
                </button>
              </div>
            </>
          )}

          {activeTab === 'products' && (
            <div className="lg:col-span-3">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
                <div className="relative flex-1 w-full md:max-w-md">
                   <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                   <input 
                     type="text" 
                     placeholder="Filter inventory by SKU or Keyword..."
                     className="w-full bg-white/[0.03] border border-white/10 rounded-full py-4 pl-14 pr-8 text-sm focus:outline-none focus:border-gold-accent transition-all font-light italic"
                   />
                </div>
                <div className="flex gap-4">
                  <button className="px-8 py-4 rounded-full bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-[0.2em] hover:bg-white/10 transition-all italic">
                    Bulk CSV Upload
                  </button>
                  <button className="px-8 py-4 rounded-full bg-white text-black text-[9px] font-black uppercase tracking-[0.2em] hover:bg-gold-accent transition-all italic">
                    Inventory Audit
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {[
                  { name: "Pre-Stretched #1B", sku: "SKU-S01", stock: 450, price: "$4.50" },
                  { name: "Extreme Edge Gel", sku: "SKU-S02", stock: 120, price: "$8.00" },
                  { name: "Precision Parting Combs", sku: "SKU-S03", stock: 85, price: "$3.50" },
                  { name: "Silver Parting Clips", sku: "SKU-S04", stock: 12, price: "$10.00", alert: true }
                ].map((product, i) => (
                  <div key={i} className={`p-8 rounded-[40px] bg-white/[0.02] border transition-all duration-500 hover:bg-white/[0.04] group space-y-6 ${product.alert ? 'border-red-400/30' : 'border-white/5'}`}>
                    <div className="flex justify-between items-start">
                      <div className="w-16 h-16 rounded-2xl bg-deep-navy border border-white/5 overflow-hidden">
                        <div className="w-full h-full bg-white/[0.03] animate-pulse" />
                      </div>
                      <button className="p-2 text-white/20 hover:text-white">
                        <MoreVertical size={18} />
                      </button>
                    </div>
                    <div>
                      <h4 className="text-xl font-display font-bold tracking-tighter uppercase italic text-ice-white">{product.name}</h4>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 mt-1 italic">{product.sku}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-y border-white/5 py-6">
                      <div className="space-y-1">
                        <p className={`text-2xl font-display font-medium italic ${product.alert ? 'text-red-400' : 'text-ice-white'}`}>{product.stock}</p>
                        <p className="text-[9px] text-white/20 font-black uppercase tracking-[0.2em] italic">In Stock</p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-2xl font-display font-medium text-ice-white italic">{product.price}</p>
                        <p className="text-[9px] text-white/20 font-black uppercase tracking-[0.2em] italic">Wholesale</p>
                      </div>
                    </div>
                    <button className="w-full py-4 rounded-full border border-white/10 text-[9px] font-black uppercase tracking-[0.2em] hover:bg-white text-black transition-all italic">
                      Update Listing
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
