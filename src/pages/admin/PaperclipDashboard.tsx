import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Cpu, 
  Activity, 
  DollarSign, 
  Target, 
  Zap, 
  Shield, 
  MessageSquare, 
  TrendingUp,
  RefreshCw,
  ChevronRight
} from 'lucide-react';
import { PaperclipAgent, PaperclipHeartbeat } from '../../types';

const MOCK_AGENTS: PaperclipAgent[] = [
  {
    id: 'agent-1',
    name: 'Claude CEO',
    role: 'CEO',
    status: 'active',
    budget: 100,
    spent: 42.50,
    lastHeartbeat: new Date().toISOString(),
    goals: ['$1M ARR', '10% Churn Reduction'],
    tasksCompleted: 1240
  },
  {
    id: 'agent-2',
    name: 'Support Bot',
    role: 'Support',
    status: 'active',
    budget: 50,
    spent: 12.20,
    lastHeartbeat: new Date().toISOString(),
    goals: ['< 5min Response Time', '95% CSAT'],
    tasksCompleted: 8500
  },
  {
    id: 'agent-3',
    name: 'Marketing Maven',
    role: 'Marketing',
    status: 'active',
    budget: 50,
    spent: 25.00,
    lastHeartbeat: new Date().toISOString(),
    goals: ['100 New Braiders/mo', 'Viral Reel Generation'],
    tasksCompleted: 450
  },
  {
    id: 'agent-4',
    name: 'Payouts Bot',
    role: 'Payouts',
    status: 'idle',
    budget: 40,
    spent: 5.00,
    lastHeartbeat: new Date().toISOString(),
    goals: ['0% Payment Errors', 'Weekly Auto-Transfers'],
    tasksCompleted: 120
  }
];

const MOCK_HEARTBEATS: PaperclipHeartbeat[] = [
  { timestamp: new Date().toISOString(), agentId: 'agent-1', action: 'Strategic Review', result: 'Adjusted marketing budget for Q2' },
  { timestamp: new Date().toISOString(), agentId: 'agent-2', action: 'Ticket Resolved', result: 'Helped Braider #42 with tax export' },
  { timestamp: new Date().toISOString(), agentId: 'agent-3', action: 'Content Posted', result: 'New Reel "Knotless Secrets" live on IG' },
  { timestamp: new Date().toISOString(), agentId: 'agent-4', action: 'Payout Processed', result: 'Transferred $12,400 to 45 braiders' }
];

const AGENT_ACTIONS = [
  { agentId: 'agent-1', action: 'Market Analysis', result: 'Identified high demand in Brooklyn area' },
  { agentId: 'agent-2', action: 'Support Query', result: 'Answered question about Stripe Connect' },
  { agentId: 'agent-3', action: 'Ad Campaign', result: 'Launched "BraidBoss Spring" Facebook ads' },
  { agentId: 'agent-4', action: 'Fraud Check', result: 'Verified 12 new braider profiles' },
  { agentId: 'agent-2', action: 'Onboarding', result: 'Sent welcome pack to Braider #89' },
  { agentId: 'agent-3', action: 'SEO Update', result: 'Optimized search rankings for "Braids near me"' },
];

