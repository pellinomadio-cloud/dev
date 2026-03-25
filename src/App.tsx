import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, 
  ArrowDown, 
  ArrowUp, 
  Share2, 
  Download, 
  ChevronDown, 
  ChevronUp,
  CreditCard,
  Banknote,
  CheckCircle2
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility for merging tailwind classes
 */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type TransactionType = 'CREDIT' | 'DEBIT';

interface ReceiptData {
  amount: string;
  date: string;
  time: string;
  source: string;
  institution: string;
  reference: string;
  type: TransactionType;
}

export default function App() {
  const getOrdinalSuffix = (day: number) => {
    if (day > 3 && day < 21) return 'th';
    switch (day % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  };

  const getCurrentDateTime = () => {
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    const dayName = days[now.getDay()];
    const monthName = months[now.getMonth()];
    const day = now.getDate();
    const year = now.getFullYear();
    
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'AM' : 'PM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;

    return {
      date: `${dayName}, ${monthName} ${day}${getOrdinalSuffix(day)}, ${year}`,
      time: `${formattedHours}:${formattedMinutes} ${ampm}`
    };
  };

  const initialDateTime = getCurrentDateTime();

  const [data, setData] = useState<ReceiptData>({
    amount: '1,630,000.00',
    date: initialDateTime.date,
    time: initialDateTime.time,
    source: 'REDPAY',
    institution: 'Moniepoint',
    reference: 'MIT|CRP|442388584611273811641237571396|35171385405251942222_CREDIT_0',
    type: 'CREDIT'
  });

  const [isEditing, setIsEditing] = useState(true);
  const receiptRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (receiptRef.current === null) return;
    
    try {
      const dataUrl = await toPng(receiptRef.current, { cacheBust: true });
      const link = document.createElement('a');
      link.download = `receipt-${data.source}-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('oops, something went wrong!', err);
    }
  };

  const formatAmount = (val: string) => {
    // Basic formatting for currency
    const numeric = val.replace(/[^0-9.]/g, '');
    const parts = numeric.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };

  return (
    <div className="min-h-screen bg-[#050A18] text-white font-sans selection:bg-blue-500/30">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#050A18]/80 backdrop-blur-md border-b border-white/5 px-4 py-4 flex items-center justify-between">
        <button 
          onClick={() => setIsEditing(!isEditing)}
          className="p-2 hover:bg-white/5 rounded-full transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-sm font-medium tracking-wide uppercase opacity-80">Transaction Details</h1>
        <div className="w-9" /> {/* Spacer */}
      </header>

      <main className="pt-24 pb-12 px-4 max-w-md mx-auto space-y-8">
        {/* Editor Panel */}
        {isEditing && (
          <div className="bg-[#0D1528] border border-white/10 rounded-2xl p-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-500">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-400" />
              Receipt Details
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/40 uppercase tracking-wider mb-1.5">Source Name</label>
                <input 
                  type="text" 
                  value={data.source}
                  onChange={(e) => setData({...data, source: e.target.value.toUpperCase()})}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 transition-colors"
                  placeholder="e.g. REDPAY"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-white/40 uppercase tracking-wider mb-1.5">Source Institution</label>
                <input 
                  type="text" 
                  value={data.institution}
                  onChange={(e) => setData({...data, institution: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 transition-colors"
                  placeholder="e.g. Moniepoint"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-white/40 uppercase tracking-wider mb-1.5">Amount (₦)</label>
                  <input 
                    type="text" 
                    value={data.amount}
                    onChange={(e) => setData({...data, amount: formatAmount(e.target.value)})}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 transition-colors"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/40 uppercase tracking-wider mb-1.5">Type</label>
                  <select 
                    value={data.type}
                    onChange={(e) => setData({...data, type: e.target.value as TransactionType})}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 transition-colors appearance-none"
                  >
                    <option value="CREDIT">Credit</option>
                    <option value="DEBIT">Debit</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-white/5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-white/40 uppercase tracking-wider">Date & Time</label>
                  <button 
                    onClick={() => {
                      const now = getCurrentDateTime();
                      setData({...data, date: now.date, time: now.time});
                    }}
                    className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-1 rounded-md hover:bg-blue-500/20 transition-colors"
                  >
                    Set to Now
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    value={data.date}
                    onChange={(e) => setData({...data, date: e.target.value})}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 transition-colors"
                    placeholder="Date"
                  />
                  <input 
                    type="text" 
                    value={data.time}
                    onChange={(e) => setData({...data, time: e.target.value})}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500/50 transition-colors"
                    placeholder="Time"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/40 uppercase tracking-wider mb-1.5">Reference</label>
                <textarea 
                  value={data.reference}
                  onChange={(e) => setData({...data, reference: e.target.value})}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500/50 transition-colors h-24 text-xs font-mono"
                  placeholder="Transaction Reference"
                />
              </div>

              <button 
                onClick={() => setIsEditing(false)}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-4 rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-blue-900/20"
              >
                Generate Receipt
              </button>
            </div>
          </div>
        )}

        {/* Receipt Preview */}
        <div 
          ref={receiptRef}
          className="bg-[#050A18] p-6 rounded-3xl space-y-6"
        >
          {/* Main Card */}
          <div className="bg-[#0D1528] rounded-3xl p-6 border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full -mr-16 -mt-16" />
            
            <div className="flex items-center justify-between mb-6">
              <div className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase",
                data.type === 'CREDIT' ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
              )}>
                {data.type === 'CREDIT' ? <ArrowDown className="w-3 h-3" /> : <ArrowUp className="w-3 h-3" />}
                {data.type}
              </div>
              <div className="bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase">
                TRANSFER
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-3xl font-bold tracking-tight">
                ₦{data.amount}
              </h3>
              <p className="text-xs text-white/40 font-medium">
                {data.date} | {data.time}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <button className="flex items-center justify-center gap-3 bg-[#0D1528] border border-white/5 hover:bg-white/5 py-4 rounded-2xl transition-all group">
              <div className="p-2 bg-yellow-500/10 rounded-xl group-hover:scale-110 transition-transform">
                <Share2 className="w-5 h-5 text-yellow-500" />
              </div>
              <span className="text-sm font-medium text-white/60">Share</span>
            </button>
            <button 
              onClick={handleDownload}
              className="flex items-center justify-center gap-3 bg-[#0D1528] border border-white/5 hover:bg-white/5 py-4 rounded-2xl transition-all group"
            >
              <div className="p-2 bg-yellow-500/10 rounded-xl group-hover:scale-110 transition-transform">
                <Download className="w-5 h-5 text-yellow-500" />
              </div>
              <span className="text-sm font-medium text-white/60">Download</span>
            </button>
          </div>

          {/* Details Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h4 className="text-lg font-semibold">Other Details</h4>
              <ChevronUp className="w-5 h-5 text-yellow-500/50" />
            </div>

            <div className="bg-[#0D1528] rounded-3xl p-6 border border-white/5 space-y-6">
              <div className="space-y-1.5">
                <p className="text-sm text-white/40">Transaction Type</p>
                <div className="inline-block bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-lg text-xs font-bold tracking-wider">
                  Transfer
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-sm text-white/40">Transaction Date</p>
                <p className="text-base font-medium">{data.date}</p>
              </div>

              <div className="space-y-1.5">
                <p className="text-sm text-white/40">Source</p>
                <p className="text-base font-medium tracking-wide">{data.source}</p>
              </div>

              <div className="space-y-1.5">
                <p className="text-sm text-white/40">Source Institution</p>
                <p className="text-base font-medium">{data.institution}</p>
              </div>

              <div className="space-y-1.5">
                <p className="text-sm text-white/40">Transaction Reference</p>
                <p className="text-sm font-mono text-white/80 break-all leading-relaxed">
                  {data.reference}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        {!isEditing && (
          <div className="text-center space-y-4 pt-4">
            <button 
              onClick={() => setIsEditing(true)}
              className="text-blue-400 text-sm font-medium hover:underline"
            >
              Edit Details
            </button>
            <div className="flex items-center justify-center gap-2 text-white/20 text-[10px] uppercase tracking-[0.2em]">
              <CheckCircle2 className="w-3 h-3" />
              Verified Transaction
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
