import React from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  Sparkles, 
  ArrowRight, 
  Layers,
  Zap,
  Globe,
  Share2
} from 'lucide-react';
import { Link } from 'react-router-dom';

const TRENDS = [
  {
    id: 't1',
    title: 'Metallic Knotless',
    description: 'Blending high-shine silver fibers with traditional knotless techniques for a futuristic, afrofuturist aesthetic.',
    sentiment: '+450% surge this month',
    image: 'https://picsum.photos/seed/trend1/800/1200',
    tags: ['Metallic', 'Knotless', 'Futuristic']
  },
  {
    id: 't2',
    title: 'Team-Spirit Stitch',
    description: 'Precision stitch braids incorporating team colors and matching accessories. Peak volume in Las Vegas market.',
    sentiment: 'Viral in NV & CA',
    image: 'https://picsum.photos/seed/trend2/800/1200',
    tags: ['Stitch Braid', 'Gameday', 'Raiders']
  },
  {
    id: 't3',
    title: 'Boho Loc Fusion',
    description: 'Soft-texture locs with loose curly ends, creating a regal yet effortless vacation-ready look.',
    sentiment: 'Trending in Resort Wear',
    image: 'https://picsum.photos/seed/trend3/800/1200',
    tags: ['Locs', 'Boho', 'Summer']
  }
];

