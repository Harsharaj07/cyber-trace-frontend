import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Line, ComposedChart } from 'recharts';
import axios from 'axios';
import { Info, AlertTriangle } from 'lucide-react';

export default function ForensicAnalytics() {
  const [data, setData] = useState([]);
  const [anomaly, setAnomaly] = useState(false);

  useEffect(() => {
    const fetchForensics = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/v1/forensics/benford');
        const chartData = Object.keys(res.data.expected).map(digit => ({
          digit,
          Expected: parseFloat(res.data.expected[digit].toFixed(1)),
          Actual: parseFloat(res.data.actual[digit].toFixed(1))
        }));
        setData(chartData);
        setAnomaly(res.data.anomaly_detected);
      } catch (e) { console.error("Forensic API Error", e); }
    };
    fetchForensics();
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Top Status Banner */}
      <div className={`p-6 rounded-3xl border-2 ${anomaly ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
        <div className="flex items-center gap-4">
          <Info size={32} className={anomaly ? 'text-red-600' : 'text-green-600'} />
          <div>
            <h3 className="font-bold text-xl">{anomaly ? "Mathematical Anomaly Detected" : "Distribution Within Normal Range"}</h3>
            <p className="text-sm opacity-80">
              {anomaly 
                ? "The frequency of transaction leading digits deviates significantly from Benford's Law. This suggests non-random, human-generated amounts." 
                : "Transaction amounts follow a natural logarithmic distribution. No evidence of systemic number falsification."}
            </p>
          </div>
        </div>
      </div>

      {/* The Benford's Law Chart */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 h-[450px]">
        <h4 className="font-bold text-gray-400 uppercase text-xs tracking-widest mb-6">First-Digit Frequency Distribution</h4>
        <ResponsiveContainer width="100%" height="90%">
          <ComposedChart data={data}>
            <XAxis dataKey="digit" />
            <YAxis unit="%" />
            <Tooltip />
            <Legend />
            <Bar dataKey="Actual" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Actual Bank Data" />
            <Line type="monotone" dataKey="Expected" stroke="#ef4444" strokeWidth={3} dot={{ r: 6 }} name="Natural Law Expectation" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* NEW: Automatic Auditor Explanation Box */}
      {anomaly && (
        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-lg border border-slate-700 flex gap-4 items-start">
          <div className="bg-red-500/20 p-3 rounded-full text-red-400 shrink-0">
             <AlertTriangle size={24} />
          </div>
          <div>
            <h4 className="font-bold text-lg text-red-400 mb-1">Forensic AI Conclusion</h4>
            <p className="text-slate-300 text-sm leading-relaxed">
              The blue bars represent the transactions currently in the database. The red line represents how organic, natural financial data should behave. 
              Because the blue bars heavily spike at certain numbers (like 1 or 5) and ignore the red line, the AI has concluded these transactions were <strong>manually structured or repeatedly falsified</strong> (e.g., repeatedly transferring exact amounts like $150 or $500). 
              This is a standard indicator of Money Laundering structure testing.
            </p>
          </div>
        </div>
      )}
      
    </div>
  );
}