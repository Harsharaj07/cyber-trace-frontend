import { useState } from 'react';
import axios from 'axios';
import NetworkGraph from './components/NetworkGraph';
import ForensicAnalytics from './components/ForensicAnalytics';
import ThreatMap from './components/ThreatMap';
import { jsPDF } from 'jspdf';
import { 
  ShieldCheck, ShieldAlert, Activity, Database, Trash2, Download, 
  Globe as GlobeIcon, Building2, Lock, CreditCard, ChevronRight, Zap,
  Sun, Moon, UserPlus, KeyRound, ArrowLeft
} from 'lucide-react';
import LiveSimulator from './components/LiveSimulator';

export default function App() {
  // --- STATE MANAGEMENT ---
  const [appView, setAppView] = useState('landing'); // 'landing', 'customer_portal', 'admin_portal'
  
  // Security Authentication & Theme State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login', 'signup', 'forgot'
  const [loginCreds, setLoginCreds] = useState({ id: "", password: "", name: "", email: "" });
  const [theme, setTheme] = useState('dark'); // 'dark', 'light'
  
  // Admin Dashboard State
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('live');

  // Customer Transaction Form State
  const [formData, setFormData] = useState({
    transaction_id: `TXN-${Math.floor(Math.random() * 100000)}`,
    sender_account: "Ashwin",
    receiver_account: "Manoj",
    amount: 500.00,
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- CORE LOGIC ---
  const processTransaction = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...formData,
      amount: parseFloat(formData.amount),
      currency: "INR",
      timestamp: new Date().toISOString(),
      location_ip: "192.168.1.10"
    };

    try {
      const response = await axios.post('http://localhost:8000/api/v1/transactions', payload);
      
      const newTxn = response.data;
      setTransactions([newTxn, ...transactions]);

      if (newTxn.status === 'FLAGGED') {
        generatePDF(newTxn, true);
      }

      if (appView === 'customer_portal') {
        alert(`Success! INR ${formData.amount} sent to ${formData.receiver_account}.`);
      }

      setFormData({
        transaction_id: `TXN-${Math.floor(Math.random() * 100000)}`,
        sender_account: formData.receiver_account,
        receiver_account: "",
        amount: 500.00
      });

    } catch (error) {
      console.error("Backend Error:", error);
      alert("Failed to connect to backend. Is Uvicorn running?");
    } finally {
      setLoading(false);
    }
  };

  const purgeDatabase = async () => {
    const confirmDelete = window.confirm("⚠️ CRITICAL WARNING: Wipe all data?");
    if (!confirmDelete) return;
    try {
      await axios.delete('http://localhost:8000/api/v1/database/purge');
      setTransactions([]);
    } catch (error) {
      alert("Failed to purge database.");
    }
  };

  const generatePDF = async (txn, isSilent = false) => {
    const doc = new jsPDF();
    
    doc.setFont("courier", "bold"); doc.setFontSize(22); doc.setTextColor(220, 38, 38);
    doc.text("FORENSIC INCIDENT REPORT", 20, 20);
    doc.setFontSize(12); doc.setTextColor(100, 100, 100);
    doc.text(`CONFIDENTIAL - SYSTEM GENERATED ON ${new Date().toLocaleDateString()}`, 20, 30);
    doc.setLineWidth(0.5); doc.line(20, 35, 190, 35);
    doc.setTextColor(0, 0, 0);
    doc.text(`TRANSACTION ID: ${txn.transaction_id}`, 20, 50);
    doc.text(`RISK SCORE:     ${txn.risk_score} (CRITICAL ALERT)`, 20, 60);
    doc.text(`THREAT ORIGIN:  ${txn.location || 'Unknown'} (IP: ${txn.ip || 'Unknown'})`, 20, 70);
    doc.text("DETECTED MONEY MULE CHAIN:", 20, 90);
    doc.setFont("courier", "normal");
    const chainStr = txn.fraud_ring ? txn.fraud_ring.join(" -> ") : "No chain detected";
    const splitChain = doc.splitTextToSize(chainStr, 170);
    doc.text(splitChain, 20, 100);
    doc.setFont("courier", "bold");
    doc.text("BLOCKCHAIN SECURE SHA-256 EVIDENCE:", 20, 130);
    doc.setFont("courier", "normal"); doc.setFontSize(10);
    const splitHash = doc.splitTextToSize(txn.secure_hash, 170);
    doc.text(splitHash, 20, 140);
    
    if (!isSilent) {
      doc.save(`Incident_Report_${txn.transaction_id}.pdf`);
    }
    
    try {
      const pdfBase64 = doc.output('datauristring').split(',')[1];
      
      await axios.post('http://localhost:8000/api/v1/email-alert', {
        transaction_id: txn.transaction_id,
        admin_email: "harshavardhan.nghalli0123@gmail.com",
        pdf_base64: pdfBase64,
        risk_score: txn.risk_score || "CRITICAL"
      });
      
      if (!isSilent) {
        alert("System Alert: PDF Report emailed to Chief Security Officer.");
      } else {
        console.log("Silent Alert: Threat detected, PDF emailed to admin in background.");
      }

    } catch (error) {
      console.error("Failed to email PDF", error);
      if (!isSilent) alert("PDF downloaded, but email dispatch failed. Check backend connection.");
    }
  };

  // ==========================================
  // PAGE 1: PUBLIC BANKING LANDING PAGE
  // ==========================================
  if (appView === 'landing') {
    return (
      <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-200">
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-8 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3 text-[#0f2c59]">
              <Building2 size={36} className="text-blue-600" />
              <h1 className="text-2xl font-black tracking-tight">Bharat <span className="text-blue-600">Global Bank</span></h1>
            </div>
            <div className="hidden md:flex gap-8 text-sm font-semibold text-slate-600">
              <a href="#" className="hover:text-blue-600">Personal</a>
              <a href="#" className="hover:text-blue-600">Corporate</a>
              <a href="#" className="hover:text-blue-600">Wealth</a>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setAppView('admin_portal')} className="text-slate-500 hover:text-[#0f2c59] font-bold text-sm">Staff Portal</button>
              <button onClick={() => setAppView('customer_portal')} className="bg-[#0f2c59] hover:bg-blue-800 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 shadow-lg shadow-blue-900/20 transition-all">
                <Lock size={16} /> Net Banking Login
              </button>
            </div>
          </div>
        </nav>

        <div className="relative bg-[#0f2c59] overflow-hidden">
          <div className="absolute inset-0">
            <img src="https://images.unsplash.com/photo-1565374391015-af89947aa133?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80" alt="Bank Background" className="w-full h-full object-cover opacity-20 mix-blend-overlay" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0f2c59] via-[#0f2c59]/90 to-transparent"></div>
          </div>
          <div className="relative max-w-7xl mx-auto px-8 py-24 lg:py-32 flex items-center">
            <div className="max-w-2xl text-white">
              <span className="bg-blue-500/20 text-blue-200 border border-blue-400/30 px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-widest mb-6 inline-block">Military-Grade Security</span>
              <h2 className="text-5xl lg:text-6xl font-black tracking-tight mb-6 leading-tight">Banking that moves at the speed of your life.</h2>
              <p className="text-xl text-blue-100 mb-10 leading-relaxed font-light">Experience seamless global transfers protected by our proprietary AI Blockchain Fraud Engine. Your wealth, secured by the future.</p>
              <button onClick={() => setAppView('customer_portal')} className="bg-white text-[#0f2c59] px-8 py-4 rounded-xl font-black text-lg hover:bg-blue-50 transition-all flex items-center gap-3">
                Open Digital Account <ChevronRight />
              </button>
            </div>
          </div>
        </div>

        <div className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
              <CreditCard size={40} className="text-blue-600 mb-6" />
              <h3 className="text-xl font-bold text-[#0f2c59] mb-3">Instant Transfers</h3>
              <p className="text-slate-600">Send money globally in milliseconds with our optimized routing network.</p>
            </div>
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
              <ShieldCheck size={40} className="text-blue-600 mb-6" />
              <h3 className="text-xl font-bold text-[#0f2c59] mb-3">AI Fraud Protection</h3>
              <p className="text-slate-600">Every transaction is scanned by our neural network to prevent unauthorized access.</p>
            </div>
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100">
              <Database size={40} className="text-blue-600 mb-6" />
              <h3 className="text-xl font-bold text-[#0f2c59] mb-3">Blockchain Verified</h3>
              <p className="text-slate-600">Your receipts are immutably locked to the Ethereum ledger for perfect data integrity.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE 2: CONSUMER PORTAL
  // ==========================================
  if (appView === 'customer_portal') {
    return (
      <div className="min-h-screen bg-slate-100 font-sans">
        <nav className="bg-[#0f2c59] text-white">
          <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="font-bold flex items-center gap-2"><Building2 size={20}/> Bharat Global NetBanking</div>
            <button onClick={() => setAppView('landing')} className="text-sm font-semibold text-blue-200 hover:text-white">Secure Logout</button>
          </div>
        </nav>

        <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-black text-2xl mb-4">
                {formData.sender_account.charAt(0)}
              </div>
              <h2 className="text-xl font-bold text-slate-800">Welcome, {formData.sender_account}</h2>
              <p className="text-sm text-slate-500 mb-6">Savings Account ending in •••• 4921</p>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Available Balance</p>
                <p className="text-3xl font-black text-[#0f2c59]">₹ 1,42,500.00</p>
              </div>
            </div>
            
            <button onClick={() => setAppView('admin_portal')} className="w-full text-xs text-slate-400 hover:text-blue-600 text-center uppercase tracking-widest font-bold">
               [Demo: Switch to Admin Dashboard]
            </button>
          </div>

          <div className="md:col-span-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-2xl font-bold text-[#0f2c59] mb-2">Fund Transfer</h3>
              <p className="text-slate-500 mb-8">Send money securely via NEFT/IMPS.</p>

              <form onSubmit={processTransaction} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Transfer From</label>
                  <input type="text" name="sender_account" value={formData.sender_account} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl font-semibold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Beneficiary Name (To)</label>
                  <input type="text" name="receiver_account" value={formData.receiver_account} onChange={handleInputChange} placeholder="Enter receiver's exact name" className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl font-semibold outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Amount (INR)</label>
                  <input type="number" name="amount" value={formData.amount} onChange={handleInputChange} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl font-black text-2xl text-[#0f2c59] outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50" />
                </div>

                <button type="submit" disabled={loading} className="w-full bg-[#0f2c59] hover:bg-blue-800 text-white font-bold text-lg py-4 rounded-xl shadow-lg shadow-[#0f2c59]/20 transition-all flex justify-center items-center gap-2">
                  {loading ? "Verifying via Blockchain..." : "Authorize Transfer"}
                </button>
              </form>
              <div className="mt-6 flex items-center justify-center gap-2 text-xs font-bold text-green-600 bg-green-50 py-2 rounded-lg">
                <ShieldCheck size={16}/> Protected by Cyber-Trace AI
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE 3A: NEW ADMIN LOGIN GATEWAY 
  // ==========================================
  if (appView === 'admin_portal' && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center font-sans p-6">
        <div className="bg-black p-10 rounded-3xl border border-slate-800 w-full max-w-md shadow-2xl relative overflow-hidden">
          
          <div className="flex justify-center mb-6">
            <div className="bg-blue-600/20 p-4 rounded-full text-blue-500">
              {authMode === 'login' && <Lock size={40} />}
              {authMode === 'signup' && <UserPlus size={40} />}
              {authMode === 'forgot' && <KeyRound size={40} />}
            </div>
          </div>
          <h2 className="text-3xl font-black text-white text-center tracking-widest mb-2">CYBER-TRACE</h2>
          <p className="text-slate-500 text-center mb-8 text-sm uppercase tracking-widest">
            {authMode === 'login' && "Restricted Admin Access"}
            {authMode === 'signup' && "Create Security Clearance"}
            {authMode === 'forgot' && "Recover Credentials"}
          </p>
          
          {authMode === 'login' && (
            <form onSubmit={(e) => {
              e.preventDefault();
              if (loginCreds.id === "admin" && loginCreds.password === "1234") {
                setIsAuthenticated(true);
              } else {
                alert("ACCESS DENIED: Invalid Credentials");
              }
            }} className="space-y-5 animate-in fade-in duration-300">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Manager ID</label>
                <input type="text" onChange={(e) => setLoginCreds({...loginCreds, id: e.target.value})} className="w-full bg-slate-900 border border-slate-800 text-white p-4 rounded-xl outline-none focus:border-blue-500" placeholder="Enter ID" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Master Password</label>
                <input type="password" onChange={(e) => setLoginCreds({...loginCreds, password: e.target.value})} className="w-full bg-slate-900 border border-slate-800 text-white p-4 rounded-xl outline-none focus:border-blue-500" placeholder="••••••••" />
              </div>
              <div className="flex justify-end">
                <button type="button" onClick={() => setAuthMode('forgot')} className="text-xs font-bold text-blue-500 hover:text-blue-400">Forgot Password?</button>
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-xl uppercase tracking-widest transition-all mt-2">
                Authenticate
              </button>
              <div className="text-center mt-6">
                <p className="text-sm text-slate-500">New security personnel? <button type="button" onClick={() => setAuthMode('signup')} className="text-blue-500 font-bold hover:underline">Sign Up</button></p>
              </div>
            </form>
          )}

          {authMode === 'signup' && (
            <form onSubmit={(e) => {
              e.preventDefault();
              alert("System Notification: Signup request submitted to HR for security clearance.");
              setAuthMode('login');
            }} className="space-y-4 animate-in fade-in duration-300">
              <div>
                <input type="text" required className="w-full bg-slate-900 border border-slate-800 text-white p-3 rounded-xl outline-none focus:border-blue-500" placeholder="Full Name" />
              </div>
              <div>
                <input type="email" required className="w-full bg-slate-900 border border-slate-800 text-white p-3 rounded-xl outline-none focus:border-blue-500" placeholder="Official Email" />
              </div>
              <div>
                <input type="password" required className="w-full bg-slate-900 border border-slate-800 text-white p-3 rounded-xl outline-none focus:border-blue-500" placeholder="Create Password" />
              </div>
              <button type="submit" className="w-full bg-green-600 hover:bg-green-500 text-white font-black py-4 rounded-xl uppercase tracking-widest transition-all mt-4">
                Request Clearance
              </button>
              <button type="button" onClick={() => setAuthMode('login')} className="w-full flex justify-center items-center gap-2 mt-4 text-xs text-slate-500 hover:text-white uppercase font-bold">
                <ArrowLeft size={14}/> Back to Login
              </button>
            </form>
          )}

          {authMode === 'forgot' && (
            <form onSubmit={(e) => {
              e.preventDefault();
              alert("Recovery protocol initiated. Check your official email for reset instructions.");
              setAuthMode('login');
            }} className="space-y-4 animate-in fade-in duration-300">
              <p className="text-sm text-slate-400 text-center mb-6">Enter your Official ID or Email to reset your master password.</p>
              <div>
                <input type="text" required className="w-full bg-slate-900 border border-slate-800 text-white p-4 rounded-xl outline-none focus:border-blue-500" placeholder="Manager ID or Email" />
              </div>
              <button type="submit" className="w-full bg-orange-600 hover:bg-orange-500 text-white font-black py-4 rounded-xl uppercase tracking-widest transition-all mt-2">
                Reset Credentials
              </button>
              <button type="button" onClick={() => setAuthMode('login')} className="w-full flex justify-center items-center gap-2 mt-4 text-xs text-slate-500 hover:text-white uppercase font-bold">
                <ArrowLeft size={14}/> Back to Login
              </button>
            </form>
          )}

          {authMode === 'login' && (
            <button onClick={() => setAppView('landing')} className="w-full mt-8 text-xs text-slate-600 hover:text-slate-400 uppercase tracking-widest font-bold">
               ← Return to Public Site
            </button>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE 3B: ADMIN PORTAL (Main Dashboard)
  // ==========================================
  
  // Safe Theme Mapping (Only changes backgrounds and text, preserving layout structure)
  const isDark = theme === 'dark';
  const mainBg = isDark ? "bg-[#0f172a]" : "bg-slate-100";
  const textMain = isDark ? "text-slate-300" : "text-slate-800";
  const bgSidebar = isDark ? "bg-black border-slate-800" : "bg-white border-slate-300 shadow-xl";
  const textHeading = isDark ? "text-white" : "text-[#0f2c59]";
  const bgCard = isDark ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 shadow-md text-slate-800";
  const bgHeader = isDark ? "bg-[#0f172a]" : "bg-slate-100";

  return (
    <div className={`flex min-h-screen ${mainBg} ${textMain} font-sans transition-colors duration-300`}>
      <aside className={`w-64 p-6 flex flex-col gap-8 border-r transition-colors duration-300 z-50 ${bgSidebar}`}>
        <div className={`font-black text-xl flex items-center gap-2 ${textHeading}`}>
          <Activity className="text-blue-500" /> CYBER-TRACE
        </div>
        <nav className="flex flex-col gap-2">
          <button onClick={() => setActiveTab('live')} className={`p-3 rounded-xl text-left transition ${activeTab === 'live' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800/10 hover:text-blue-600'}`}>Live Monitor</button>
          <button onClick={() => setActiveTab('simulator')} className={`p-3 rounded-xl text-left transition flex items-center gap-2 ${activeTab === 'simulator' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800/10 hover:text-blue-600'}`}><Zap size={18}/> Live Simulator</button>
          <button onClick={() => setActiveTab('map')} className={`p-3 rounded-xl text-left transition flex items-center gap-2 ${activeTab === 'map' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800/10 hover:text-blue-600'}`}><GlobeIcon size={18}/> Threat Map</button>
          <button onClick={() => setActiveTab('graph')} className={`p-3 rounded-xl text-left transition ${activeTab === 'graph' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800/10 hover:text-blue-600'}`}>Network Graph</button>
          <button onClick={() => setActiveTab('forensics')} className={`p-3 rounded-xl text-left transition ${activeTab === 'forensics' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-800/10 hover:text-blue-600'}`}>Mathematical Audit</button>
        </nav>
        
        <div className="mt-auto pt-6 border-t border-slate-800/20 flex flex-col gap-4">
          
          {/* THEME TOGGLE BUTTON */}
          <div className={`p-1 rounded-xl flex items-center justify-between border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
            <button 
              onClick={() => setTheme('light')} 
              className={`flex-1 flex justify-center py-2 rounded-lg transition-all ${!isDark ? 'bg-white shadow-sm text-amber-500' : 'text-slate-500 hover:text-slate-800'}`}
            >
              <Sun size={16}/>
            </button>
            <button 
              onClick={() => setTheme('dark')} 
              className={`flex-1 flex justify-center py-2 rounded-lg transition-all ${isDark ? 'bg-slate-800 shadow-sm text-blue-400' : 'text-slate-400 hover:text-slate-800'}`}
            >
              <Moon size={16}/>
            </button>
          </div>

          <button onClick={() => setIsAuthenticated(false)} className="text-xs text-blue-500 hover:text-blue-400 uppercase tracking-widest font-bold text-left flex items-center gap-2">
            <Lock size={14}/> Lock Terminal
          </button>
          <button onClick={() => { setIsAuthenticated(false); setAppView('landing'); }} className="text-xs text-slate-500 hover:text-slate-400 uppercase tracking-widest font-bold text-left">
            ← Exit to Public Site
          </button>
        </div>
      </aside>

      <main className="flex-1 p-10 overflow-y-auto">
        <header className="mb-10">
          <h1 className={`text-4xl font-black tracking-tighter uppercase ${textHeading}`}>
            {activeTab === 'live' && "Real-Time Ingestion"}
            {activeTab === 'simulator' && "Live Telemetry Simulator"}
            {activeTab === 'map' && "Global Threat Matrix"}
            {activeTab === 'graph' && "Network Topology"}
            {activeTab === 'forensics' && "Mathematical Audit"}
          </h1>
          <div className="h-1 w-20 bg-blue-600 mt-2"></div>
        </header>

        {activeTab === 'live' && (
          <div className="animate-in fade-in duration-500">
            <div className={`sticky top-0 pt-2 pb-6 z-40 border-b mb-8 flex justify-between items-stretch gap-6 ${bgHeader} ${isDark ? 'border-slate-800' : 'border-slate-300'}`}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
                <div className={`rounded-2xl p-6 border shadow-sm flex items-center gap-4 ${bgCard}`}>
                  <div className="bg-blue-500/20 p-3 rounded-full text-blue-500"><Activity size={24}/></div>
                  <div>
                    <p className="text-sm text-slate-500 font-bold uppercase">Nodes Monitored</p>
                    <p className="text-2xl font-black">{transactions.length}</p>
                  </div>
                </div>

                <div className={`rounded-2xl p-6 border shadow-sm flex items-center gap-4 ${transactions.some(t => t.status === 'FLAGGED') ? (isDark ? 'border-red-500/50 bg-red-900/20' : 'border-red-500 bg-red-50 text-red-700') : bgCard}`}>
                  <div className={`p-3 rounded-full ${transactions.some(t => t.status === 'FLAGGED') ? 'bg-red-500/20 text-red-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                    <ShieldAlert size={24}/>
                  </div>
                  <div>
                    <p className={`text-sm font-bold uppercase ${transactions.some(t => t.status === 'FLAGGED') ? 'text-red-500' : 'text-slate-500'}`}>Laundering Rings</p>
                    <p className={`text-2xl font-black ${transactions.some(t => t.status === 'FLAGGED') ? 'text-red-500' : ''}`}>
                      {transactions.filter(t => t.status === 'FLAGGED').length}
                    </p>
                  </div>
                </div>

                <div className={`rounded-2xl p-6 border shadow-sm flex items-center gap-4 ${bgCard}`}>
                  <div className="bg-green-500/20 p-3 rounded-full text-green-500"><Database size={24}/></div>
                  <div>
                    <p className="text-sm text-slate-500 font-bold uppercase">Capital Traced</p>
                    <p className="text-2xl font-black font-mono">
                      ₹ {transactions.reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <button onClick={purgeDatabase} className={`border px-6 rounded-2xl transition-all duration-300 flex flex-col items-center justify-center shrink-0 group ${isDark ? 'bg-red-950/30 border-red-900/50 text-red-400 hover:bg-red-600 hover:text-white' : 'bg-red-50 border-red-200 text-red-600 hover:bg-red-600 hover:text-white'}`}>
                <Trash2 size={28} className="mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-black uppercase tracking-widest">Purge DB</span>
              </button>
            </div>

            <div className="flex flex-col h-[calc(100vh-280px)]">
              <h2 className={`text-2xl font-bold mb-6 shrink-0 ${textHeading}`}>Immutable Ledger Log</h2>
              <div className="flex-1 overflow-y-auto space-y-6 pr-4 pb-10 custom-scrollbar">
                {transactions.length === 0 ? (
                  <div className={`rounded-2xl border-2 border-dashed p-20 text-center ${isDark ? 'bg-slate-900/50 border-slate-700 text-slate-500' : 'bg-slate-100 border-slate-300 text-slate-500'}`}>
                    Awaiting first node link...
                  </div>
                ) : (
                  transactions.map((txn, index) => (
                    <div key={index} className={`rounded-2xl p-6 border shadow-sm ${txn.status === 'FLAGGED' ? (isDark ? 'border-red-500/50 ring-1 ring-red-500/30 bg-slate-900 text-white' : 'border-red-500 ring-1 ring-red-500/30 bg-white text-slate-800') : bgCard}`}>
                      <div className={`flex justify-between items-start pb-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${txn.status === 'APPROVED' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                            {txn.status === 'APPROVED' ? <ShieldCheck size={20}/> : <ShieldAlert size={20}/>}
                          </div>
                          <div>
                            <div className="font-bold">{txn.transaction_id}</div>
                            <div className={`text-[10px] font-mono px-2 py-0.5 rounded italic mt-1 border ${isDark ? 'text-blue-400 bg-blue-950/50 border-blue-900/50' : 'text-blue-700 bg-blue-50 border-blue-200'}`}>
                              TRACE: {txn.fraud_ring ? txn.fraud_ring.filter(n => n.trim() !== "").join(" → ") : "No Chain"}
                            </div>
                          </div>
                        </div>

                        <div className="text-right flex flex-col items-end gap-1">
                          <div className={`text-sm font-black ${txn.status === 'APPROVED' ? 'text-green-500' : 'text-red-500'}`}>
                            {txn.status}
                          </div>
                          <div className="text-[10px] text-slate-500 uppercase tracking-widest">Risk: {txn.risk_score}</div>
                          
                          {txn.status === 'FLAGGED' && (
                            <button onClick={() => generatePDF(txn)} className={`mt-2 text-[10px] font-bold uppercase tracking-wider border px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors ${isDark ? 'bg-red-950/50 border-red-900 text-red-400 hover:bg-red-900 hover:text-white' : 'bg-red-50 border-red-200 text-red-600 hover:bg-red-600 hover:text-white'}`}>
                              <Download size={12} /> Export PDF Report
                            </button>
                          )}
                        </div>
                      </div>
                      
                      {txn.location && (
                        <div className="pt-3 text-xs text-slate-500 flex justify-between font-mono">
                          <span>IP: {txn.ip}</span>
                          <span>GEO: {txn.location}</span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'simulator' && <LiveSimulator />}
        {activeTab === 'map' && <ThreatMap transactions={transactions} />}
        {activeTab === 'graph' && <NetworkGraph />}
        {activeTab === 'forensics' && <ForensicAnalytics />}
      </main>
    </div>
  );
}