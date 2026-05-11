import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Play, 
  BookOpen, 
  Award, 
  DollarSign, 
  Plus, 
  CheckCircle2, 
  Lock,
  ChevronRight,
  Users,
  Star,
  Cpu
} from 'lucide-react';
import { auth, db } from '../../firebase';
import { collection, query, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { Tutorial } from '../../types';
import { toast } from 'sonner';
import AIChat from '../../components/AIChat';

const SAMPLE_TUTORIALS: Partial<Tutorial>[] = [
  {
    id: 't1',
    title: 'Taxes 101 for Braiders',
    description: 'Learn how to track deductions, file quarterly, and keep the IRS happy.',
    thumbnailUrl: 'https://picsum.photos/seed/tax/800/450',
    price: 0,
    category: 'tax',
    enrolledCount: 1240,
    createdAt: new Date().toISOString()
  },
  {
    id: 't2',
    title: 'Instagram Reels for Braiders',
    description: 'Master the art of filming your work to attract high-paying clients.',
    thumbnailUrl: 'https://picsum.photos/seed/marketing/800/450',
    price: 0,
    category: 'marketing',
    enrolledCount: 850,
    createdAt: new Date().toISOString()
  },
  {
    id: 't3',
    title: 'The Perfect Knotless Method',
    description: 'My signature technique for tension-free, long-lasting knotless braids.',
    thumbnailUrl: 'https://picsum.photos/seed/hair/800/450',
    price: 47,
    category: 'technique',
    enrolledCount: 320,
    createdAt: new Date().toISOString()
  }
];

export default function Academy() {
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAIChat, setShowAIChat] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "tutorials"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dbTutorials = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tutorial));
      // Merge with sample data for prototype
      setTutorials([...SAMPLE_TUTORIALS as Tutorial[], ...dbTutorials]);
    });

    return () => unsubscribe();
  }, []);

  const filteredTutorials = activeCategory === 'all' 
    ? tutorials 
    : tutorials.filter(t => t.category === activeCategory);

  return (
    <div className="min-h-screen pt-32 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-end gap-8 mb-16">
          <div className="max-w-2xl">
            <h1 className="text-6xl font-black uppercase tracking-tighter mb-4">
              Braider <span className="text-accent-purple">Academy</span>
            </h1>
            <p className="text-white/60 text-lg">
              Master your craft and your business. Learn from the best or share your knowledge and earn.
            </p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setShowUploadModal(true)}
              className="px-8 py-4 bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-accent-purple hover:text-white transition-all flex items-center gap-2"
            >
              <Plus size={16} /> Upload Class
            </button>
          </div>
        </header>

        {/* Stats / Progress */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-accent-purple/20 flex items-center justify-center text-accent-purple">
                <Award size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Your Rank</p>
                <p className="text-xl font-black">Rising Star</p>
              </div>
            </div>
            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
              <div className="bg-accent-purple h-full w-[65%]" />
            </div>
            <p className="text-[10px] text-white/40 mt-2">350 points to "Master Braider"</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-accent-green/20 flex items-center justify-center text-accent-green">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Completed</p>
                <p className="text-xl font-black">12 Tutorials</p>
              </div>
            </div>
          </div>

          <div 
            onClick={() => setShowAIChat(true)}
            className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl group cursor-pointer hover:border-accent-purple/50 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-accent-purple/20 flex items-center justify-center text-accent-purple animate-pulse">
                <Cpu size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white/40">AI Tax Bot</p>
                <p className="text-xl font-black">Ask Anything</p>
              </div>
            </div>
            <p className="text-[10px] text-white/40 mt-4 uppercase tracking-widest">Powered by Paperclip.ing</p>
          </div>
        </div>

        <AIChat 
          isOpen={showAIChat} 
          onClose={() => setShowAIChat(false)} 
          title="AI Business Assistant"
          systemInstruction="You are BraidBoss AI, a specialized business assistant for hair braiders. You help with taxes (Schedule C, deductions), marketing (Instagram Reels, SEO), client management, and braiding techniques. Keep answers concise, professional, and encouraging. Use emojis occasionally to stay friendly."
        />

        {/* Categories */}
        <div className="flex gap-4 mb-12 overflow-x-auto pb-4 no-scrollbar">
          {['all', 'tax', 'marketing', 'technique', 'business'].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeCategory === cat ? 'bg-white text-black' : 'bg-white/5 border border-white/10 hover:bg-white/10'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Tutorials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTutorials.map((tutorial, i) => (
            <motion.div
              key={tutorial.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group bg-white/5 border border-white/10 rounded-3xl overflow-hidden hover:border-accent-purple/50 transition-all"
            >
              <div className="relative aspect-video overflow-hidden">
                <img 
                  src={tutorial.thumbnailUrl} 
                  alt={tutorial.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                    {tutorial.price === 0 ? <Play className="text-white fill-white" /> : <Lock className="text-white" />}
                  </div>
                </div>
                {tutorial.price > 0 && (
                  <div className="absolute top-4 right-4 px-3 py-1 bg-accent-gold text-black text-[10px] font-black uppercase tracking-widest rounded-full">
                    ${tutorial.price}
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-accent-purple">{tutorial.category}</span>
                  <div className="flex items-center gap-1 text-[10px] text-white/40">
                    <Users size={10} /> {tutorial.enrolledCount}
                  </div>
                </div>
                <h3 className="text-xl font-black uppercase tracking-tighter mb-2 group-hover:text-accent-purple transition-colors">{tutorial.title}</h3>
                <p className="text-sm text-white/40 line-clamp-2 mb-6">{tutorial.description}</p>
                <button className="w-full py-4 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all">
                  {tutorial.price === 0 ? 'Start Learning' : 'Unlock Class'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowUploadModal(false)} />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-full max-w-2xl bg-zinc-900 border border-white/10 rounded-3xl p-8 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-3xl font-black uppercase tracking-tighter mb-8">Upload Your Class</h3>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Class Title</label>
                  <input type="text" className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-accent-purple outline-none" placeholder="e.g. Master Knotless" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Price ($)</label>
                  <input type="number" className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-accent-purple outline-none" placeholder="0 for free" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Category</label>
                <select className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-accent-purple outline-none appearance-none">
                  <option value="technique">Technique</option>
                  <option value="marketing">Marketing</option>
                  <option value="business">Business</option>
                  <option value="tax">Tax</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Description</label>
                <textarea className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-accent-purple outline-none h-32 resize-none" placeholder="What will they learn?" />
              </div>
              <div className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center hover:border-accent-purple transition-colors cursor-pointer">
                <p className="text-sm font-bold mb-1">Drop your video here</p>
                <p className="text-[10px] text-white/40 uppercase tracking-widest">MP4, MOV up to 500MB</p>
              </div>
              <button className="w-full py-5 bg-accent-purple text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white hover:text-black transition-all">
                Publish Class (BraidBoss takes 20%)
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
