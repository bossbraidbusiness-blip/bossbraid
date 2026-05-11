import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  MapPin, 
  Package, 
  ShieldCheck, 
  ArrowRight, 
  ArrowLeft, 
  Upload,
  Globe,
  Truck,
  CheckCircle2,
  Zap,
  Tag
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const STEPS = [
  { id: 'identity', title: 'Brand Identity', icon: <Building2 className="text-electric-violet" /> },
  { id: 'markets', title: 'Service Areas', icon: <MapPin className="text-gold-accent" /> },
  { id: 'catalog', title: 'Product Catalog', icon: <Package className="text-glow-lavender" /> },
  { id: 'fulfillment', title: 'Shipping & Delivery', icon: <Truck className="text-equity-orange" /> },
  { id: 'verification', title: 'Trust & Verification', icon: <ShieldCheck className="text-white" /> },
];

export default function SupplierOnboarding() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    businessName: '',
    sellerType: 'brand' as "brand" | "boutique" | "local_vendor" | "hair_supplier",
    website: '',
    bio: '',
    markets: [] as string[],
    categories: [] as string[],
    fulfillmentType: 'shipping',
    shopifySynced: false
  });

  const nextStep = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
  const prevStep = () => setStep(s => Math.max(s - 1, 0));

  const handleComplete = () => {
    // In a real app, update user role to 'supplier' and save profile
    navigate('/supplier/dashboard');
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-8 py-32 overflow-hidden">
      {/* Cinematic Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-electric-violet/5 blur-[120px] rounded-full animate-pulse" />
      </div>

      <div className="max-w-4xl w-full relative z-10">
        {/* Progress Bar */}
        <div className="flex gap-4 mb-20 px-4">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex-1 h-1 rounded-full bg-white/5 relative overflow-hidden">
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: i <= step ? "100%" : "0%" }}
                 className={`h-full ${i <= step ? 'bg-electric-violet shadow-[0_0_10px_rgba(124,92,255,0.6)]' : 'bg-transparent'}`}
               />
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="glass p-12 md:p-20 rounded-[64px] border border-white/10 backdrop-blur-3xl space-y-12"
          >
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-[24px] bg-white/[0.03] border border-white/5 flex items-center justify-center shadow-xl">
                {STEPS[step].icon}
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 italic">Step 0{step + 1} / {STEPS.length}</span>
                <h2 className="text-4xl md:text-5xl font-display font-medium tracking-tighter text-white uppercase italic">{STEPS[step].title}</h2>
              </div>
            </div>

            {/* Step Content */}
            {step === 0 && (
              <div className="space-y-10 animate-fade-in">
                <div className="space-y-6">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 block ml-6">Seller Category</label>
                  <div className="grid grid-cols-2 gap-4">
                     {[
                       { id: 'boutique', name: 'Fashion Boutique' },
                       { id: 'brand', name: 'Beauty Brand' },
                       { id: 'hair_supplier', name: 'Hair Supplier' },
                       { id: 'local_vendor', name: 'Local Artisan' }
                     ].map(type => (
                       <button
                         key={type.id}
                         onClick={() => setFormData({...formData, sellerType: type.id as any})}
                         className={`p-6 rounded-[32px] border text-[9px] font-black uppercase tracking-[0.2em] italic transition-all ${formData.sellerType === type.id ? 'bg-white text-black' : 'bg-white/5 border-white/5 text-white/40 hover:border-white/20'}`}
                       >
                         {type.name}
                       </button>
                     ))}
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 block ml-6">Legal Business Name</label>
                  <input 
                    type="text" 
                    placeholder="Enter name..." 
                    value={formData.businessName}
                    onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-[32px] py-6 px-10 text-xl focus:outline-none focus:border-equity-orange transition-all italic font-light"
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 block ml-6">Digital Presence</label>
                  <div className="relative">
                    <Globe className="absolute left-10 top-1/2 -translate-y-1/2 text-white/20" size={20} />
                    <input 
                      type="text" 
                      placeholder="https://yourstore.com" 
                      value={formData.website}
                      onChange={(e) => setFormData({...formData, website: e.target.value})}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-[32px] py-6 pl-20 pr-10 text-xl focus:outline-none focus:border-equity-orange transition-all italic font-light"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-10 animate-fade-in">
                <p className="text-xl text-white/50 font-light italic leading-relaxed max-w-xl">
                  Define the regions where your supply chain is optimized for rapid fulfillment.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {['New York', 'Atlanta', 'Chicago', 'Houston', 'Miami', 'Las Vegas'].map(market => (
                    <button
                      key={market}
                      onClick={() => {
                        const next = formData.markets.includes(market) 
                          ? formData.markets.filter(m => m !== market)
                          : [...formData.markets, market];
                        setFormData({...formData, markets: next});
                      }}
                      className={`p-6 rounded-[32px] border transition-all text-xs font-black uppercase tracking-[0.2em] italic ${formData.markets.includes(market) ? 'bg-electric-violet border-electric-violet text-white shadow-lg' : 'bg-white/5 border-white/5 text-white/40 hover:border-white/20'}`}
                    >
                      {market}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-10 animate-fade-in">
                <button 
                  onClick={() => setFormData({...formData, shopifySynced: true})}
                  className={`w-full p-12 rounded-[48px] border-2 border-dashed flex flex-col items-center justify-center text-center gap-6 group transition-all cursor-pointer ${formData.shopifySynced ? 'border-emerald-500 bg-emerald-500/5' : 'border-white/10 bg-white/5 hover:border-equity-orange/40'}`}
                >
                   <div className={`w-20 h-20 rounded-[24px] flex items-center justify-center transition-transform group-hover:scale-110 ${formData.shopifySynced ? 'bg-emerald-500 text-white' : 'bg-white/5 text-white/40'}`}>
                      <Zap className={formData.shopifySynced ? 'animate-pulse' : ''} />
                   </div>
                   <div className="space-y-3">
                     <h3 className="text-3xl font-display font-medium text-white italic uppercase tracking-tighter">
                       {formData.shopifySynced ? "SHOPIFY SYNCED" : "INSTANT SHOPIFY SYNC"}
                     </h3>
                     <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30">Connect existing store or upload SKUs manually</p>
                   </div>
                </button>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   {['Braiding Hair', 'Streetwear', 'Accessories', 'Beauty'].map(cat => (
                      <div key={cat} className="flex items-center gap-3 p-4 rounded-[24px] bg-white/[0.03] border border-white/5">
                         <div className="w-3 h-3 rounded-full border border-white/20" />
                         <span className="text-[8px] font-black uppercase tracking-[0.1em] text-white/40 italic">{cat}</span>
                      </div>
                   ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8 animate-fade-in">
                <div className="grid grid-cols-1 gap-6">
                   {[
                     { id: 'shipping', title: 'Global Logistics', desc: 'Secure fulfillment via major carriers to any node.', icon: <ArrowRight className="text-electric-violet" /> },
                     { id: 'pickup', title: 'Local Micro-Fulfillment', desc: 'Allow professionals to collect within 1 hour.', icon: <Zap className="text-gold-accent" /> },
                   ].map(option => (
                     <button
                       key={option.id}
                       onClick={() => setFormData({...formData, fulfillmentType: option.id})}
                       className={`flex items-center gap-8 p-10 rounded-[48px] border transition-all text-left group ${formData.fulfillmentType === option.id ? 'bg-white/5 border-electric-violet' : 'bg-transparent border-white/10 hover:bg-white/5'}`}
                     >
                       <div className={`p-4 rounded-2xl bg-white/[0.03] ${formData.fulfillmentType === option.id ? 'text-electric-violet shadow-glow' : 'text-white/20'}`}>
                          {option.id === 'shipping' ? <Truck /> : <Zap />}
                       </div>
                       <div className="flex-1">
                          <h4 className="text-xl font-display font-bold uppercase italic tracking-tight text-white">{option.title}</h4>
                          <p className="text-sm text-white/40 font-light italic">{option.desc}</p>
                       </div>
                       <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all ${formData.fulfillmentType === option.id ? 'bg-electric-violet border-electric-violet text-white' : 'border-white/20 text-transparent'}`}>
                          <CheckCircle2 size={16} />
                       </div>
                     </button>
                   ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-12 animate-fade-in text-center flex flex-col items-center">
                <div className="w-32 h-32 rounded-full bg-green-400/20 flex items-center justify-center shadow-[0_0_40px_rgba(74,222,128,0.2)]">
                   <ShieldCheck size={64} className="text-green-400" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-4xl font-display font-medium text-white italic uppercase tracking-tighter">Ready for Review</h3>
                  <p className="text-xl text-white/50 font-light italic leading-relaxed max-w-xl mx-auto">
                    By submitting, you agree to Braid Boss's quality standards for marketplace supplies. Your brand will be reviewed for ecosystem fit within 48 hours.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-gold-accent bg-gold-accent/10 px-8 py-3 rounded-full border border-gold-accent/20">
                   <Tag size={16} />
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] italic">Launch Bonus: 0% Marketplace Fees for 90 Days</span>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-12 border-t border-white/5">
              <button 
                onClick={prevStep}
                disabled={step === 0}
                className={`flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] transition-all italic ${step === 0 ? 'opacity-0 pointer-events-none' : 'text-white/40 hover:text-white'}`}
              >
                <ArrowLeft size={16} />
                Regress Node
              </button>
              
              {step === STEPS.length - 1 ? (
                <button 
                  onClick={handleComplete}
                  className="px-16 py-8 bg-white text-black rounded-full font-black uppercase tracking-[0.3em] text-[10px] hover:bg-equity-orange hover:text-white transition-all duration-700 shadow-2xl shadow-black italic"
                >
                  Finalize Infrastructure
                </button>
              ) : (
                <button 
                  onClick={nextStep}
                  className="px-16 py-8 bg-white text-black rounded-full font-black uppercase tracking-[0.3em] text-[10px] hover:bg-equity-orange hover:text-white transition-all duration-700 shadow-2xl shadow-black italic flex items-center gap-4 group"
                >
                  Next Step <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Footer Info */}
        <div className="mt-12 text-center">
           <p className="text-[9px] font-black uppercase tracking-[0.4em] text-white/20 italic">Braid Boss Global Commerce OS v3.0 // Unified Marketplace Core</p>
        </div>
      </div>
    </div>
  );
}
