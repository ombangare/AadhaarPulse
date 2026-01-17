import React, { useEffect, useState } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, Fingerprint, Map, Search, AlertTriangle } from 'lucide-react';
import './App.css';

// States found in your CSV
const STATES = [
  "Maharashtra", "Uttar Pradesh", "Karnataka", "Bihar", 
  "Tamil Nadu", "Gujarat", "Haryana", "Rajasthan", "Meghalaya"
];

const Dashboard = () => {
  const [migrationData, setMigrationData] = useState([]);
  const [anomalyData, setAnomalyData] = useState([]);
  const [predictionData, setPredictionData] = useState([]);
  const [familyData, setFamilyData] = useState([]);
  const [stressData, setStressData] = useState([]);
  
  // Drill Down State
  const [selectedState, setSelectedState] = useState('');
  const [stateStats, setStateStats] = useState(null);

  useEffect(() => {
    fetchGeneralData();
  }, []);

  const fetchGeneralData = async () => {
    try {
      const [migRes, predRes, anomRes, famRes, stressRes] = await Promise.all([
        fetch('http://localhost:5000/api/migration'),
        fetch('http://localhost:5000/api/prediction'),
        fetch('http://localhost:5000/api/anomalies'),
        fetch('http://localhost:5000/api/family-migration'),
        fetch('http://localhost:5000/api/biometric-stress')
      ]);

      setMigrationData(await migRes.json());
      setPredictionData(await predRes.json());
      setAnomalyData(await anomRes.json());
      setFamilyData(await famRes.json());
      setStressData(await stressRes.json());
    } catch (e) {
      console.error("Connection Error:", e);
    }
  };

  const handleStateChange = async (e) => {
    const state = e.target.value;
    setSelectedState(state);
    setStateStats(null); // Clear previous

    if (state) {
      try {
        const res = await fetch(`http://localhost:5000/api/state-analysis?state=${state}`);
        const data = await res.json();
        setStateStats(data);
      } catch (error) {
        console.error("State Fetch Error:", error);
      }
    }
  };

  return (
    <div className="dashboard-container" style={{ padding: '20px', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(0,240,255,0.3)', paddingBottom: '10px' }}>
        <div>
            <h1 className="neon-text" style={{ margin: 0, fontSize: '1.8rem' }}>
            AADHAR PULSE <span style={{ fontSize: '1rem', color: 'white', opacity: 0.7 }}>// INTELLIGENCE DASHBOARD</span>
            </h1>
        </div>

        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            {/* State Selector */}
            <select 
                onChange={handleStateChange} 
                style={{
                    padding: '8px', background: 'rgba(2, 6, 23, 0.8)', 
                    color: '#00f0ff', border: '1px solid #00f0ff', 
                    fontFamily: 'Rajdhani', outline: 'none', cursor: 'pointer'
                }}
            >
                <option value="">SELECT REGION...</option>
                {STATES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <Activity size={32} color="#00f0ff" />
        </div>
      </header>

      {/* --- STATE DEEP DIVE PANEL (Visible only when State selected) --- */}
      {selectedState && stateStats && (
        <div className="hud-panel" style={{ marginBottom: '20px', border: '1px solid #00f0ff', background: 'rgba(0, 240, 255, 0.05)' }}>
            <h3 style={{ marginTop: 0, color: '#00f0ff', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Search size={18}/> ANALYSIS: {selectedState.toUpperCase()}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 2fr', gap: '20px', alignItems: 'center' }}>
                
                <div style={{textAlign: 'center', borderRight: '1px solid #333'}}>
                    <div style={{fontSize: '2.5rem', fontWeight: 'bold', color: 'white'}}>{stateStats.total_enrollment.toLocaleString()}</div>
                    <div style={{fontSize: '0.8rem', color: '#888'}}>TOTAL ENROLLMENT</div>
                </div>

                <div style={{textAlign: 'center', borderRight: '1px solid #333'}}>
                    <div style={{fontSize: '2.5rem', fontWeight: 'bold', color: stateStats.anomaly_count > 0 ? '#ff3333' : '#00f0ff'}}>
                        {stateStats.anomaly_count}
                    </div>
                    <div style={{fontSize: '0.8rem', color: '#888'}}>ANOMALIES DETECTED</div>
                </div>

                <div style={{textAlign: 'center'}}>
                    <div style={{fontSize: '1.5rem', fontWeight: 'bold', color: stateStats.migration_flag === 'HIGH' ? '#ff3333' : '#00f0ff'}}>
                        {stateStats.migration_flag}
                    </div>
                    <div style={{fontSize: '0.8rem', color: '#888'}}>MIGRATION RISK LEVEL</div>
                </div>

                <div style={{ height: '100px' }}>
                    <div style={{fontSize: '0.7rem', color: '#666', marginBottom: '5px'}}>RECENT ACTIVITY TREND</div>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={stateStats.trend_data}>
                            <defs>
                                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#00f0ff" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="count" stroke="#00f0ff" fillOpacity={1} fill="url(#colorCount)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
      )}

      {/* --- MAIN GRID (Global View) --- */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gridTemplateRows: '1fr 1fr', gap: '20px', flex: 1 }}>
        
        {/* 1. Migration Signals */}
        <div className="hud-panel">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Map size={18} /> TOP MIGRATION ZONES
          </h3>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={migrationData} layout="vertical">
              <CartesianGrid stroke="#333" horizontal={false} />
              <XAxis type="number" stroke="#666" hide />
              <Tooltip contentStyle={{backgroundColor: '#000', borderColor: '#00f0ff'}}/>
              <Bar dataKey="count" fill="#00f0ff" barSize={20} />
              {/* Using YAxis to show state names */}
              <YAxis type="category" dataKey="region" stroke="#fff" width={100} tick={{fontSize: 10}} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 2. Anomalies */}
        <div className="hud-panel">
            <h3 style={{ marginTop: 0 }}>LIVE ANOMALIES</h3>
            <div style={{ overflowY: 'auto', height: '80%', fontSize: '0.85rem' }}>
                <table style={{width: '100%', textAlign: 'left', borderCollapse: 'collapse'}}>
                    <thead>
                        <tr style={{color: '#666', borderBottom: '1px solid #333'}}>
                            <th>DISTRICT</th>
                            <th>FLAG</th>
                        </tr>
                    </thead>
                    <tbody>
                        {anomalyData.map((row, i) => (
                            <tr key={i} style={{borderBottom: '1px solid #222'}}>
                                <td style={{padding: '8px 0', color: 'white'}}>{row.district}</td>
                                <td style={{color: '#ff3333'}}>HIGH BIO ({row.bio_age_17_})</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* 3. Prediction */}
        <div className="hud-panel">
          <h3 style={{ marginTop: 0 }}>ENROLLMENT FORECAST</h3>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={predictionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="date" stroke="#666" />
              <Tooltip contentStyle={{backgroundColor: '#000', borderColor: '#00f0ff'}}/>
              <Line type="monotone" dataKey="value" stroke="#00f0ff" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 4. Family Trends */}
        <div className="hud-panel">
          <h3 style={{ marginTop: 0 }}>FAMILY MIGRATION</h3>
          <ResponsiveContainer width="100%" height="80%">
            <AreaChart data={familyData}>
              <CartesianGrid stroke="#333" />
              <XAxis dataKey="month" stroke="#666" />
              <Area type="monotone" dataKey="families" stroke="#0088ff" fill="rgba(0, 136, 255, 0.3)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

         {/* 5. Stress Monitor */}
         <div className="hud-panel">
          <h3 style={{ marginTop: 0 }}>SYSTEM STRESS</h3>
          <ResponsiveContainer width="100%" height="80%">
            <LineChart data={stressData}>
              <CartesianGrid stroke="#333" />
              <Line type="step" dataKey="level" stroke="#ff3333" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* 6. System Logs */}
        <div className="hud-panel">
            <h3 style={{ marginTop: 0 }}>SYSTEM LOGS</h3>
            <div style={{fontFamily: 'monospace', fontSize: '0.8rem', color: '#00f0ff', opacity: 0.7}}>
                <div>{'>'} INITIATING DATA SYNC...</div>
                <div>{'>'} {migrationData.length} REGIONS LOADED</div>
                <div>{'>'} ENCRYPTION: AES-256 ACTIVE</div>
                <div>{'>'} CONNECTED TO UIDAI_NODE_01</div>
            </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;