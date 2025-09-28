import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { existsSync } from 'fs';

import { getOptionsChain, getImpliedVolSurface } from './services/polygon.js';
import { getOIIV } from './services/tradier.js';
import { getCryptoOptionsSummary } from './services/deribit.js';
import { getForexCandles } from './services/oanda.js';
import { getFuturesPremium } from './services/coinglass.js';
import { getDailyPrices } from './services/yahoo.js';
import { realizedVol } from './utils/math.js';
import { computeVRP, computeQScore, buildPrescience, computeExpectedMove, computeNetGammaLevels, computeMomentum } from './services/models.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('tiny'));

app.get('/api/health', (req,res)=>res.json({ ok:true, at:new Date().toISOString() }));

// Volatility endpoint
app.get('/api/volatility/:ticker', async (req,res)=>{
  try{
    const { ticker } = req.params;
    const series = await getDailyPrices(ticker, 80);
    const closes = series.map(s=>s.c);
    const returns = closes.slice(1).map((c,i)=> (c - closes[i]) / closes[i]);
    const histVol = realizedVol(returns);
    const chain = await getOptionsChain(ticker);
    const spot = closes.at(-1) || 400;
    const avgIV = (chain.options?.reduce((s,o)=>s+(o.iv||0),0)/(chain.options?.length||1)) || 0.2;
    const vrp = computeVRP({ spot, histVol, implVol: avgIV });
    const expMove = computeExpectedMove({ spot, iv: avgIV });
    const termSlope = 0.1;  
    const skewAbs    = 0.05; 
    const prescience = buildPrescience({ vrp: vrp.vrp, termSlope, skewAbs });
    res.json({ spot, histVol, implVol: avgIV, vrp, expectedMove: expMove, prescience });
  }catch(e){ res.status(500).json({ error: e.message }); }
});

// Gamma
app.get('/api/gamma/:ticker', async (req,res)=>{
  try{
    const { ticker } = req.params;
    const chain = await getOptionsChain(ticker);
    const levels = computeNetGammaLevels(chain);
    res.json({ ticker, levels, asOf: chain.asOf });
  }catch(e){ res.status(500).json({ error: e.message }); }
});

// Option Matrix
app.get('/api/option-matrix/:ticker', async (req,res)=>{
  try{
    const { ticker } = req.params;
    const data = await getOIIV(ticker);
    res.json(data);
  }catch(e){ res.status(500).json({ error: e.message }); }
});

// Crypto
app.get('/api/crypto/gamma/:underlying', async (req,res)=>{
  try{
    const { underlying } = req.params;
    const rows = await getCryptoOptionsSummary(underlying.toUpperCase());
    res.json({ underlying, rows });
  }catch(e){ res.status(500).json({ error: e.message }); }
});

// Forex
app.get('/api/forex/:pair', async (req,res)=>{
  try{
    const { pair } = req.params;
    const rows = await getForexCandles(pair);
    res.json({ pair, rows });
  }catch(e){ res.status(500).json({ error: e.message }); }
});

// IV Surface
app.get('/api/iv-surface/:ticker', async (req,res)=>{
  try{
    const { ticker } = req.params;
    const surf = await getImpliedVolSurface(ticker);
    res.json(surf);
  }catch(e){ res.status(500).json({ error: e.message }); }
});

// Q-Score + Prescience
app.get('/api/qscore/:ticker', async (req,res)=>{
  try{
    const { ticker } = req.params;
    const series = await getDailyPrices(ticker, 120);
    const momentum = computeMomentum(series, 20);
    const seasonality = 0.5; 
    const volFactor = 0.2;   
    const optionsActivity = 0.5; 
    const q = computeQScore({ momentum, seasonality, volFactor, optionsActivity });
    const chain = await getOptionsChain(ticker);
    const avgIV = (chain.options?.reduce((s,o)=>s+(o.iv||0),0)/(chain.options?.length||1)) || 0.2;
    const prescience = buildPrescience({ vrp: avgIV-0.2, termSlope:0.1, skewAbs:0.05 });
    res.json({ ticker, q, prescience });
  }catch(e){ res.status(500).json({ error: e.message }); }
});

// Serve React build in production
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
if (existsSync(path.join(__dirname, 'client', 'dist'))) {
  app.use(express.static(path.join(__dirname, 'client', 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log(`API + UI running on :${PORT}`));