export default function TrendReport() {
  return (
    <div className="min-h-screen bg-black pt-24 pb-32">
      {/* Editorial Header */}
      <section className="relative h-[60vh] flex flex-col justify-center px-8 border-b border-white/5 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/trend_hero/1920/1080" 
            className="w-full h-full object-cover opacity-30 grayscale"
            alt="Trend Hero"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        </div>
        
        <div className="max-w-7xl mx-auto w-full relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-4 text-electric-violet">
              <Sparkles size={20} />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] italic">Intelligence & Forecast</span>
            </div>
            <h1 className="text-7xl md:text-[8rem] font-display font-medium tracking-tighter text-ice-white leading-[0.8] uppercase italic">
              Braid <span className="text-white not-italic">Brief.</span>
            </h1>
            <p className="text-2xl md:text-3xl text-ice-white/50 max-w-2xl font-light italic leading-tight">
              AI-driven trend analysis of the Braid Boss ecosystem. High-fidelity foresight for multicultural beauty.
            </p>
          </motion.div>
        </div>

        {/* Live Stats Bar */}
        <div className="absolute bottom-0 left-0 w-full bg-white text-black py-4 overflow-hidden whitespace-nowrap border-t border-white/10">
          <motion.div 
            animate={{ x: [0, -1000] }}
            transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
            className="inline-block"
          >
            {[...Array(10)].map((_, i) => (
              <span key={i} className="text-[10px] font-black uppercase tracking-[0.2em] italic mr-20">
                Metallic Fiber Demand <span className="text-emerald-600">+12%</span> // 
                Vegas Node Heat <span className="text-emerald-600">High</span> // 
                Raiders Bead Stock <span className="text-red-500">Low</span> // 
                Avg Booking Value <span className="text-emerald-600">$185</span> //
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Trend Grid */}
      <section className="max-w-7xl mx-auto px-8 py-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
          {TRENDS.map((trend, idx) => (
            <motion.div
              key={trend.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.2 }}
              className="group cursor-pointer"
            >
              <div className="aspect-[3/4] relative overflow-hidden rounded-[48px] bg-white/[0.03] border border-white/5 shadow-2xl">
                <img 
                  src={trend.image} 
                  alt={trend.title} 
                  className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent group-hover:opacity-60 transition-opacity" />
                
                <div className="absolute top-8 left-8 flex flex-wrap gap-2">
                  {trend.tags.map(tag => (
                    <span key={tag} className="px-4 py-1.5 bg-black/40 backdrop-blur-xl rounded-full text-[9px] font-black uppercase tracking-[0.2em] text-white/60 border border-white/10 italic">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="absolute bottom-8 left-8 right-8 space-y-4">
                  <div className="flex items-center gap-2 text-gold-accent">
                    <TrendingUp size={14} />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] italic">{trend.sentiment}</span>
                  </div>
                  <h3 className="text-4xl font-display font-medium text-white tracking-tighter uppercase italic leading-none">
                    {trend.title}
                  </h3>
                </div>
              </div>
              <div className="mt-8 px-4">
                <p className="text-sm text-white/50 font-light leading-relaxed italic group-hover:text-white transition-colors duration-500">
                  {trend.description}
                </p>
                <Link to="/search" className="inline-flex items-center gap-2 mt-6 text-[10px] font-black uppercase tracking-[0.3em] text-electric-violet italic hover:translate-x-2 transition-transform">
                  Book This Look <ArrowRight size={14} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* AI Market Meta Section */}
      <section className="bg-white/5 border-y border-white/5 py-32 px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
          <div className="space-y-12">
            <div className="p-4 w-16 h-16 rounded-[24px] bg-electric-violet flex items-center justify-center shadow-glow">
              <Layers size={32} className="text-white" />
            </div>
            <div className="space-y-6">
              <h2 className="text-5xl md:text-6xl font-display font-medium tracking-tighter text-white uppercase italic leading-tight">
                Predictive <br /><span className="text-electric-violet">Artistry.</span>
              </h2>
              <p className="text-xl text-white/50 font-light italic leading-relaxed max-w-lg">
                Braid Boss AI analyzes social signals, marketplace velocity, and local cultural nodes to predict the next 90 days of demand. Don't just react—own the style.
              </p>
            </div>
            <div className="flex items-center gap-12 pt-8 border-t border-white/5">
              <div className="space-y-2">
                <p className="text-4xl font-display font-medium text-white italic">14.2M</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 italic">Styles Analyzed</p>
              </div>
              <div className="space-y-2">
                <p className="text-4xl font-display font-medium text-gold-accent italic">94%</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 italic">Accurate Forecast</p>
              </div>
            </div>
          </div>

          <div className="relative">
             <div className="grid grid-cols-2 gap-6">
               {[
                 { label: 'Waitlist', val: '2k+', color: 'text-white' },
                 { label: 'Demand', val: '+24%', color: 'text-emerald-500' },
                 { label: 'Velocity', val: 'High', color: 'text-glow-lavender' },
                 { label: 'Markets', val: 'Global', color: 'text-gold-accent' }
               ].map((stat, i) => (
                 <motion.div
                   key={i}
                   whileHover={{ scale: 1.05, rotate: 1 }}
                   className="p-10 rounded-[40px] bg-white/[0.02] border border-white/10 space-y-4"
                 >
                   <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 italic">{stat.label}</span>
                   <p className={`text-4xl font-display font-medium italic ${stat.color}`}>{stat.val}</p>
                 </motion.div>
               ))}
             </div>
             {/* Decorative Elements */}
             <div className="absolute -top-20 -right-20 w-64 h-64 bg-electric-violet/20 blur-[100px] rounded-full" />
             <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-gold-accent/10 blur-[100px] rounded-full" />
          </div>
        </div>
      </section>

      {/* Market Heat Map CTA */}
      <section className="max-w-7xl mx-auto px-8 py-32 text-center">
        <motion.div
           initial={{ opacity: 0 }}
           whileInView={{ opacity: 1 }}
           className="space-y-12"
        >
          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-display font-medium text-white italic uppercase tracking-tighter">Ready to Scale your Studio?</h2>
            <p className="text-lg text-white/40 font-light italic max-w-xl mx-auto">Access professional-grade beauty intelligence and connect with the Braid Boss network.</p>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <button className="px-12 py-6 bg-white text-black rounded-full font-black uppercase tracking-[0.3em] text-[10px] hover:bg-electric-violet hover:text-white transition-all shadow-2xl italic flex items-center gap-3">
              Explore Style Map <Globe size={14} />
            </button>
            <button className="px-12 py-6 bg-white/5 border border-white/10 text-white rounded-full font-black uppercase tracking-[0.3em] text-[10px] hover:bg-white hover:text-black transition-all italic flex items-center gap-3">
              Share Insights <Share2 size={14} />
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
