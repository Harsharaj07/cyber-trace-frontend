import React, { useState, useEffect } from 'react';
import PlotlyChart from 'react-plotly.js';
import { Play, Square, Zap } from 'lucide-react';

// 🚀 VITE HOTFIX: Unwrap the default export if Vite bundled it as a module object
const Plot = PlotlyChart.default || PlotlyChart;

export default function LiveSimulator() {
  const [isRunning, setIsRunning] = useState(false);
  const [dataPoints, setDataPoints] = useState(Array.from({ length: 50 }, () => Math.floor(Math.random() * 100) + 50));
  const [fraudScore, setFraudScore] = useState(72.0);
  const [txRate, setTxRate] = useState(104);
  const [cycle, setCycle] = useState(0);

  // The Live Data Stream Simulation
  useEffect(() => {
    let interval;
    if (isRunning) {
      interval = setInterval(() => {
        // Shift data to the left and add a new random point to the right
        setDataPoints(prev => {
          const newArr = [...prev.slice(1), Math.floor(Math.random() * 120) + 40];
          return newArr;
        });

        // Fluctuate the KPIs slightly for realism
        setFraudScore(prev => {
          const shift = (Math.random() * 4 - 2); // Random shift between -2 and +2
          const newScore = Math.max(12, Math.min(98, prev + shift));
          return parseFloat(newScore.toFixed(1));
        });

        setTxRate(prev => Math.max(50, Math.min(300, prev + Math.floor(Math.random() * 20 - 10))));
        
        // Loop the animation progress bar
        setCycle(prev => (prev + 5) % 100);
      }, 1000); // Updates every 1 second
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isRunning]);

  return (
    <div className="animate-in fade-in duration-500 max-w-6xl">
      <div className="bg-[#0f2c59]/20 border border-blue-900/50 text-blue-400 p-3 rounded-lg mb-8 text-sm font-mono flex items-center gap-2">
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
        Telemetry data stream linked to Live Simulator.
      </div>

      <div className="flex items-center gap-4 mb-8">
        <Zap size={32} className="text-orange-500" />
        <h2 className="text-3xl font-black text-white tracking-tight">Ultimate Live Simulator</h2>
      </div>

      {/* Controls */}
      <div className="flex gap-4 mb-8">
        <button 
          onClick={() => setIsRunning(true)}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold border transition-all ${isRunning ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'}`}
        >
          <Play size={16} className={isRunning ? "fill-blue-400" : ""} /> Start
        </button>
        <button 
          onClick={() => setIsRunning(false)}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold border transition-all ${!isRunning ? 'bg-red-600/20 border-red-500 text-red-400' : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'}`}
        >
          <Square size={16} className={!isRunning ? "fill-red-400" : ""} /> Stop
        </button>
      </div>

      {/* Plotly Chart */}
      <div className="bg-[#0a0f1c] border border-slate-800 rounded-2xl p-4 mb-8 shadow-2xl">
        <h3 className="text-white font-bold mb-4 ml-4">Live Tx Volume Animation</h3>
        <div className="w-full overflow-hidden rounded-xl">
          <Plot
            data={[
              {
                y: dataPoints,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#3b82f6', width: 3, shape: 'spline' },
                fill: 'tozeroy',
                fillcolor: 'rgba(59, 130, 246, 0.1)',
              }
            ]}
            layout={{
              width: undefined, // Responsive
              autosize: true,
              height: 350,
              margin: { t: 10, r: 20, l: 40, b: 40 },
              paper_bgcolor: 'rgba(0,0,0,0)',
              plot_bgcolor: 'rgba(0,0,0,0)',
              xaxis: {
                showgrid: true,
                gridcolor: '#1e293b',
                zerolinecolor: '#1e293b',
                tickfont: { color: '#64748b' }
              },
              yaxis: {
                showgrid: true,
                gridcolor: '#1e293b',
                zerolinecolor: '#1e293b',
                tickfont: { color: '#64748b' },
                range: [0, 200]
              }
            }}
            useResizeHandler={true}
            style={{ width: '100%', height: '100%' }}
            config={{ displayModeBar: true, displaylogo: false }}
          />
        </div>
      </div>

      {/* Live KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <p className="text-sm font-bold text-slate-400 mb-1">Live Fraud Score</p>
          <p className={`text-5xl font-black ${fraudScore > 80 ? 'text-red-500' : 'text-white'}`}>
            {fraudScore.toFixed(1)}%
          </p>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-400 mb-1">Tx Rate</p>
          <p className="text-5xl font-black text-white mb-6">
            {txRate}/s
          </p>
          
          {/* Animation Cycle Progress Bar */}
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-2">
            <div 
              className="bg-blue-500 h-full transition-all duration-1000 ease-linear"
              style={{ width: `${cycle}%` }}
            ></div>
          </div>
          <p className="text-xs text-slate-500 font-mono">Animation cycle</p>
        </div>
      </div>
    </div>
  );
}