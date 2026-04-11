import { useEffect, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import axios from 'axios';

export default function NetworkGraph() {
  const [data, setData] = useState({ nodes: [], links: [] });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/v1/network/graph');
        setData(res.data);
      } catch(e) { console.error(e); }
    };
    fetchData();
  }, []);

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative h-[600px]">
      
      {/* NEW: Auditor's Legend Box */}
      <div className="absolute top-6 left-6 z-10 bg-white/90 backdrop-blur p-4 rounded-xl shadow-lg border border-gray-200 pointer-events-none">
        <h3 className="font-black text-gray-900 mb-2">Topology Legend</h3>
        <ul className="text-sm space-y-2 text-gray-600">
          <li className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Bank Accounts (Nodes)</li>
          <li className="flex items-center gap-2"><div className="w-4 h-0.5 bg-gray-300"></div> Transactions (Links)</li>
          <li className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></div> Moving Capital (Velocity)</li>
        </ul>
        <div className="mt-4 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-400 max-w-[200px]">
            Hover over nodes to see account names. Clusters indicate frequent trading or potential laundering rings.
          </p>
        </div>
      </div>

      <ForceGraph2D
        graphData={data}
        nodeLabel="name"
        nodeAutoColorBy="id"
        linkDirectionalParticles={2}
        linkDirectionalParticleSpeed={d => d.value * 0.001}
        nodeRelSize={6}
        backgroundColor="#f8fafc"
      />
    </div>
  );
}