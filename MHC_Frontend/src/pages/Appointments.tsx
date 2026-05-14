import React from 'react';
import { motion } from 'motion/react';
import { Calendar, Clock, User, MoreVertical, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { cn } from '../lib/utils';

const APPOINTMENTS = [
  { id: 'A-2001', patientName: 'John Doe', doctorName: 'Dr. Sarah Wilson', time: '09:00 AM', date: '2026-03-28', type: 'Checkup', status: 'Confirmed', isVip: true },
  { id: 'A-2002', patientName: 'Jane Smith', doctorName: 'Dr. Michael Chen', time: '10:30 AM', date: '2026-03-28', type: 'Consultation', status: 'Pending', isVip: false },
  { id: 'A-2003', patientName: 'Robert Brown', doctorName: 'Dr. Emily Davis', time: '11:45 AM', date: '2026-03-28', type: 'Follow-up', status: 'Confirmed', isVip: true },
  { id: 'A-2004', patientName: 'Emily Davis', doctorName: 'Dr. Sarah Wilson', time: '02:00 PM', date: '2026-03-28', type: 'Checkup', status: 'Confirmed', isVip: false },
  { id: 'A-2005', patientName: 'Michael Wilson', doctorName: 'Dr. Michael Chen', time: '03:30 PM', date: '2026-03-28', type: 'Consultation', status: 'Cancelled', isVip: false },
  { id: 'A-2006', patientName: 'Sarah Miller', doctorName: 'Dr. Emily Davis', time: '04:45 PM', date: '2026-03-28', type: 'Follow-up', status: 'Confirmed', isVip: true },
];

export default function Appointments() {
  return (
    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-display font-bold text-[#155b7e] tracking-tight">Appointments</h1>
          <p className="text-[10px] text-[#666666] font-bold uppercase tracking-[0.3em] mt-1">Manage and schedule elite patient appointments</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2.5 bg-white border border-[#155b7e]/10 px-6 py-3 rounded-2xl text-[10px] font-bold text-[#155b7e] hover:bg-[#155b7e]/5 transition-all shadow-sm uppercase tracking-widest">
            <Calendar className="w-4 h-4 text-[#155b7e]/60" />
            Calendar View
          </button>
          <button className="bg-[#155b7e] text-white px-8 py-3 rounded-2xl text-[10px] font-bold hover:bg-[#12465f] transition-all shadow-2xl shadow-[#155b7e]/20 uppercase tracking-widest">
            Schedule Appointment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* Left: Calendar Sidebar */}
        <div className="xl:col-span-1 space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6 border border-[#155b7e]/10 bg-white/70 rounded-[2rem] shadow-sm glossy-glow"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-sm font-display font-bold text-[#155b7e] tracking-tight">March 2026</h2>
              <div className="flex gap-2">
                <button className="p-1.5 hover:bg-[#155b7e]/5 rounded-lg transition-all text-[#155b7e]/40 hover:text-[#155b7e]"><ChevronLeft className="w-4 h-4" /></button>
                <button className="p-1.5 hover:bg-[#155b7e]/5 rounded-lg transition-all text-[#155b7e]/40 hover:text-[#155b7e]"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center mb-4">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                <span key={`${day}-${i}`} className="text-[9px] font-bold text-[#155b7e]/30 uppercase tracking-[0.2em]">{day}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2 text-center">
              {Array.from({ length: 31 }).map((_, i) => (
                <button 
                  key={i} 
                  className={cn(
                    "aspect-square flex items-center justify-center text-xs font-bold rounded-xl transition-all",
                    i + 1 === 28 ? "bg-[#155b7e] text-white shadow-xl shadow-[#155b7e]/20 scale-110" : "text-[#0F172A]/60 hover:bg-[#155b7e]/5 hover:text-[#155b7e]"
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6 border border-[#155b7e]/10 bg-white/70 rounded-[2rem] shadow-sm glossy-glow"
          >
            <h2 className="text-sm font-display font-bold text-[#155b7e] mb-6 tracking-tight">Upcoming Events</h2>
            <div className="space-y-5">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-blue-50/50 border border-blue-100/50 group hover:bg-blue-50 transition-all">
                <div className="w-2 h-2 rounded-full bg-[#155b7e] mt-1.5 shadow-sm" />
                <div>
                  <p className="text-[10px] font-bold text-[#155b7e] uppercase tracking-[0.15em] mb-1">Medical Conference</p>
                  <p className="text-[10px] text-[#666666] font-bold uppercase tracking-widest">Tomorrow, 10:00 AM</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100/50 group hover:bg-indigo-50 transition-all">
                <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shadow-sm" />
                <div>
                  <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-[0.15em] mb-1">Team Meeting</p>
                  <p className="text-[10px] text-[#666666] font-bold uppercase tracking-widest">Monday, 02:00 PM</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right: Appointment List */}
        <div className="xl:col-span-3 space-y-4">
          {APPOINTMENTS.map((appointment, i) => (
            <motion.div 
              key={appointment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                "glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 group transition-all border bg-white/70 rounded-[2rem] shadow-sm glossy-glow",
                appointment.isVip 
                  ? "border-[#155b7e]/20 hover:border-[#155b7e]/40 bg-[#155b7e]/5" 
                  : "border-[#155b7e]/10 hover:border-[#155b7e]/30"
              )}
            >
              <div className="flex items-center gap-5">
                <div className={cn(
                  "w-14 h-14 rounded-2xl border flex items-center justify-center font-display font-bold text-xl shadow-sm",
                  appointment.isVip 
                    ? "bg-gradient-to-br from-[#155b7e]/15 to-[#155b7e]/5 border-[#155b7e]/20 text-[#155b7e]" 
                    : "bg-gradient-to-br from-[#155b7e]/15 to-[#155b7e]/5 border-[#155b7e]/10 text-[#155b7e]"
                )}>
                  {appointment.patientName.charAt(0)}
                </div>
                <div>
                  <h3 className={cn(
                    "text-base font-bold mb-1 transition-colors tracking-tight",
                    appointment.isVip ? "text-[#155b7e] group-hover:text-[#12465f]" : "text-[#0F172A] group-hover:text-[#155b7e]"
                  )}>
                    {appointment.patientName}
                    {appointment.isVip && <span className="ml-2 px-2 py-0.5 bg-[#155b7e] text-white text-[8px] rounded-full uppercase tracking-tighter">VIP</span>}
                  </h3>
                  <div className="flex items-center gap-4">
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-[0.2em]",
                      appointment.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/30"
                    )}>{appointment.id}</span>
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-[0.2em] px-2 py-0.5 rounded-lg border",
                      appointment.isVip ? "text-[#155b7e]/60 bg-[#155b7e]/5 border-[#155b7e]/10" : "text-[#666666] bg-blue-50 border-[#155b7e]/5"
                    )}>{appointment.type}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-8">
                <div className="text-center md:text-left">
                  <p className={cn(
                    "text-[9px] font-bold uppercase tracking-[0.2em] mb-1.5",
                    appointment.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/30"
                  )}>Time</p>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]/70">
                    <Clock className={cn("w-3.5 h-3.5", appointment.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/40")} />
                    {appointment.time}
                  </div>
                </div>

                <div className="text-center md:text-left">
                  <p className={cn(
                    "text-[9px] font-bold uppercase tracking-[0.2em] mb-1.5",
                    appointment.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/30"
                  )}>Doctor</p>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]/70">
                    <User className={cn("w-3.5 h-3.5", appointment.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/40")} />
                    {appointment.doctorName}
                  </div>
                </div>

                <div className="text-center md:text-left">
                  <p className={cn(
                    "text-[9px] font-bold uppercase tracking-[0.2em] mb-1.5",
                    appointment.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/30"
                  )}>Status</p>
                  <span className={cn(
                    "px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest border shadow-sm",
                    appointment.status === 'Confirmed' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                    appointment.status === 'Pending' ? "bg-amber-50 text-amber-600 border-amber-100" :
                    "bg-rose-50 text-rose-600 border-rose-100"
                  )}>
                    {appointment.status}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button className={cn(
                  "px-6 py-2.5 text-[10px] font-bold rounded-xl transition-all uppercase tracking-widest border",
                  appointment.isVip 
                    ? "text-[#155b7e] hover:bg-[#155b7e]/10 border-[#155b7e]/10" 
                    : "text-[#155b7e] hover:bg-[#155b7e]/10 border-[#155b7e]/10"
                )}>Reschedule</button>
                <button className={cn(
                  "p-2.5 rounded-xl transition-all",
                  appointment.isVip 
                    ? "hover:bg-[#155b7e]/10 text-[#155b7e]/30 hover:text-[#155b7e]" 
                    : "hover:bg-[#155b7e]/10 text-[#155b7e]/30 hover:text-[#155b7e]"
                )}>
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))}
          <button className="w-full py-6 border-2 border-dashed border-[#155b7e]/10 rounded-[2rem] text-[10px] font-bold text-[#155b7e]/40 hover:border-[#155b7e]/30 hover:text-[#155b7e] hover:bg-[#155b7e]/5 transition-all flex items-center justify-center gap-3 uppercase tracking-[0.2em]">
            <Plus className="w-5 h-5" />
            Add New Appointment Slot
          </button>
        </div>
      </div>
    </div>
  );
}
