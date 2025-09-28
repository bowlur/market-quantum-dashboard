# 📊 Market Quantum Dashboard

This project was generated from a **smart prompt blueprint** that specified a full-stack interactive app with advanced volatility, gamma, crypto, forex, and sentiment models.

## 🔹 Prompt Blueprint (Design Spec)

> Build a **cross-platform mobile app (React Native + Node/Express backend)** called **Market Quantum Dashboard**.  
>  
> ### Core Features:
> 1. **Volatility Models**: VRP, 3D Surface, Smile, Expected Move, Term Structure, IV per OI  
> 2. **Quant/Sentiment Models**: Q-Score, Vol Control Fund, CTA Models  
> 3. **Options/Gamma Models**: Net Gamma Exposure, 0DTE Levels, Option Matrix  
> 4. **Crypto Models**: Crypto Gamma (Deribit), Crypto Quant (Kaiko, CoinGlass)  
> 5. **Forex/Futures Models**: Gamma Levels Futures, Key Levels Forex  
> 6. **Screeners & Tools**: Momentum Models, Options Screeners, Prescience Overlay  
> 7. **Quantum Visualizer & Anomaly Engine**: Heatmaps of Gamma/Delta, Entropy Spike Detection  
> 8. **Strategic Timing Dashboard**: Countdown timers, Sentiment overlays  
>  
> ### Tech Requirements:
> - **Frontend**: React (Vite) + Chart.js + Plotly  
> - **Backend**: Node.js + Express  
> - **Database**: MongoDB (future option)  
> - **APIs**: Polygon.io, Tradier, Deribit, OANDA, CoinGlass, Yahoo Finance  
> - **UI Controls**: Dropdowns, toggles, overlays, countdowns, charts  

This README preserves the **original design prompt** so you (or collaborators) always have the reference blueprint.

---

## 🚀 How to Run on Replit

1. Install dependencies (root + client):  
   ```bash
   npm run install-all
   ```

2. Build the React client:  
   ```bash
   npm run build
   ```

3. Start the server (serves API + React build):  
   ```bash
   npm start
   ```

Replit will host the app at your project URL.

---

## 🔑 Environment Variables

Set these in Replit Secrets (lock icon):

```
POLYGON_API_KEY=yourkey
TRADIER_API_KEY=yourkey
DERIBIT_CLIENT_ID=yourid
DERIBIT_CLIENT_SECRET=yoursecret
OANDA_API_KEY=yourkey
COINGLASS_API_KEY=yourkey
MONGO_URI=mongodb://mongo:27017/quantumdb   # if using Docker Compose
```

If keys are missing, the backend uses **safe mock data** so the UI never breaks.

---

## ✅ Features Implemented

- 📊 Volatility Panel (VRP, Expected Move, Prescience Heat)  
- 🟣 Gamma Levels (reaction zones)  
- 📑 Option Matrix (0DTE, IV, OI)  
- ₿ Crypto Gamma (Deribit flows)  
- 🌐 Forex Candles (OANDA or mock)  
- 🧩 3D IV Surface (Plotly mesh)  
- ⏳ 0DTE Countdown widget  
- 🔮 Signal Overlay (Q-Score + Prescience → Long/Short/Neutral)

---

## 🛠 Future Enhancements

- MongoDB caching (preferences, signals)  
- Advanced anomaly detection (entropy spikes)  
- More API integrations (CBOE DataShop, Kaiko, etc.)  
- Mobile-native build with React Native

---
