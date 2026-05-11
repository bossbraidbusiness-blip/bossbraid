import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { Search, Star, Calendar, ShieldCheck, ArrowRight } from "lucide-react";

const TRENDING_STYLES = [
  { id: 1, name: "Boho Knotless", price: 180, image: "https://picsum.photos/seed/braids1/400/500" },
  { id: 2, name: "Fulani Braids", price: 150, image: "https://picsum.photos/seed/braids2/400/500" },
  { id: 3, name: "Butterfly Locs", price: 220, image: "https://picsum.photos/seed/braids3/400/500" },
  { id: 4, name: "Stitch Braids", price: 120, image: "https://picsum.photos/seed/braids4/400/500" },
];

export default function Landing() {
  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden rounded-[4rem]">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/braid-hero/1920/1080?blur=4" 
            alt="Hero" 
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-liquid-dark/50 to-liquid-dark"></div>
        </div>

        <div className="relative z-10 text-center space-y-8 max-w-4xl px-4">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl md:text-8xl font-display font-bold tracking-tighter leading-none"
          >
            Liquid Urban <br />
            <span className="gold-text italic">Divas</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-400 max-w-2xl mx-auto"
          >
            The premium marketplace for elite braiders and style icons. 
            Book your next masterpiece in seconds.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col md:flex-row items-center justify-center gap-4 pt-4"
          >
            <div className="glass-card p-2 flex items-center gap-4 w-full md:w-auto">
              <div className="flex items-center gap-2 px-4">
                <Search className="text-liquid-green" size={20} />
                <input 
                  type="text" 
                  placeholder="Search styles or braiders..." 
                  className="bg-transparent border-none focus:ring-0 text-white placeholder:text-gray-500 w-full md:w-64"
                />
              </div>
              <Link to="/search" className="liquid-gradient px-8 py-3 rounded-2xl font-bold hover:scale-105 transition-transform flex items-center gap-2">
                Explore <ArrowRight size={18} />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Floating Elements */}
        <div className="absolute top-1/4 left-10 w-32 h-32 bg-liquid-purple/20 blur-3xl rounded-full animate-pulse"></div>
        <div className="absolute bottom-1/4 right-10 w-48 h-48 bg-liquid-green/10 blur-3xl rounded-full animate-pulse"></div>
      </section>

      {/* Trending Styles */}
      <section className="space-y-12">
        <div className="flex items-end justify-between px-4">
          <div className="space-y-2">
            <h2 className="text-4xl font-display font-bold">Trending <span className="text-liquid-green italic">Now</span></h2>
            <p className="text-gray-400">The most requested styles this week</p>
          </div>
          <Link to="/search" className="text-liquid-purple font-semibold hover:underline flex items-center gap-1">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-4">
          {TRENDING_STYLES.map((style, i) => (
            <motion.div 
              key={style.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="group relative h-[450px] rounded-[2.5rem] overflow-hidden glass-card p-0 border-none"
            >
              <img 
                src={style.image} 
                alt={style.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-liquid-dark via-transparent to-transparent opacity-80"></div>
              <div className="absolute bottom-0 left-0 w-full p-8 space-y-2">
                <h3 className="text-2xl font-bold">{style.name}</h3>
                <div className="flex items-center justify-between">
                  <span className="text-liquid-green font-bold text-xl">from ${style.price}</span>
                  <button className="glass p-3 rounded-full hover:bg-liquid-purple transition-colors">
                    <Calendar size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
        {[
          { icon: Star, title: "Elite Talent", desc: "Every braider is vetted for quality and professionalism." },
          { icon: ShieldCheck, title: "Secure Payments", desc: "Your deposit is held securely until the service is complete." },
          { icon: Calendar, title: "Instant Booking", desc: "Real-time availability and instant confirmations." },
        ].map((feature, i) => (
          <div key={i} className="glass-card space-y-4 hover:translate-y-[-8px] transition-transform">
            <div className="w-14 h-14 rounded-2xl liquid-gradient flex items-center justify-center shadow-lg shadow-liquid-purple/20">
              <feature.icon size={28} className="text-white" />
            </div>
            <h3 className="text-2xl font-bold">{feature.title}</h3>
            <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
          </div>
        ))}
      </section>

      {/* CTA Section */}
      <section className="px-4">
        <div className="glass-card liquid-gradient p-12 md:p-20 rounded-[4rem] text-center space-y-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-liquid-dark/20 backdrop-blur-[2px]"></div>
          <div className="relative z-10 space-y-6">
            <h2 className="text-4xl md:text-6xl font-display font-bold tracking-tighter">Ready to Boss Up Your Style?</h2>
            <p className="text-xl text-white/80 max-w-2xl mx-auto">
              Join thousands of divas who trust BraidBoss for their signature looks.
            </p>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              <Link to="/auth" className="bg-white text-liquid-dark px-10 py-4 rounded-2xl font-bold text-lg hover:scale-105 transition-transform">
                Get Started
              </Link>
              <Link to="/search" className="glass px-10 py-4 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all">
                Browse Braiders
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