export default function PaperclipDashboard() {
  const [agents] = useState<PaperclipAgent[]>(MOCK_AGENTS);
  const [heartbeats, setHeartbeats] = useState<PaperclipHeartbeat[]>(MOCK_HEARTBEATS);

  useEffect(() => {
    const interval = setInterval(() => {
      const randomAction = AGENT_ACTIONS[Math.floor(Math.random() * AGENT_ACTIONS.length)];
      const newHb: PaperclipHeartbeat = {
        timestamp: new Date().toISOString(),
        agentId: randomAction.agentId,
        action: randomAction.action,
        result: randomAction.result
      };
      setHeartbeats(prev => [newHb, ...prev.slice(0, 19)]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen pt-32 pb-20 px-6 bg-black">
      <div className="max-w-7xl mx-auto">
        <header className="mb-16 flex flex-col md:flex-row justify-between items-end gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="px-3 py-1 rounded-full bg-accent-purple/20 border border-accent-purple/30 text-accent-purple text-[10px] font-black uppercase tracking-widest">
                Paperclip.ing Orchestration
              </div>
              <div className="flex items-center gap-2 text-accent-green text-[10px] font-black uppercase tracking-widest">
                <Activity size={12} className="animate-pulse" /> System Live
              </div>
            </div>
            <h1 className="text-6xl font-black uppercase tracking-tighter mb-4">
              Zero-Human <span className="text-accent-purple">Ops</span>
            </h1>
            <p className="text-white/40 text-lg max-w-2xl">
              BraidBoss is running on auto-pilot. AI agents are managing growth, support, and payouts.
            </p>
          </div>
          <div className="flex gap-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 backdrop-blur-xl">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Total Agent Budget</p>
              <p className="text-2xl font-black">$240.00<span className="text-xs text-white/20 font-normal">/mo</span></p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 backdrop-blur-xl">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Total Spent (MTD)</p>
              <p className="text-2xl font-black text-accent-green">$84.70</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Agent Org Chart */}
          <div className="lg:col-span-2 space-y-8">
            <h3 className="text-xs font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Cpu size={14} /> Active Agent Fleet
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {agents.map((agent) => (
                <motion.div 
                  key={agent.id}
                  whileHover={{ y: -5 }}
                  className="bg-white/5 border border-white/10 rounded-[32px] p-8 backdrop-blur-xl relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-accent-purple/5 blur-[60px] -z-10 group-hover:bg-accent-purple/10 transition-colors" />
                  
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${agent.status === 'active' ? 'bg-accent-green/20 text-accent-green' : 'bg-white/10 text-white/40'}`}>
                        <Zap size={24} />
                      </div>
                      <div>
                        <h4 className="text-xl font-black uppercase tracking-tighter">{agent.name}</h4>
                        <p className="text-[10px] font-black uppercase tracking-widest text-white/40">{agent.role}</p>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${agent.status === 'active' ? 'bg-accent-green/20 text-accent-green' : 'bg-white/10 text-white/40'}`}>
                      {agent.status}
                    </div>
                  </div>

                  <div className="space-y-4 mb-8">
                    {agent.goals.map((goal, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-white/60">
                        <Target size={12} className="text-accent-purple" /> {goal}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/10">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Tasks Done</p>
                      <p className="text-lg font-black">{agent.tasksCompleted.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Budget Used</p>
                      <p className="text-lg font-black">${agent.spent.toFixed(2)}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Live Heartbeats */}
          <div className="space-y-8">
            <h3 className="text-xs font-black uppercase tracking-widest text-white/40 flex items-center gap-2">
              <Activity size={14} /> Live Heartbeats
            </h3>
            <div className="bg-white/5 border border-white/10 rounded-[32px] p-8 backdrop-blur-xl h-[600px] overflow-y-auto no-scrollbar">
              <div className="space-y-8">
                {heartbeats.map((hb, i) => (
                  <div key={i} className="relative pl-8 border-l border-white/10 pb-8 last:pb-0">
                    <div className="absolute top-0 left-[-5px] w-2.5 h-2.5 rounded-full bg-accent-purple shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-white/20 mb-2">
                      {new Date(hb.timestamp).toLocaleTimeString()}
                    </p>
                    <h5 className="text-sm font-black uppercase tracking-tighter mb-1">
                      {agents.find(a => a.id === hb.agentId)?.name}: {hb.action}
                    </h5>
                    <p className="text-xs text-white/40 italic">"{hb.result}"</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-accent-purple/10 border border-accent-purple/20 rounded-3xl p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-xl bg-accent-purple text-white flex items-center justify-center">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Efficiency Score</p>
                  <p className="text-xl font-black">98.4%</p>
                </div>
              </div>
              <p className="text-[10px] text-white/40 leading-relaxed uppercase tracking-widest">
                Agents are performing 4.2x faster than human equivalents at 1/20th the cost.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
