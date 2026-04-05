export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  async function fetchJSON(url) {
    const r = await fetch(url, {
      headers: { 'User-Agent': 'BTC-Predictor/1.0' },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status} from ${url}`);
    return r.json();
  }

  try {
    const [ticker, candles, funding, fng] = await Promise.all([
      fetchJSON('https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT'),
      fetchJSON('https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1h&limit=60'),
      fetchJSON('https://fapi.binance.com/fapi/v1/fundingRate?symbol=BTCUSDT&limit=1'),
      fetchJSON('https://api.alternative.me/fng/?limit=1'),
    ]);

    res.status(200).json({
      price:       ticker.price,
      candles:     candles.map(c => [c[0], c[1], c[2], c[3], c[4], c[5]]),
      fundingRate: funding[0]?.fundingRate ?? '0',
      fng: {
        value:          parseInt(fng.data[0].value),
        classification: fng.data[0].value_classification,
      },
      timestamp: Date.now(),
    });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
}
