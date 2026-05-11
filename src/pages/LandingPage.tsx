import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Search, Calendar, Star, Sparkles, ArrowRight, Zap, Shield, Heart, Cpu, Bot, Globe, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden bg-black text-white">
      {/* Immersive Background */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent-purple/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent-green/10 blur-[120px] rounded-full animate-pulse" />
      </div>

      {/* Hero Section: Recipe 2 (Editorial) */}
      <section className="relative min-h-screen flex flex-col justify-center px-8 pt-32 z-10">
        <div className="max-w-7xl mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-4 mb-12">
              <span className="px-5 py-1.5 rounded-full bg-electric-violet/10 border border-electric-violet/20 text-electric-violet text-[10px] font-black tracking-[0.2em] uppercase">
                Salon Infrastructure
              </span>
              <div className="h-px w-20 bg-white/10" />
              <span className="text-white/30 text-[10px] font-black tracking-[0.2em] uppercase">
                The Future of Artistry
              </span>
            </div>

            <h1 className="text-[18vw] md:text-[14vw] font-display font-medium leading-[0.8] tracking-[-0.05em] mb-16 text-ice-white italic">
              BRAID <br />
              <span className="text-white not-italic">BOSS</span>
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-20 items-end">
              <div className="space-y-8">
                <p className="text-2xl md:text-3xl text-ice-white/60 max-w-xl leading-tight font-light italic">
                  Culturally intentional ecosystem for the modern braider. Elevate your craft, scale your studio.
                </p>
                <div className="h-px w-full bg-gradient-to-r from-white/20 to-transparent" />
              </div>
              
              <div className="flex flex-col sm:flex-row gap-8">
                <Link
                  to="/search"
                  className="group relative px-16 py-8 bg-white text-black font-black text-xs uppercase tracking-[0.3em] hover:bg-electric-violet hover:text-white transition-all duration-700 shadow-2xl shadow-black"
                >
                  <span className="relative z-10 flex items-center gap-4">
                    Reserve Studio Session <ArrowRight className="group-hover:translate-x-2 transition-transform" />
                  </span>
                </Link>
                <Link
                  to="/calendar"
                  className="px-16 py-8 border border-white/10 glass hover:bg-white/5 font-black text-xs uppercase tracking-[0.3em] text-ice-white transition-all duration-700"
                >
                  Join the Network
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Marquee Section */}
      <div className="relative z-10 py-16 border-y border-white/5 overflow-hidden bg-white/[0.02] backdrop-blur-3xl">
        <div className="flex whitespace-nowrap animate-marquee">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-16 mx-16">
              <span className="text-4xl md:text-7xl font-display font-bold uppercase italic tracking-tighter opacity-10">Braiding Artistry</span>
              <div className="w-3 h-3 rounded-full bg-gold-accent shadow-[0_0_20px_#C99A2E]" />
              <span className="text-4xl md:text-7xl font-display font-bold uppercase italic tracking-tighter opacity-10">Cultural Heritage</span>
              <div className="w-3 h-3 rounded-full bg-electric-violet shadow-[0_0_20px_#7C5CFF]" />
              <span className="text-4xl md:text-7xl font-display font-bold uppercase italic tracking-tighter opacity-10">AI-Native</span>
              <div className="w-3 h-3 rounded-full bg-equity-orange shadow-[0_0_20px_#FF8A3D]" />
            </div>
          ))}
        </div>
      </div>

      {/* AI Operations Section */}
      <section className="relative z-10 grid grid-cols-1 lg:grid-cols-2 min-h-screen border-b border-white/5 bg-midnight">
        <div className="p-16 md:p-32 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-white/5 bg-white/[0.01]">
          <span className="text-electric-violet font-black uppercase tracking-[0.3em] text-[10px] mb-10">01 / Marketplace</span>
          <h2 className="text-7xl md:text-[8rem] font-display font-bold tracking-tighter mb-12 leading-[0.85] italic">
            DIGITAL <br /> ARTISTRY.
          </h2>
          <p className="text-2xl text-ice-white/50 mb-16 max-w-md font-light italic leading-relaxed">
            Autonomous booking systems for high-performance artists. Secure your growth in the beauty ecosystem with AI-orchestrated tools.
          </p>
          <div className="grid grid-cols-2 gap-12">
            <div>
              <div className="text-5xl font-display font-bold mb-4 italic text-ice-white">99%</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-black">Automation Core</div>
            </div>
            <div>
              <div className="text-5xl font-display font-bold mb-4 italic text-ice-white">$5K+</div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-black">Monthly Intake</div>
            </div>
          </div>
        </div>
        <div className="relative overflow-hidden group bg-deep-navy">
          <img 
            src="https://picsum.photos/seed/editorial-black-woman-braids/1200/1600" 
            alt="High Fashion Editorial Braids" 
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 scale-105 group-hover:scale-100"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-electric-violet/10 mix-blend-overlay group-hover:opacity-0 transition-opacity duration-1000" />
          <div className="absolute top-12 left-12">
            <h3 className="text-4xl font-display font-bold italic tracking-tighter text-white opacity-40">Precision.</h3>
          </div>
        </div>
      </section>

      {/* Venture Studio Section */}
      <section className="relative z-10 grid grid-cols-1 lg:grid-cols-2 min-h-screen border-b border-white/5 bg-ice-white text-midnight">
        <div className="relative overflow-hidden order-2 lg:order-1 bg-midnight">
          <img 
            src="https://picsum.photos/seed/luxury-braid-studio/1200/1600" 
            alt="Luxury Studio Workspace" 
            className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000 opacity-60"
            referrerPolicy="no-referrer"
          />
          <div className="absolute bottom-20 left-20 bg-midnight text-white p-16 rounded-[48px] shadow-2xl rotate-[-4deg] hidden md:block border border-white/10 backdrop-blur-xl">
            <p className="text-7xl font-display font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-electric-violet to-glow-lavender italic">STYLE.</p>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mt-4 italic">Braiding Excellence</p>
          </div>
        </div>
        <div className="p-16 md:p-32 flex flex-col justify-center order-1 lg:order-2">
          <span className="text-electric-violet font-black uppercase tracking-[0.3em] text-[10px] mb-10">02 / Studio Ops</span>
          <h2 className="text-7xl md:text-[8rem] font-display font-bold tracking-tighter mb-16 leading-[0.8] uppercase italic">
            OWN YOUR <br /> <span className="text-electric-violet not-italic">ART.</span>
          </h2>
          <p className="text-2xl font-light italic leading-relaxed mb-16 max-w-md text-midnight/70">
            From session artist to studio owner. Our Braid Boss OS provides the infrastructure for sustainable business growth.
          </p>
          
          <div className="space-y-12">
            <div className="flex items-start gap-10">
              <div className="w-16 h-16 rounded-3xl bg-midnight text-white flex items-center justify-center shrink-0 shadow-xl">
                <Bot className="text-electric-violet" size={32} />
              </div>
              <div className="space-y-2">
                <h4 className="text-2xl font-display font-bold tracking-tighter uppercase italic">Professional OS</h4>
                <p className="text-midnight/50 font-light leading-relaxed">Enterprise-grade tools for modern independent stylists.</p>
              </div>
            </div>
            <div className="flex items-start gap-10">
              <div className="w-16 h-16 rounded-3xl bg-midnight text-white flex items-center justify-center shrink-0 shadow-xl">
                <TrendingUp className="text-gold-accent" size={32} />
              </div>
              <div className="space-y-2">
                <h4 className="text-2xl font-display font-bold tracking-tighter uppercase italic">Studio Velocity</h4>
                <p className="text-midnight/50 font-light leading-relaxed">AI-optimized scheduling and pricing for maximum business scaling.</p>
              </div>
            </div>
          </div>

          <Link to="/onboarding" className="mt-20 inline-flex items-center gap-6 text-xs font-black uppercase tracking-[0.3em] border-b-2 border-midnight/10 pb-4 hover:border-electric-violet transition-all w-fit italic group">
            Launch Your Studio <ArrowRight className="group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Featured Styles: The Trend Report */}
      <section className="relative z-10 py-32 px-8 bg-white/[0.01]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-12">
            <div className="max-w-3xl space-y-4">
              <span className="text-gold-accent font-black uppercase tracking-[0.3em] text-[10px] mb-6 block italic">Vogue Selection</span>
              <h2 className="text-7xl md:text-9xl font-display font-bold tracking-tighter leading-none italic uppercase">THE TREND <br /> REPORT.</h2>
            </div>
            <Link to="/search" className="group flex items-center gap-6 text-xs font-black uppercase tracking-[0.3em] border-b-2 border-white/10 pb-4 hover:border-white transition-all italic">
              Explore All Artistry <ArrowRight className="group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-16">
            {[
              { id: 'knotless', name: 'Boho Knotless', price: 280, studio: 'Studio Midnight', seed: 'knotless-braids-vogue' },
              { id: 'stitch', name: 'Stitch Geometry', price: 150, studio: 'Noir Atelier', seed: 'stitch-braids-fashion' },
              { id: 'goddess', name: 'Goddess Fusion', price: 320, studio: 'Elite Braid Studio', seed: 'goddess-braids-editorial' }
            ].map((style) => (
              <div key={style.id} className="group cursor-pointer">
                <div className="relative aspect-[4/5] mb-10 overflow-hidden rounded-[48px] border border-white/5 bg-deep-navy">
                  <img
                    src={`https://picsum.photos/seed/${style.seed}/1000/1250`}
                    alt={style.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 grayscale group-hover:grayscale-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-8 right-8 px-5 py-2 bg-black/60 backdrop-blur-xl rounded-full text-[9px] font-black uppercase tracking-[0.2em] border border-white/10 italic">
                    Editorial
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                </div>
                <div className="flex justify-between items-start px-4">
                  <div className="space-y-1">
                    <h4 className="text-3xl font-display font-bold uppercase italic tracking-tighter text-ice-white">{style.name}</h4>
                    <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.2em] italic">{style.studio}</p>
                  </div>
                  <div className="text-2xl font-display font-medium text-ice-white italic">${style.price}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 py-48 px-8 text-center border-t border-white/5 bg-midnight overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-electric-violet/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="max-w-5xl mx-auto relative z-10">
          <h2 className="text-8xl md:text-[12rem] font-display font-bold tracking-tighter mb-20 leading-[0.8] uppercase italic text-white">
            JOIN THE <br /> <span className="text-electric-violet">NETWORK.</span>
          </h2>
          <div className="flex flex-col sm:flex-row gap-10 justify-center">
            <Link
              to="/auth"
              className="px-20 py-10 bg-white text-black font-black text-xs uppercase tracking-[0.4em] hover:bg-electric-violet hover:text-white transition-all duration-700 shadow-2xl shadow-black hover:scale-105"
            >
              Start Your Journey
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
