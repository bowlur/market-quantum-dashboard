/* Updated App.jsx with 3D Surface, Countdown, and Signal Overlay */
import { useEffect, useMemo, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from 'chart.js';
import Plot from 'react-plotly.js';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const fetchJSON = async (url) => {
  const r = await fetch(url);
  if(!r.ok) throw new Error(await r.text());
  return r.json();
};

const TICKERS = ['SPY','QQQ','GME','AAPL','BTC','ETH'];
const UNDERLYINGS = ['BTC','ETH'];

function timeToClose(){
  const now = new Date();
  const close = new Date();
  close.setHours(16,0,0,0);
  if(now > close) close.setDate(close.getDate()+1);
  const diff = close - now;
  const h = Math.floor(diff/3600000);
  const m = Math.floor((diff%3600000)/60000);
  return `${h}h ${m}m until close`;
}

export default function App(){
  const [ticker, setTicker] = useState('SPY');
  const [vol, setVol] = useState(null);
  const [price, setPrice] = useState(null);
  const [gamma, setGamma] = useState(null);
  const [matrix, setMatrix] = useState(null);
  const [underlying, setUnderlying] = useState('BTC');
  const [crypto, setCrypto] = useState(null);
  const [surface, setSurface] = useState(null);
  const [qscore, setQscore] = useState(null);
  const [loading, setLoading] = useState(false);
  const [overlays, setOverlays] = useState({ vrp:true, prescience:true, exp:true });

  const load = async () => {
    setLoading(true);
    try{
      const [vol_, price_, gamma_, matrix_] = await Promise.all([
        fetchJSON(`/api/volatility/${ticker}`),
        fetchJSON(`/api/price/${ticker}`),
        fetchJSON(`/api/gamma/${ticker}`),
        fetchJSON(`/api/option-matrix/${ticker}`)
      ]);
      setVol(vol_); setPrice(price_); setGamma(gamma_); setMatrix(matrix_);
    }catch(e){ console.error(e); }
    setLoading(false);
  };

  const loadExtras = async () => {
    try{
      const s = await fetchJSON(`/api/iv-surface/${ticker}`);
      setSurface(s);
      const q = await fetchJSON(`/api/qscore/${ticker}`);
      setQscore(q);
    }catch(e){ console.error(e); }
  };

  const loadCrypto = async () => {
    try {
      const c = await fetchJSON(`/api/crypto/gamma/${underlying}`);
      setCrypto(c);
    } catch(e){ console.error(e); }
  };

  useEffect(()=>{ load(); loadExtras(); }, [ticker]);
  useEffect(()=>{ loadCrypto(); }, [underlying]);

  const lineData = useMemo(()=>{
    if(!price?.series) return null;
    return {
      labels: price.series.map(p=> new Date(p.t).toLocaleDateString()),
      datasets: [
        { label: `${ticker} Close`, data: price.series.map(p=> p.c), borderWidth: 2 }
      ]
    };
  }, [price, ticker]);

  return (
    <div style={{ fontFamily:'system-ui, sans-serif', padding:12, maxWidth:900, margin:'0 auto' }}>
      <h2>Market Quantum Dashboard</h2>

      <section style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
        <select value={ticker} onChange={e=>setTicker(e.target.value)}>
          {TICKERS.map(t=><option key={t} value={t}>{t}</option>)}
        </select>
        <label><input type="checkbox" checked={overlays.vrp} onChange={e=>setOverlays(v=>({...v, vrp:e.target.checked}))}/> VRP</label>
        <label><input type="checkbox" checked={overlays.prescience} onChange={e=>setOverlays(v=>({...v, prescience:e.target.checked}))}/> Prescience</label>
        <label><input type="checkbox" checked={overlays.exp} onChange={e=>setOverlays(v=>({...v, exp:e.target.checked}))}/> 1-Day Expected Move</label>
        <button onClick={load} disabled={loading}>{loading ? 'Loading…' : 'Refresh'}</button>
      </section>

      <div style={{ marginTop:12 }}>
        {lineData && <Line data={lineData} options={{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'bottom' }}}} height={260} />}
      </div>

      <div style={{ marginTop:12, display:'grid', gap:12, gridTemplateColumns:'1fr 1fr' }}>
        <div style={{ padding:12, border:'1px solid #ddd', borderRadius:8 }}>
          <h4>Volatility Panel</h4>
          {vol ? (
            <ul>
              <li><b>Spot:</b> {vol.spot?.toFixed?.(2)}</li>
              <li><b>Hist Vol:</b> {(vol.histVol*100).toFixed(2)}%</li>
              <li><b>Impl Vol:</b> {(vol.implVol*100).toFixed(2)}%</li>
              {overlays.vrp && <li><b>VRP:</b> {(vol.vrp.vrp*100).toFixed(2)}% → {vol.vrp.state}</li>}
              {overlays.exp && <li><b>1-Day Move:</b> ±{vol.expectedMove.toFixed(2)}</li>}
              {overlays.prescience && <li><b>Prescience:</b> {vol.prescience.heat}</li>}
            </ul>
          ) : <em>Loading…</em>}
        </div>

        <div style={{ padding:12, border:'1px solid #ddd', borderRadius:8 }}>
          <h4>Top Gamma Levels</h4>
          {gamma?.levels?.length ? (
            <table><tbody>{gamma.levels.map((r,i)=><tr key={i}><td>{r.strike}</td><td>{r.gamma.toFixed(6)}</td></tr>)}</tbody></table>
          ) : <em>Loading…</em>}
        </div>

        <div style={{ padding:12, border:'1px solid #ddd', borderRadius:8 }}>
          <h4>Option Matrix</h4>
          {matrix?.rows?.length ? (
            <table><tbody>{matrix.rows.slice(0,12).map((r,i)=><tr key={i}><td>{r.expiry}</td><td>{r.strike}</td><td>{r.type}</td><td>{r.oi}</td><td>{(r.iv*100).toFixed(2)}%</td></tr>)}</tbody></table>
          ) : <em>Loading…</em>}
        </div>

        <div style={{ padding:12, border:'1px solid #ddd', borderRadius:8 }}>
          <h4>Crypto Gamma</h4>
          <select value={underlying} onChange={e=>setUnderlying(e.target.value)}>
            {UNDERLYINGS.map(u=><option key={u} value={u}>{u}</option>)}
          </select>
          {crypto?.rows?.length ? (
            <ul>{crypto.rows.slice(0,10).map((r,i)=><li key={i}>{r.instrument_name || 'opt'} — IV:{((r.mark_iv||0)*100).toFixed(1)}%</li>)}</ul>
          ) : <em>Loading…</em>}
        </div>

        <div style={{ padding:12, border:'1px solid #ddd', borderRadius:8 }}>
          <h4>3D IV Surface</h4>
          {surface?.grid?.length ? (
            <Plot
              data={[{ x: surface.grid.map(g=>g.strike), y: surface.grid.map(g=>g.dte), z: surface.grid.map(g=>g.iv), type:'mesh3d', colorscale:'Viridis'}]}
              layout={{ height:300, scene:{xaxis:{title:'Strike'}, yaxis:{title:'DTE'}, zaxis:{title:'IV'}} }}
            />
          ) : <em>Loading…</em>}
        </div>

        <div style={{ padding:12, border:'1px solid #ddd', borderRadius:8, textAlign:'center' }}>
          <h4>0DTE Countdown</h4>
          <p style={{ fontSize:18, fontWeight:600 }}>{timeToClose()}</p>
        </div>

        <div style={{ padding:12, border:'1px solid #ddd', borderRadius:8 }}>
          <h4>Signal Overlay</h4>
          {qscore ? (
            <ul>
              <li>Q-Score: {qscore.q.qscore}</li>
              <li>Prescience: {qscore.prescience.heat}</li>
              <li>Signal: {(qscore.q.qscore>60 && qscore.prescience.heat>50) ? '🔵 Long Bias' : (qscore.q.qscore<40 && qscore.prescience.heat<50) ? '🔴 Short Bias' : '⚪ Neutral'}</li>
            </ul>
          ) : <em>Loading…</em>}
        </div>
      </div>
    </div>
  );
}
