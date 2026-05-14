import React from 'react';
import { motion } from 'motion/react';
import { Search, Filter, MoreVertical, Phone, Mail, Calendar } from 'lucide-react';
import { cn } from '../lib/utils';

const PATIENTS = [
  { id: 'P-1001', name: 'John Doe', age: 45, gender: 'Male', phone: '+1 234 567 890', email: 'john.doe@example.com', lastVisit: '2026-03-25', status: 'Stable', isVip: true },
  { id: 'P-1002', name: 'Jane Smith', age: 32, gender: 'Female', phone: '+1 234 567 891', email: 'jane.smith@example.com', lastVisit: '2026-03-27', status: 'Critical', isVip: false },
  { id: 'P-1003', name: 'Robert Brown', age: 58, gender: 'Male', phone: '+1 234 567 892', email: 'robert.b@example.com', lastVisit: '2026-03-20', status: 'Recovering', isVip: true },
  { id: 'P-1004', name: 'Emily Davis', age: 24, gender: 'Female', phone: '+1 234 567 893', email: 'emily.d@example.com', lastVisit: '2026-03-28', status: 'Stable', isVip: false },
  { id: 'P-1005', name: 'Michael Wilson', age: 67, gender: 'Male', phone: '+1 234 567 894', email: 'michael.w@example.com', lastVisit: '2026-03-22', status: 'Stable', isVip: false },
  { id: 'P-1006', name: 'Sarah Miller', age: 41, gender: 'Female', phone: '+1 234 567 895', email: 'sarah.m@example.com', lastVisit: '2026-03-26', status: 'Recovering', isVip: true },
];

export default function Patients() {
  return (
    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-display font-bold text-[#155b7e] tracking-tight">Patient Management</h1>
          <p className="text-[10px] text-[#666666] font-bold uppercase tracking-[0.3em] mt-1">Manage and monitor elite patient records</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#155b7e]/40" />
            <input 
              type="text" 
              placeholder="Search patients..." 
              className="pl-12 pr-6 py-3 bg-white border border-[#155b7e]/10 rounded-2xl text-xs w-72 focus:ring-1 focus:ring-[#155b7e] transition-all outline-none text-[#0F172A] placeholder:text-[#155b7e]/30 font-medium shadow-sm"
            />
          </div>
          <button className="p-3 bg-white border border-[#155b7e]/10 rounded-2xl hover:bg-[#155b7e]/5 transition-all shadow-sm">
            <Filter className="w-5 h-5 text-[#155b7e]" />
          </button>
          <button className="bg-[#155b7e] text-white px-8 py-3 rounded-2xl text-[10px] font-bold hover:bg-[#12465f] transition-all shadow-2xl shadow-[#155b7e]/20 uppercase tracking-widest">
            Add Patient
          </button>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card overflow-hidden border border-[#155b7e]/10 bg-white/70 rounded-[2.5rem] shadow-sm glossy-glow"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/50 border-b border-[#155b7e]/5">
                <th className="px-8 py-5 text-[10px] font-bold text-[#155b7e]/40 uppercase tracking-[0.3em]">Patient</th>
                <th className="px-8 py-5 text-[10px] font-bold text-[#155b7e]/40 uppercase tracking-[0.3em]">Contact</th>
                <th className="px-8 py-5 text-[10px] font-bold text-[#155b7e]/40 uppercase tracking-[0.3em]">Gender/Age</th>
                <th className="px-8 py-5 text-[10px] font-bold text-[#155b7e]/40 uppercase tracking-[0.3em]">Last Visit</th>
                <th className="px-8 py-5 text-[10px] font-bold text-[#155b7e]/40 uppercase tracking-[0.3em]">Status</th>
                <th className="px-8 py-5 text-[10px] font-bold text-[#155b7e]/40 uppercase tracking-[0.3em]"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#155b7e]/5">
              {PATIENTS.map((patient, i) => (
                <motion.tr 
                  key={patient.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={cn(
                    "transition-all duration-300 group",
                    patient.isVip ? "bg-[#155b7e]/5 hover:bg-[#155b7e]/10" : "hover:bg-[#155b7e]/5"
                  )}
                >
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-5">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl border flex items-center justify-center font-display font-bold text-lg shadow-sm",
                        patient.isVip 
                          ? "bg-gradient-to-br from-[#155b7e]/15 to-[#155b7e]/5 border-[#155b7e]/20 text-[#155b7e]" 
                          : "bg-gradient-to-br from-[#155b7e]/15 to-[#155b7e]/5 border-[#155b7e]/10 text-[#155b7e]"
                      )}>
                        {patient.name.charAt(0)}
                      </div>
                      <div>
                        <p className={cn(
                          "text-sm font-bold transition-colors tracking-tight",
                          patient.isVip ? "text-[#155b7e] group-hover:text-[#12465f]" : "text-[#0F172A] group-hover:text-[#155b7e]"
                        )}>
                          {patient.name}
                          {patient.isVip && <span className="ml-2 px-2 py-0.5 bg-[#155b7e] text-white text-[8px] rounded-full uppercase tracking-tighter">VIP</span>}
                        </p>
                        <p className={cn(
                          "text-[10px] font-bold uppercase tracking-widest",
                          patient.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/30"
                        )}>{patient.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5 text-xs text-[#666666] font-medium">
                        <Phone className={cn("w-3.5 h-3.5", patient.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/40")} />
                        {patient.phone}
                      </div>
                      <div className="flex items-center gap-2.5 text-xs text-[#666666] font-medium">
                        <Mail className={cn("w-3.5 h-3.5", patient.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/40")} />
                        {patient.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "px-3 py-1 rounded-lg text-[9px] font-bold uppercase tracking-widest border shadow-sm",
                        patient.gender === 'Male' ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-rose-50 text-rose-600 border-rose-100"
                      )}>
                        {patient.gender}
                      </span>
                      <span className="text-sm font-bold text-[#0F172A]/40">{patient.age}y</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3 text-sm text-[#666666] font-medium">
                      <Calendar className={cn("w-4 h-4", patient.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/40")} />
                      {patient.lastVisit}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest border shadow-sm",
                      patient.status === 'Stable' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                      patient.status === 'Critical' ? "bg-rose-50 text-rose-600 border-rose-100" :
                      "bg-amber-50 text-amber-600 border-amber-100"
                    )}>
                      {patient.status}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button className={cn(
                      "p-2.5 rounded-xl transition-all",
                      patient.isVip 
                        ? "hover:bg-[#155b7e]/10 text-[#155b7e]/30 hover:text-[#155b7e]" 
                        : "hover:bg-[#155b7e]/10 text-[#155b7e]/30 hover:text-[#155b7e]"
                    )}>
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-6 bg-white/50 border-t border-[#155b7e]/5 flex items-center justify-between">
          <p className="text-[10px] font-bold text-[#155b7e]/30 uppercase tracking-[0.2em]">Showing 6 of 1,240 patients</p>
          <div className="flex gap-3">
            <button className="px-6 py-2.5 text-[10px] font-bold text-[#155b7e]/40 border border-[#155b7e]/10 rounded-xl hover:bg-[#155b7e]/5 transition-all uppercase tracking-widest">Previous</button>
            <button className="px-6 py-2.5 text-[10px] font-bold text-white bg-[#155b7e] rounded-xl hover:bg-[#12465f] transition-all shadow-xl shadow-[#155b7e]/20 uppercase tracking-widest">Next Page</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
