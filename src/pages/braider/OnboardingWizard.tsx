import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  Building2, 
  DollarSign, 
  ShieldCheck, 
  User,
  LayoutDashboard,
  PlayCircle,
  Plus,
  X
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { auth, db } from '../../firebase';
import { doc, setDoc, updateDoc, getDoc } from 'firebase/firestore';

const STEPS = [
  { id: 1, title: 'Profile Setup', icon: User, description: 'Upload your best work and tell your story.' },
  { id: 2, title: 'Services', icon: PlayCircle, description: 'Define your signature styles and pricing.' },
  { id: 3, title: 'Business Setup', icon: Building2, description: 'Get your EIN and link your bank account.' },
  { id: 4, title: 'Taxes 101', icon: ShieldCheck, description: 'Mandatory training for IRS compliance.' }
];

export default function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '',
    location: '',
    bio: '',
    gallery: [] as string[],
    baseRate: 170,
    ein: '',
    services: [
      { id: 's1', name: 'Knotless Braids (Medium)', price: 180, duration: 240, category: 'Knotless' }
    ]
  });
  const [newImageUrl, setNewImageUrl] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadExistingData = async () => {
      if (!auth.currentUser) return;
      const braiderDoc = await getDoc(doc(db, 'braiders', auth.currentUser.uid));
      if (braiderDoc.exists()) {
        const data = braiderDoc.data();
        setFormData(prev => ({
          ...prev,
          businessName: data.name || '',
          location: data.location || '',
          bio: data.bio || '',
        }));
      }
    };
    loadExistingData();
  }, []);

  const handleNext = async () => {
    if (!auth.currentUser) {
      toast.error("Please sign in to continue");
      return;
    }

    setIsSubmitting(true);
    try {
      const braiderRef = doc(db, 'braiders', auth.currentUser.uid);
      const userRef = doc(db, 'users', auth.currentUser.uid);

      if (currentStep === 1) {
        await setDoc(braiderRef, {
          uid: auth.currentUser.uid,
          name: formData.businessName,
          location: formData.location,
          bio: formData.bio,
          gallery: formData.gallery,
          rating: 5.0,
          reviewCount: 0,
          isElite: false,
          updatedAt: new Date().toISOString(),
        }, { merge: true });
        
        await updateDoc(userRef, {
          role: 'braider',
          onboardingStep: 2
        });
      }

      if (currentStep === 2) {
        await updateDoc(braiderRef, {
          services: formData.services,
          onboardingStep: 3
        });
      }

      if (currentStep === 3) {
        await updateDoc(braiderRef, {
          ein: formData.ein,
          onboardingStep: 4
        });
      }

      if (currentStep < STEPS.length) {
        setCurrentStep(currentStep + 1);
      } else {
        await updateDoc(braiderRef, {
          onboardingComplete: true
        });
        toast.success("Onboarding complete! You're ready to earn.");
        navigate('/calendar');
      }
    } catch (error) {
      console.error("Onboarding error:", error);
      toast.error("Failed to save progress");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Progress Bar */}
        <div className="flex justify-between items-center mb-16 relative">
          <div className="absolute top-1/2 left-0 w-full h-px bg-white/10 -z-10" />
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            
            return (
              <div key={step.id} className="flex flex-col items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-accent-purple text-white scale-110 shadow-[0_0_30px_rgba(168,85,247,0.4)]' : isCompleted ? 'bg-accent-green text-black' : 'bg-zinc-900 text-white/20 border border-white/5'}`}>
                  {isCompleted ? <CheckCircle2 size={20} /> : <Icon size={20} />}
                </div>
                <span className={`text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-white' : 'text-white/20'}`}>{step.title}</span>
              </div>
            );
          })}
        </div>

        {/* Step Content */}
        <div className="bg-white/5 border border-white/10 rounded-[40px] p-12 backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-purple/10 blur-[100px] -z-10" />
          
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="max-w-xl">
                <h2 className="text-4xl font-black uppercase tracking-tighter mb-4">{STEPS[currentStep - 1].title}</h2>
                <p className="text-white/60 text-lg">{STEPS[currentStep - 1].description}</p>
              </div>

              {currentStep === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Business Name</label>
                    <input 
                      type="text" 
                      className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent-purple outline-none" 
                      placeholder="e.g. Braid Queen Studio"
                      value={formData.businessName}
                      onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Location</label>
                    <input 
                      type="text" 
                      className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent-purple outline-none" 
                      placeholder="City, State"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Bio</label>
                    <textarea 
                      className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent-purple outline-none h-32 resize-none" 
                      placeholder="Tell your clients why you're the best..."
                      value={formData.bio}
                      onChange={(e) => setFormData({...formData, bio: e.target.value})}
                    />
                  </div>

                  <div className="md:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Portfolio Gallery</label>
                      <span className="text-[10px] font-bold text-white/20">{formData.gallery.length} Images</span>
                    </div>
                    
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        className="flex-1 bg-black border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent-purple outline-none" 
                        placeholder="Paste image URL here..."
                        value={newImageUrl}
                        onChange={(e) => setNewImageUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newImageUrl) {
                              setFormData({...formData, gallery: [...formData.gallery, newImageUrl]});
                              setNewImageUrl('');
                            }
                          }
                        }}
                      />
                      <button 
                        onClick={() => {
                          if (newImageUrl) {
                            setFormData({...formData, gallery: [...formData.gallery, newImageUrl]});
                            setNewImageUrl('');
                          }
                        }}
                        className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-accent-purple hover:text-white transition-all"
                      >
                        <Plus size={20} />
                      </button>
                    </div>

                    <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
                      {formData.gallery.map((url, i) => (
                        <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group">
                          <img src={url} className="w-full h-full object-cover" />
                          <button 
                            onClick={() => setFormData({...formData, gallery: formData.gallery.filter((_, idx) => idx !== i)})}
                            className="absolute inset-0 bg-red-500/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold">Your Service Menu</p>
                    <button 
                      onClick={() => setFormData({
                        ...formData, 
                        services: [...formData.services, { id: Math.random().toString(36).substr(2, 9), name: '', price: 0, duration: 60, category: 'Other' }]
                      })}
                      className="text-[10px] font-black uppercase tracking-widest text-accent-purple flex items-center gap-2 hover:text-white transition-colors"
                    >
                      <Plus size={14} /> Add Service
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    {formData.services.map((service, index) => (
                      <div key={service.id} className="p-6 bg-black/40 rounded-3xl border border-white/5 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Service Name</label>
                            <input 
                              type="text" 
                              className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-accent-purple outline-none" 
                              value={service.name}
                              onChange={(e) => {
                                const newServices = [...formData.services];
                                newServices[index].name = e.target.value;
                                setFormData({ ...formData, services: newServices });
                              }}
                              placeholder="e.g. Knotless Braids"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Price ($)</label>
                              <input 
                                type="number" 
                                className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-accent-purple outline-none" 
                                value={service.price}
                                onChange={(e) => {
                                  const newServices = [...formData.services];
                                  newServices[index].price = Number(e.target.value);
                                  setFormData({ ...formData, services: newServices });
                                }}
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Duration (Min)</label>
                              <input 
                                type="number" 
                                className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-accent-purple outline-none" 
                                value={service.duration}
                                onChange={(e) => {
                                  const newServices = [...formData.services];
                                  newServices[index].duration = Number(e.target.value);
                                  setFormData({ ...formData, services: newServices });
                                }}
                              />
                            </div>
                          </div>
                        </div>
                        {formData.services.length > 1 && (
                          <button 
                            onClick={() => setFormData({ ...formData, services: formData.services.filter((_, i) => i !== index) })}
                            className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400"
                          >
                            Remove Service
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6">
                  <div className="p-6 bg-accent-green/10 border border-accent-green/20 rounded-3xl flex items-center gap-6">
                    <div className="w-12 h-12 rounded-2xl bg-accent-green text-black flex items-center justify-center">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">IRS Compliance</p>
                      <p className="text-xs text-white/60">We'll help you get an EIN (Employer Identification Number) for free.</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40">SSN or EIN</label>
                    <input 
                      type="text" 
                      className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent-purple outline-none" 
                      placeholder="XX-XXXXXXX"
                      value={formData.ein}
                      onChange={(e) => setFormData({...formData, ein: e.target.value})}
                    />
                  </div>
                  <button 
                    onClick={async () => {
                      const res = await fetch('/api/stripe/connect', { method: 'POST' });
                      const data = await res.json();
                      if (data.url) window.open(data.url, '_blank');
                      toast.success("Stripe Connect initiated!");
                    }}
                    className="w-full py-4 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2"
                  >
                    <LayoutDashboard size={16} /> Link Bank Account via Stripe
                  </button>
                </div>
              )}

              {currentStep === 4 && (
                <div className="space-y-8">
                  <div className="aspect-video bg-black rounded-3xl border border-white/10 overflow-hidden relative group cursor-pointer">
                    <img src="https://picsum.photos/seed/tax101/1280/720" className="w-full h-full object-cover opacity-50" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <PlayCircle size={64} className="text-white mb-4 group-hover:scale-110 transition-transform" />
                      <p className="text-xl font-black uppercase tracking-tighter">Taxes 101 for Braiders</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-accent-green">Mandatory to unlock bookings</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5">
                      <CheckCircle2 size={16} className="text-accent-green" />
                      <p className="text-sm">How to track hair product deductions</p>
                    </div>
                    <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5">
                      <CheckCircle2 size={16} className="text-accent-green" />
                      <p className="text-sm">Quarterly tax deadlines (Apr, Jun, Sep, Jan)</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-between pt-12">
                <button 
                  onClick={() => currentStep > 1 && setCurrentStep(currentStep - 1)}
                  className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest ${currentStep === 1 ? 'opacity-0 pointer-events-none' : 'text-white/40 hover:text-white'}`}
                >
                  <ChevronLeft size={16} /> Back
                </button>
                <button 
                  onClick={handleNext}
                  disabled={isSubmitting}
                  className="px-12 py-5 bg-white text-black text-[10px] font-black uppercase tracking-widest hover:bg-accent-purple hover:text-white transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : (currentStep === STEPS.length ? 'Finish Setup' : 'Continue')} <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
