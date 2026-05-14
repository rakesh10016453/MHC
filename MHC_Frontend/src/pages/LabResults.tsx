import React from 'react';
import { motion } from 'motion/react';
import { FlaskConical, CheckCircle2, Clock, Download, Share2, MoreVertical } from 'lucide-react';
import { cn } from '../lib/utils';

const LAB_RESULTS = [
  { id: 'L-5001', testName: 'Complete Blood Picture (CBP)', patientName: 'John Doe', date: '2026-03-28', status: 'Completed', result: 'Normal', color: 'text-emerald-600', bg: 'bg-emerald-50', isVip: true },
  { id: 'L-5002', testName: 'Liver Function Test (LFT)', patientName: 'Jane Smith', date: '2026-03-28', status: 'Pending', result: '--', color: 'text-amber-600', bg: 'bg-amber-50', isVip: false },
  { id: 'L-5003', testName: 'Renal Function Test (RFT)', patientName: 'Robert Brown', date: '2026-03-27', status: 'Completed', result: 'Abnormal', color: 'text-rose-600', bg: 'bg-rose-50', isVip: true },
  { id: 'L-5004', testName: 'HBsAg (CLIA)', patientName: 'Emily Davis', date: '2026-03-27', status: 'Completed', result: 'Normal', color: 'text-emerald-600', bg: 'bg-emerald-50', isVip: false },
  { id: 'L-5005', testName: 'Lipid Profile', patientName: 'Michael Wilson', date: '2026-03-26', status: 'Processing', result: '--', color: 'text-blue-600', bg: 'bg-blue-50', isVip: false },
  { id: 'L-5006', testName: 'Thyroid Profile (T3, T4, TSH)', patientName: 'Sarah Miller', date: '2026-03-26', status: 'Completed', result: 'Normal', color: 'text-emerald-600', bg: 'bg-emerald-50', isVip: true },
];

export default function LabResults() {
  return (
    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-display font-bold text-[#155b7e] tracking-tight">Lab Results</h1>
          <p className="text-[10px] text-[#666666] font-bold uppercase tracking-[0.3em] mt-1">Monitor and review elite laboratory test results</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2.5 bg-white border border-[#155b7e]/10 px-6 py-3 rounded-2xl text-[10px] font-bold text-[#155b7e] hover:bg-[#155b7e]/5 transition-all shadow-sm uppercase tracking-widest">
            <Download className="w-4 h-4" />
            Export All
          </button>
          <button className="bg-[#155b7e] text-white px-8 py-3 rounded-2xl text-[10px] font-bold hover:bg-[#12465f] transition-all shadow-2xl shadow-[#155b7e]/20 uppercase tracking-widest">
            New Test Order
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {LAB_RESULTS.map((result, i) => (
          <motion.div 
            key={result.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              "glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 group transition-all border bg-white/70 rounded-[2rem] shadow-sm glossy-glow",
              result.isVip 
                ? "border-[#155b7e]/20 hover:border-[#155b7e]/40 bg-[#155b7e]/5" 
                : "border-[#155b7e]/10 hover:border-[#155b7e]/30"
            )}
          >
            <div className="flex items-center gap-5">
              <div className={cn(
                "w-14 h-14 rounded-2xl border flex items-center justify-center shadow-sm", 
                result.bg,
                result.isVip ? "border-[#155b7e]/20" : "border-[#155b7e]/10"
              )}>
                <FlaskConical className={cn("w-6 h-6", result.color)} />
              </div>
              <div>
                <h3 className={cn(
                  "text-base font-bold mb-1 transition-colors tracking-tight",
                  result.isVip ? "text-[#155b7e] group-hover:text-[#12465f]" : "text-[#0F172A] group-hover:text-[#155b7e]"
                )}>{result.testName}</h3>
                <div className="flex items-center gap-4">
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-[0.2em]",
                    result.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/30"
                  )}>{result.id}</span>
                  <span className="text-[10px] font-bold text-[#666666] uppercase tracking-[0.2em]">Patient: <span className={cn(
                    "font-bold",
                    result.isVip ? "text-[#155b7e]" : "text-[#0F172A]"
                  )}>{result.patientName}</span></span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-8">
              <div className="text-center md:text-left">
                <p className={cn(
                  "text-[9px] font-bold uppercase tracking-[0.2em] mb-1.5",
                  result.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/30"
                )}>Date</p>
                <p className="text-xs font-bold text-[#0F172A]/70">{result.date}</p>
              </div>

              <div className="text-center md:text-left">
                <p className={cn(
                  "text-[9px] font-bold uppercase tracking-[0.2em] mb-1.5",
                  result.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/30"
                )}>Status</p>
                <div className="flex items-center gap-2">
                  {result.status === 'Completed' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Clock className={cn("w-3.5 h-3.5", result.status === 'Pending' ? "text-amber-600" : "text-blue-600")} />
                  )}
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-widest",
                    result.status === 'Completed' ? "text-emerald-600" :
                    result.status === 'Pending' ? "text-amber-600" :
                    "text-blue-600"
                  )}>
                    {result.status}
                  </span>
                </div>
              </div>

              <div className="text-center md:text-left">
                <p className={cn(
                  "text-[9px] font-bold uppercase tracking-[0.2em] mb-1.5",
                  result.isVip ? "text-[#155b7e]/40" : "text-[#155b7e]/30"
                )}>Result</p>
                <span className={cn(
                  "px-4 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-widest border shadow-sm",
                  result.result === 'Normal' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                  result.result === 'Abnormal' ? "bg-rose-50 text-rose-600 border-rose-100" :
                  "bg-blue-50 text-[#666666] border-[#155b7e]/10"
                )}>
                  {result.result}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className={cn(
                "p-2.5 rounded-xl transition-all",
                result.isVip 
                  ? "hover:bg-[#155b7e]/10 text-[#155b7e]/30 hover:text-[#155b7e]" 
                  : "hover:bg-[#155b7e]/10 text-[#155b7e]/30 hover:text-[#155b7e]"
              )}>
                <Download className="w-5 h-5" />
              </button>
              <button className={cn(
                "p-2.5 rounded-xl transition-all",
                result.isVip 
                  ? "hover:bg-[#155b7e]/10 text-[#155b7e]/30 hover:text-[#155b7e]" 
                  : "hover:bg-[#155b7e]/10 text-[#155b7e]/30 hover:text-[#155b7e]"
              )}>
                <Share2 className="w-5 h-5" />
              </button>
              <button className={cn(
                "p-2.5 rounded-xl transition-all",
                result.isVip 
                  ? "hover:bg-[#155b7e]/10 text-[#155b7e]/30 hover:text-[#155b7e]" 
                  : "hover:bg-[#155b7e]/10 text-[#155b7e]/30 hover:text-[#0F172A]"
              )}>
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
