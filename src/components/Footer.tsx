import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Twitter, Facebook, Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative z-10 bg-black border-t border-white/10 pt-24 pb-12 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 mb-24">
          <div>
            <h2 className="text-[10vw] lg:text-[6vw] font-black leading-[0.8] tracking-tighter uppercase mb-12">
              BOOK THE <br />
              <span className="text-electric-violet">BRAID.</span>
            </h2>
            <p className="text-ice-white/40 text-xl font-light italic max-w-md mb-12">
              The ultimate ecosystem for Liquid Urban Divas. Braiding artistry, luxury supplies, and cinematic style.
            </p>
            <div className="flex flex-col sm:flex-row gap-8">
              <a href="#" className="group flex items-center gap-3 text-xl font-black uppercase tracking-tighter hover:text-electric-violet transition-colors">
                Instagram <ArrowRight className="-rotate-45 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </a>
              <a href="#" className="group flex items-center gap-3 text-xl font-black uppercase tracking-tighter hover:text-equity-orange transition-colors">
                Twitter <ArrowRight className="-rotate-45 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </a>
              <a href="#" className="group flex items-center gap-3 text-xl font-black uppercase tracking-tighter hover:text-gold-accent transition-colors">
                TikTok <ArrowRight className="-rotate-45 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-12">
            <div className="space-y-8">
              <h4 className="text-xs font-black uppercase tracking-widest text-white/40">Marketplace</h4>
              <ul className="space-y-4">
                <li><Link to="/search" className="text-lg font-black uppercase tracking-tighter hover:text-electric-violet transition-colors italic">Discovery</Link></li>
                <li><Link to="/shop" className="text-lg font-black uppercase tracking-tighter hover:text-electric-violet transition-colors italic">The Shop</Link></li>
                <li><Link to="/supplies" className="text-lg font-black uppercase tracking-tighter hover:text-electric-violet transition-colors italic">Salon Supplies</Link></li>
                <li><Link to="/trend-report" className="text-lg font-black uppercase tracking-tighter hover:text-electric-violet transition-colors italic">Trend Brief</Link></li>
              </ul>
            </div>
            <div className="space-y-8">
              <h4 className="text-xs font-black uppercase tracking-widest text-white/40">Partner</h4>
              <ul className="space-y-4">
                <li><Link to="/seller/onboarding" className="text-lg font-black uppercase tracking-tighter hover:text-electric-violet transition-colors italic">Seller Access</Link></li>
                <li><Link to="/deliveries" className="text-lg font-black uppercase tracking-tighter hover:text-electric-violet transition-colors italic">Deliveries</Link></li>
                <li><Link to="/auth" className="text-lg font-black uppercase tracking-tighter hover:text-electric-violet transition-colors italic">Join Network</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-end pt-12 border-t border-white/10 gap-8">
          <div className="text-8xl md:text-[12vw] font-black leading-none tracking-tighter text-white/[0.03] select-none italic">
            BRAID BOSS
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-white/20 mb-2 italic">© 2026 BraidBoss Core</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-white/20 italic">The Ultimate Braiding Marketplace</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
