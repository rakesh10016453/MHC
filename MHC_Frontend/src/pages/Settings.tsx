import React from 'react';
import { motion } from 'motion/react';
import { User, Bell, Lock, Globe, Shield, CreditCard, HelpCircle, LogOut, ChevronRight, Settings as SettingsIcon } from 'lucide-react';
import { cn } from '../lib/utils';

const SETTING_GROUPS = [
  {
    title: 'Account Settings',
    items: [
      { icon: User, label: 'Profile Information', description: 'Update your personal details and photo', color: 'text-[#155b7e]', bg: 'bg-[#155b7e]/10' },
      { icon: Lock, label: 'Security & Password', description: 'Manage your password and 2FA settings', color: 'text-blue-400', bg: 'bg-blue-400/10' },
      { icon: Bell, label: 'Notifications', description: 'Configure how you receive alerts', color: 'text-amber-400', bg: 'bg-amber-400/10' },
    ]
  },
  {
    title: 'System Preferences',
    items: [
      { icon: Globe, label: 'Language & Region', description: 'Set your preferred language and timezone', color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
      { icon: Shield, label: 'Privacy Settings', description: 'Control your data visibility and sharing', color: 'text-rose-400', bg: 'bg-rose-500/10' },
      { icon: CreditCard, label: 'Billing & Subscription', description: 'Manage your plan and payment methods', color: 'text-blue-400', bg: 'bg-blue-400/10' },
    ]
  },
  {
    title: 'Support & About',
    items: [
      { icon: HelpCircle, label: 'Help Center', description: 'Get help and find answers to your questions', color: 'text-slate-400', bg: 'bg-white/5' },
      { icon: LogOut, label: 'Logout', description: 'Sign out of your account securely', color: 'text-rose-400', bg: 'bg-rose-500/10' },
    ]
  }
];

export default function Settings() {
  return (
    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
      <div className="mb-10">
        <h1 className="text-3xl font-display font-bold text-[#155b7e] tracking-tight">Settings</h1>
        <p className="text-[10px] text-[#666666] font-bold uppercase tracking-[0.3em] mt-1">Manage your elite account and application preferences</p>
      </div>

      <div className="max-w-4xl space-y-8">
        {SETTING_GROUPS.map((group, i) => (
          <motion.div 
            key={group.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <h2 className="text-[10px] font-bold text-[#155b7e]/40 uppercase tracking-[0.3em] mb-4 ml-4">{group.title}</h2>
            <div className="glass-card overflow-hidden border border-[#155b7e]/10 bg-white/70 rounded-[2.5rem] shadow-sm glossy-glow">
              <div className="divide-y divide-[#155b7e]/5">
                {group.items.map((item) => (
                  <button 
                    key={item.label}
                    className="w-full p-6 flex items-center justify-between hover:bg-[#155b7e]/5 transition-all group text-left"
                  >
                    <div className="flex items-center gap-5">
                      <div className={cn("p-3 rounded-2xl border border-[#155b7e]/10 transition-transform group-hover:scale-110 duration-300 shadow-sm", item.bg)}>
                        <item.icon className={cn("w-5 h-5", item.color)} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#0F172A] group-hover:text-[#155b7e] transition-colors tracking-tight">{item.label}</p>
                        <p className="text-[10px] text-[#666666] font-medium uppercase tracking-widest mt-0.5">{item.description}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#155b7e]/20 group-hover:text-[#155b7e] group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
