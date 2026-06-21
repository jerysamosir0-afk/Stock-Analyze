/**
 * ======================================================
 *  STOCK ANALYZER - TypeScript Port
 *  Original: stock_analyzer_clipboard_5.py (Python)
 *  Data source: IPOT Desktop App -> View Done Detail
 * ======================================================
 *  Logic ported 1:1 from Python, structure preserved
 *  so output matches the original CLI behavior.
 */

// ============================================================
// Types
// ============================================================

export interface RawTrade {
  TIME: string;
  STOCK: string;
  BRD: string;
  PRICE: number;
  QTY: number;
  BT: string;
  BC: string;
  SC: string;
  ST: string;
}

export interface Trade extends RawTrade {
  TIME_DT: Date;
  MINUTE: Date;
  HOUR: number;
}

export interface BrokerStat {
  broker: string;
  Total_Buy: number;
  Total_Sell: number;
  Buy_Val: number;
  Sell_Val: number;
  Net_Qty: number;
  Buy_VWAP: number;
  Sell_VWAP: number;
}

export interface AlgoRow {
  TIME: string;
  BROKER: string;
  TradeCount: number;
  Total_Lot: number;
  Nominal_IDR: number;
  Side: 'BUY' | 'SELL';
}

export interface BigSingleRow {
  TIME: string;
  PRICE: number;
  BROKER: string;
  TradeCount: number;
  Total_Lot: number;
  Nominal_IDR: number;
  Side: 'BUY' | 'SELL';
}

export interface IcebergRow {
  Broker: string;
  Side: 'BUY' | 'SELL';
  WIN: Date;
  TradeCount: number;
  TotalLot: number;
  StdLot: number;
  MinPrice: number;
  MaxPrice: number;
  AvgPrice: number;
  PriceRange_IDR: number;
  Nominal_IDR: number;
}

export interface PricePinningRow {
  price: number;
  qty: number;
  bar: string;
}

export interface PressureRow {
  MINUTE: Date;
  Buy: number;
  Sell: number;
  Net: number;
  Ratio: number;
  Total: number;
  arah: 'BUY' | 'SELL' | 'NEUTRAL';
}

export interface MomentumShift {
  jenis: string;
  waktu: string;
  buy_lots: number;
  sell_lots: number;
  net_roll: number;
}

export interface ConsistencyRow {
  broker: string;
  TotalLot: number;
  TradeCount: number;
  ActiveMin: number;
  StdLot: number;
  AvgPrice: number;
  AvgLotPerTrade: number;
  ActiveRatio: number;
  CV: number;
  Consistency_Score: number;
  Side: 'BUY' | 'SELL';
  Nominal_IDR: number;
  is_bandar: boolean;
}

export interface IcebergParams {
  median_price: number;
  tick_size: number;
  max_range_idr: number;
  median_trades: number;
  adaptive_min_trades: number;
  min_nominal_idr: number;
  min_std_lot: number;
}

export interface WhaleScoreComponent {
  name: string;
  value: number;
  max: number;
}

export interface AnalysisResult {
  kode_saham: string;
  summary: {
    total_rows: number;
    total_lot: number;
    total_val: number;
  };
  brokerStats: {
    top_buyers: BrokerStat[];
    top_sellers: BrokerStat[];
    max_abs_net: number;
    top_buy_vol: number;
    top_sell_vol: number;
  };
  algo: {
    buy: AlgoRow[];
    sell: AlgoRow[];
    power_buy: number;
    power_sell: number;
  };
  bigSingle: {
    buy: BigSingleRow[];
    sell: BigSingleRow[];
    power_buy: number;
    power_sell: number;
  };
  iceberg: {
    buy: IcebergRow[];
    sell: IcebergRow[];
    power_buy: number;
    power_sell: number;
    params: IcebergParams;
  };
  vwap_pinning: {
    vwap_market: number;
    pinning: PricePinningRow[];
  };
  timeWindow: {
    hour_data: { hour: number; qty: number; bar: string; max_vol: number }[];
    top_minutes: PressureRow[];
  };
  momentum: {
    shifts: MomentumShift[];
    last_shift: MomentumShift | null;
  };
  consistency: {
    buy: ConsistencyRow[];
    sell: ConsistencyRow[];
  };
  whaleScore: {
    score: number;
    label: string;
    action: string;
    color_class: string;
    bar_filled: number;
    bar_empty: number;
    components: WhaleScoreComponent[];
    power_breakdown: {
      total_buy_power: number;
      total_sell_power: number;
      power_buy_algo: number;
      power_buy_big: number;
      power_sell_algo: number;
      power_sell_big: number;
      power_iceberg_buy: number;
      power_iceberg_sell: number;
      vwap_market: number;
    };
  };
}

// ============================================================
// Helpers
// ============================================================

function floorMinute(d: Date): Date {
  const r = new Date(d);
  r.setSeconds(0, 0);
  return r;
}

function floorNMinutes(d: Date, n: number): Date {
  const r = new Date(d);
  r.setSeconds(0, 0);
  r.setMinutes(Math.floor(r.getMinutes() / n) * n);
  return r;
}

function fmtTime(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function fmtTimeSec(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function barString(ratio: number, max_blocks: number): string {
  const n = Math.min(Math.max(0, Math.floor(ratio * max_blocks)), max_blocks);
  return '█'.repeat(n);
}

function numIdr(n: number): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

function safeDiv(a: number, b: number): number {
  if (!isFinite(b) || b === 0) return 0;
  return a / b;
}

// ============================================================
// Parsing — port of parse_clipboard_to_df
// ============================================================

export function parseClipboard(text: string): RawTrade[] | null {
  const lines = text.trim().split(/\r?\n/);
  if (!lines.length) return null;

  // Find header line containing both 'Time' and 'Stock'
  let headerIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('Time') && lines[i].includes('Stock')) {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx === -1) headerIdx = -1; // try parse from start

  const dataLines = lines.slice(headerIdx + 1);
  const records: RawTrade[] = [];

  for (const raw of dataLines) {
    const line = raw.trim();
    if (!line) continue;
    const parts = line.split(/\s+/);
    if (parts.length >= 9) {
      try {
        const price = parseFloat(parts[3].replace(/,/g, ''));
        const qty = parseFloat(parts[4].replace(/,/g, ''));
        if (!isFinite(price) || !isFinite(qty)) continue;
        records.push({
          TIME: parts[0],
          STOCK: parts[1],
          BRD: parts[2],
          PRICE: price,
          QTY: qty,
          BT: parts[5],
          BC: parts[6],
          SC: parts[7],
          ST: parts[8],
        });
      } catch {
        // skip
      }
    }
  }

  if (!records.length) return null;
  return records;
}

// ============================================================
// Main analyzer — port of analisa_tape_reading
// ============================================================

export function analyze(raw: RawTrade[], kodeSaham: string): AnalysisResult | null {
  let filtered = raw;
  // Filter by stock code if STOCK column exists
  const kode = kodeSaham.trim().toUpperCase();
  if (raw.length && raw[0].STOCK) {
    filtered = raw.filter((r) => r.STOCK.toUpperCase() === kode);
    if (!filtered.length) return null;
  }

  // Build Trade objects with derived fields
  const df: Trade[] = filtered.map((r) => {
    const parts = r.TIME.split(':').map((x) => parseInt(x, 10));
    const dt = new Date();
    dt.setHours(parts[0] || 0, parts[1] || 0, parts[2] || 0, 0);
    return {
      ...r,
      TIME_DT: dt,
      MINUTE: floorMinute(dt),
      HOUR: dt.getHours(),
    };
  });

  const totalRows = df.length;
  const totalLot = df.reduce((s, r) => s + r.QTY, 0);
  const totalVal = df.reduce((s, r) => s + r.PRICE * r.QTY, 0) * 100;

  // ─── 1. BROKER SUMMARY ───────────────────────────────────────
  const buyQtyByBroker = new Map<string, number>();
  const sellQtyByBroker = new Map<string, number>();
  const buyValByBroker = new Map<string, number>();
  const sellValByBroker = new Map<string, number>();

  for (const r of df) {
    buyQtyByBroker.set(r.BC, (buyQtyByBroker.get(r.BC) || 0) + r.QTY);
    sellQtyByBroker.set(r.SC, (sellQtyByBroker.get(r.SC) || 0) + r.QTY);
    buyValByBroker.set(r.BC, (buyValByBroker.get(r.BC) || 0) + r.PRICE * r.QTY);
    sellValByBroker.set(r.SC, (sellValByBroker.get(r.SC) || 0) + r.PRICE * r.QTY);
  }

  const allBrokers = new Set<string>([
    ...buyQtyByBroker.keys(),
    ...sellQtyByBroker.keys(),
  ]);
  const allStats: BrokerStat[] = Array.from(allBrokers).map((b) => {
    const Total_Buy = buyQtyByBroker.get(b) || 0;
    const Total_Sell = sellQtyByBroker.get(b) || 0;
    const Buy_Val = buyValByBroker.get(b) || 0;
    const Sell_Val = sellValByBroker.get(b) || 0;
    return {
      broker: b,
      Total_Buy,
      Total_Sell,
      Buy_Val,
      Sell_Val,
      Net_Qty: Total_Buy - Total_Sell,
      Buy_VWAP: safeDiv(Buy_Val, Total_Buy),
      Sell_VWAP: safeDiv(Sell_Val, Total_Sell),
    };
  });

  const sortedByNetDesc = [...allStats].sort((a, b) => b.Net_Qty - a.Net_Qty);
  const topBuyers = sortedByNetDesc.slice(0, 5);
  const topSellers = [...allStats].sort((a, b) => a.Net_Qty - b.Net_Qty).slice(0, 5);
  const maxAbsNet = allStats.reduce(
    (m, s) => Math.max(m, Math.abs(s.Net_Qty)),
    1
  );
  const topBuyVol = topBuyers.reduce((s, r) => s + r.Net_Qty, 0);
  const topSellVol = Math.abs(topSellers.reduce((s, r) => s + r.Net_Qty, 0));

  // ─── 2. ALGO / HFT DETECTION ─────────────────────────────────
  function detectAlgo(brokerCol: 'BC' | 'SC', side: 'BUY' | 'SELL'): AlgoRow[] {
    const grp = new Map<string, { TradeCount: number; Total_Lot: number }>();
    for (const r of df) {
      const key = `${r.TIME}|${r.PRICE}|${r[brokerCol]}`;
      const cur = grp.get(key) || { TradeCount: 0, Total_Lot: 0 };
      cur.TradeCount += 1;
      cur.Total_Lot += r.QTY;
      grp.set(key, cur);
    }
    const out: AlgoRow[] = [];
    for (const [key, v] of grp) {
      if (v.TradeCount > 5) {
        const [time, , broker] = key.split('|');
        const price = parseFloat(key.split('|')[1]);
        out.push({
          TIME: time,
          BROKER: broker,
          TradeCount: v.TradeCount,
          Total_Lot: v.Total_Lot,
          Nominal_IDR: price * v.Total_Lot * 100,
          Side: side,
        });
      }
    }
    return out.sort((a, b) => b.Nominal_IDR - a.Nominal_IDR);
  }

  const algoBuy = detectAlgo('BC', 'BUY');
  const algoSell = detectAlgo('SC', 'SELL');
  const powerBuy = algoBuy.reduce((s, r) => s + r.Nominal_IDR, 0);
  const powerSell = algoSell.reduce((s, r) => s + r.Nominal_IDR, 0);

  // ─── 2b. BIG SINGLE TRADE ────────────────────────────────────
  function detectBigSingle(
    brokerCol: 'BC' | 'SC',
    side: 'BUY' | 'SELL'
  ): BigSingleRow[] {
    const grp = new Map<string, { TradeCount: number; Total_Lot: number }>();
    for (const r of df) {
      const key = `${r.TIME}|${r.PRICE}|${r[brokerCol]}`;
      const cur = grp.get(key) || { TradeCount: 0, Total_Lot: 0 };
      cur.TradeCount += 1;
      cur.Total_Lot += r.QTY;
      grp.set(key, cur);
    }
    const out: BigSingleRow[] = [];
    for (const [key, v] of grp) {
      if (v.TradeCount === 1) {
        const [time, priceStr, broker] = key.split('|');
        const price = parseFloat(priceStr);
        out.push({
          TIME: time,
          PRICE: price,
          BROKER: broker,
          TradeCount: v.TradeCount,
          Total_Lot: v.Total_Lot,
          Nominal_IDR: price * v.Total_Lot * 100,
          Side: side,
        });
      }
    }
    return out.sort((a, b) => b.Nominal_IDR - a.Nominal_IDR);
  }

  const bigBuy = detectBigSingle('BC', 'BUY');
  const bigSell = detectBigSingle('SC', 'SELL');
  const powerBigBuy = bigBuy.reduce((s, r) => s + r.Nominal_IDR, 0);
  const powerBigSell = bigSell.reduce((s, r) => s + r.Nominal_IDR, 0);

  // ─── 2c. ICEBERG ORDER DETECTION ─────────────────────────────
  const windowMinutes = 5;
  const priceRangeTicks = 3;
  const minTradeRatio = 0.3;
  const minNominalIdr = 200_000_000;
  const minStdLot = 5;

  // tick size from median price
  const sortedPrices = df.map((r) => r.PRICE).sort((a, b) => a - b);
  const avgPrice = sortedPrices.length
    ? sortedPrices[Math.floor(sortedPrices.length / 2)]
    : 0;
  let tickSize = 25;
  if (avgPrice < 200) tickSize = 1;
  else if (avgPrice < 500) tickSize = 2;
  else if (avgPrice < 2000) tickSize = 5;
  else if (avgPrice < 5000) tickSize = 10;
  else tickSize = 25;
  const maxPriceRangeIdr = tickSize * priceRangeTicks;

  // adaptive min trades from median broker activity per window
  const winBrokerCounts = new Map<string, number>();
  for (const r of df) {
    const win = floorNMinutes(r.TIME_DT, windowMinutes).getTime();
    const key = `${r.BC}|${win}`;
    winBrokerCounts.set(key, (winBrokerCounts.get(key) || 0) + 1);
  }
  const cntArr = Array.from(winBrokerCounts.values()).sort((a, b) => a - b);
  const medianTrades = cntArr.length
    ? cntArr[Math.floor(cntArr.length / 2)]
    : 8;
  const adaptiveMinTrades = Math.max(4, Math.floor(medianTrades * minTradeRatio));

  function detectIceberg(
    brokerCol: 'BC' | 'SC',
    side: 'BUY' | 'SELL'
  ): IcebergRow[] {
    const brokersSet = new Set(df.map((r) => r[brokerCol]));
    const results: IcebergRow[] = [];
    for (const broker of brokersSet) {
      const rows = df
        .filter((r) => r[brokerCol] === broker)
        .sort((a, b) => a.TIME_DT.getTime() - b.TIME_DT.getTime());
      const grpByWin = new Map<
        number,
        { lots: number[]; prices: number[]; trades: number }
      >();
      for (const r of rows) {
        const win = floorNMinutes(r.TIME_DT, windowMinutes).getTime();
        const cur = grpByWin.get(win) || { lots: [], prices: [], trades: 0 };
        cur.lots.push(r.QTY);
        cur.prices.push(r.PRICE);
        cur.trades += 1;
        grpByWin.set(win, cur);
      }
      for (const [winMs, v] of grpByWin) {
        const winDate = new Date(winMs);
        const TradeCount = v.trades;
        const TotalLot = v.lots.reduce((s, x) => s + x, 0);
        const StdLot = stdDev(v.lots);
        const MinPrice = Math.min(...v.prices);
        const MaxPrice = Math.max(...v.prices);
        const AvgPrice =
          v.prices.reduce((s, x) => s + x, 0) / v.prices.length;
        const PriceRange_IDR = MaxPrice - MinPrice;
        const Nominal_IDR = AvgPrice * TotalLot * 100;
        if (
          TradeCount >= adaptiveMinTrades &&
          StdLot >= minStdLot &&
          PriceRange_IDR <= maxPriceRangeIdr &&
          Nominal_IDR >= minNominalIdr
        ) {
          results.push({
            Broker: broker,
            Side: side,
            WIN: winDate,
            TradeCount,
            TotalLot,
            StdLot,
            MinPrice,
            MaxPrice,
            AvgPrice,
            PriceRange_IDR,
            Nominal_IDR,
          });
        }
      }
    }
    return results.sort((a, b) => b.Nominal_IDR - a.Nominal_IDR);
  }

  const icebergBuy = detectIceberg('BC', 'BUY');
  const icebergSell = detectIceberg('SC', 'SELL');
  const powerIcebergBuy = icebergBuy.reduce((s, r) => s + r.Nominal_IDR, 0);
  const powerIcebergSell = icebergSell.reduce((s, r) => s + r.Nominal_IDR, 0);

  const icebergParams: IcebergParams = {
    median_price: avgPrice,
    tick_size: tickSize,
    max_range_idr: tickSize * 3,
    median_trades: medianTrades,
    adaptive_min_trades: adaptiveMinTrades,
    min_nominal_idr: minNominalIdr,
    min_std_lot: minStdLot,
  };

  // ─── 3. PRICE PINNING & VWAP ─────────────────────────────────
  const totalQty = df.reduce((s, r) => s + r.QTY, 0);
  const totalPxQty = df.reduce((s, r) => s + r.PRICE * r.QTY, 0);
  const vwapMarket = safeDiv(totalPxQty, totalQty);
  const qtyByPrice = new Map<number, number>();
  for (const r of df) {
    qtyByPrice.set(r.PRICE, (qtyByPrice.get(r.PRICE) || 0) + r.QTY);
  }
  const pinningSorted = Array.from(qtyByPrice.entries()).sort(
    (a, b) => b[1] - a[1]
  );
  const pinningTop = pinningSorted.slice(0, 5);
  const pinningMax = pinningTop.length ? pinningTop[0][1] : 1;
  const pinning: PricePinningRow[] = pinningTop.map(([price, qty]) => ({
    price,
    qty,
    bar: barString(qty / pinningMax, 25),
  }));

  // ─── 4. TIME WINDOW & BUY/SELL PRESSURE PER MINUTE ───────────
  const qtyByHour = new Map<number, number>();
  for (const r of df) {
    qtyByHour.set(r.HOUR, (qtyByHour.get(r.HOUR) || 0) + r.QTY);
  }
  const maxVol = Math.max(...qtyByHour.values(), 1);
  const hourData = Array.from(qtyByHour.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([hour, qty]) => ({
      hour,
      qty,
      bar: barString(qty / maxVol, 30),
      max_vol: maxVol,
    }));

  // buy/sell per minute
  const buyByMinute = new Map<number, number>();
  const sellByMinute = new Map<number, number>();
  for (const r of df) {
    const m = r.MINUTE.getTime();
    buyByMinute.set(m, (buyByMinute.get(m) || 0) + r.QTY);
    sellByMinute.set(m, (sellByMinute.get(m) || 0) + r.QTY);
  }
  const allMinutes = Array.from(
    new Set([...buyByMinute.keys(), ...sellByMinute.keys()])
  ).sort((a, b) => a - b);
  const pressureAll: PressureRow[] = allMinutes.map((m) => {
    const b = buyByMinute.get(m) || 0;
    const s = sellByMinute.get(m) || 0;
    const net = b - s;
    const ratio = s > 0 ? b / s : Infinity;
    const total = b + s;
    let arah: PressureRow['arah'] = 'NEUTRAL';
    if (net > total * 0.1) arah = 'BUY';
    else if (net < -total * 0.1) arah = 'SELL';
    return {
      MINUTE: new Date(m),
      Buy: b,
      Sell: s,
      Net: net,
      Ratio: ratio,
      Total: total,
      arah,
    };
  });

  const topMinutes = [...pressureAll]
    .sort((a, b) => b.Total - a.Total)
    .slice(0, 20)
    .sort((a, b) => a.MINUTE.getTime() - b.MINUTE.getTime());

  // ─── 4b. MOMENTUM SHIFT DETECTION ────────────────────────────
  const shifts: MomentumShift[] = [];
  if (pressureAll.length >= 3) {
    const sorted = [...pressureAll].sort(
      (a, b) => a.MINUTE.getTime() - b.MINUTE.getTime()
    );
    const netRoll3: number[] = [];
    for (let i = 0; i < sorted.length; i++) {
      const start = Math.max(0, i - 2);
      const slice = sorted.slice(start, i + 1);
      const avg = slice.reduce((s, x) => s + x.Net, 0) / slice.length;
      netRoll3.push(avg);
    }
    for (let i = 1; i < sorted.length; i++) {
      const prev = netRoll3[i - 1];
      const curr = netRoll3[i];
      const waktu = fmtTime(sorted[i].MINUTE);
      if (prev < 0 && curr > 0) {
        shifts.push({
          jenis: '🚀 SELL→BUY',
          waktu,
          buy_lots: Math.floor(sorted[i].Buy),
          sell_lots: Math.floor(sorted[i].Sell),
          net_roll: curr,
        });
      } else if (prev > 0 && curr < 0) {
        shifts.push({
          jenis: '💥 BUY→SELL',
          waktu,
          buy_lots: Math.floor(sorted[i].Buy),
          sell_lots: Math.floor(sorted[i].Sell),
          net_roll: curr,
        });
      }
    }
  }
  const lastShift = shifts.length ? shifts[shifts.length - 1] : null;

  // ─── 5. BROKER CONSISTENCY SCORE ─────────────────────────────
  const totalMinutesAll = new Set(df.map((r) => r.MINUTE.getTime())).size;

  function brokerConsistency(
    brokerCol: 'BC' | 'SC',
    side: 'BUY' | 'SELL'
  ): ConsistencyRow[] {
    const brokersSet = new Set(df.map((r) => r[brokerCol]));
    const rows: ConsistencyRow[] = [];
    for (const broker of brokersSet) {
      const trades = df.filter((r) => r[brokerCol] === broker);
      const TotalLot = trades.reduce((s, r) => s + r.QTY, 0);
      const TradeCount = trades.length;
      const activeMinSet = new Set(trades.map((r) => r.MINUTE.getTime()));
      const ActiveMin = activeMinSet.size;
      const lots = trades.map((r) => r.QTY);
      const StdLot = stdDev(lots);
      const AvgPrice =
        trades.reduce((s, r) => s + r.PRICE, 0) / (TradeCount || 1);
      const AvgLotPerTrade = safeDiv(TotalLot, TradeCount);
      const ActiveRatio = ActiveMin / Math.max(totalMinutesAll, 1);
      const CV = safeDiv(StdLot, AvgLotPerTrade);
      const maxLotGlobal = Math.max(
        ...Array.from(brokersSet).map((b) =>
          df.filter((r) => r[brokerCol] === b).reduce((s, r) => s + r.QTY, 0)
        ),
        1
      );
      const Consistency_Score = Math.round(
        (ActiveRatio * 50 +
          (1 - Math.min(Math.max(CV, 0), 1)) * 30 +
          (TotalLot / maxLotGlobal) * 20) *
          10
      ) / 10;
      rows.push({
        broker,
        TotalLot,
        TradeCount,
        ActiveMin,
        StdLot,
        AvgPrice,
        AvgLotPerTrade,
        ActiveRatio,
        CV,
        Consistency_Score,
        Side: side,
        Nominal_IDR: AvgPrice * TotalLot * 100,
        is_bandar: Consistency_Score >= 60,
      });
    }
    return rows.sort((a, b) => b.Consistency_Score - a.Consistency_Score);
  }

  const consistBuy = brokerConsistency('BC', 'BUY');
  const consistSell = brokerConsistency('SC', 'SELL');

  // ─── 6. WHALE SCORE & KESIMPULAN ─────────────────────────────
  const totalBuyPower = powerBuy + powerBigBuy;
  const totalSellPower = powerSell + powerBigSell;
  const totalPower = totalBuyPower + totalSellPower;
  const netPowerRatio =
    totalPower > 0 ? (totalBuyPower - totalSellPower) / totalPower : 0;
  const comp1 = ((netPowerRatio + 1) / 2) * 35;

  const brokerRatio =
    topBuyVol + topSellVol > 0
      ? (topBuyVol - topSellVol) / (topBuyVol + topSellVol)
      : 0;
  const comp2 = ((brokerRatio + 1) / 2) * 25;

  const iceBuyCount = icebergBuy.length;
  const iceSellCount = icebergSell.length;
  const iceCountRatio =
    iceBuyCount + iceSellCount > 0
      ? iceBuyCount / (iceBuyCount + iceSellCount)
      : 0.5;
  const iceTotalPower = powerIcebergBuy + powerIcebergSell;
  const icePowerRatio = iceTotalPower > 0 ? powerIcebergBuy / iceTotalPower : 0.5;
  const iceScore = iceCountRatio * 0.5 + icePowerRatio * 0.5;
  const comp3 = iceScore * 20;

  let comp4 = 5.0;
  if (pressureAll.length >= 3) {
    const sorted2 = [...pressureAll].sort(
      (a, b) => a.MINUTE.getTime() - b.MINUTE.getTime()
    );
    if (sorted2.length >= 2) {
      const lastNet = sorted2[sorted2.length - 1].Net;
      if (lastNet > 0) comp4 = 10.0;
      else if (lastNet < 0) comp4 = 0.0;
    }
  }

  const topBuyConsist = consistBuy.length ? consistBuy[0].Consistency_Score : 50;
  const topSellConsist = consistSell.length ? consistSell[0].Consistency_Score : 50;
  const consistRatio =
    topBuyConsist + topSellConsist > 0
      ? topBuyConsist / (topBuyConsist + topSellConsist)
      : 0.5;
  const comp5 = consistRatio * 10;

  let whaleScore = Math.round((comp1 + comp2 + comp3 + comp4 + comp5) * 10) / 10;
  whaleScore = Math.max(0, Math.min(100, whaleScore));

  const barFilled = Math.floor(whaleScore / 5); // 0..20
  const barEmpty = 20 - barFilled;

  let label = '';
  let action = '';
  let colorClass = '';
  if (whaleScore >= 75) {
    label = '🐳 WHALE BUY SANGAT KUAT';
    action = 'MASUK';
    colorClass = 'text-emerald-600';
  } else if (whaleScore >= 60) {
    label = '📈 AKUMULASI DOMINAN';
    action = 'PERTIMBANGKAN ENTRY';
    colorClass = 'text-green-600';
  } else if (whaleScore >= 45) {
    label = '⚖️ NETRAL / MIXED';
    action = 'WAIT & SEE';
    colorClass = 'text-amber-600';
  } else if (whaleScore >= 30) {
    label = '⚠️ DISTRIBUSI DOMINAN';
    action = 'HATI-HATI';
    colorClass = 'text-orange-600';
  } else {
    label = '🔴 WHALE SELL / DISTRIBUSI KUAT';
    action = 'HINDARI / KELUAR';
    colorClass = 'text-red-600';
  }

  return {
    kode_saham: kode,
    summary: { total_rows: totalRows, total_lot: totalLot, total_val: totalVal },
    brokerStats: {
      top_buyers: topBuyers,
      top_sellers: topSellers,
      max_abs_net: maxAbsNet,
      top_buy_vol: topBuyVol,
      top_sell_vol: topSellVol,
    },
    algo: {
      buy: algoBuy.slice(0, 20),
      sell: algoSell.slice(0, 20),
      power_buy: powerBuy,
      power_sell: powerSell,
    },
    bigSingle: {
      buy: bigBuy.slice(0, 20),
      sell: bigSell.slice(0, 20),
      power_buy: powerBigBuy,
      power_sell: powerBigSell,
    },
    iceberg: {
      buy: icebergBuy.slice(0, 15),
      sell: icebergSell.slice(0, 15),
      power_buy: powerIcebergBuy,
      power_sell: powerIcebergSell,
      params: icebergParams,
    },
    vwap_pinning: { vwap_market: vwapMarket, pinning },
    timeWindow: { hour_data: hourData, top_minutes: topMinutes },
    momentum: { shifts, last_shift: lastShift },
    consistency: { buy: consistBuy.slice(0, 10), sell: consistSell.slice(0, 10) },
    whaleScore: {
      score: whaleScore,
      label,
      action,
      color_class: colorClass,
      bar_filled: barFilled,
      bar_empty: barEmpty,
      components: [
        { name: 'Net Power (Algo + Big Single)', value: round1(comp1), max: 35 },
        { name: 'Net Broker Volume', value: round1(comp2), max: 25 },
        { name: 'Iceberg Buy Dominance', value: round1(comp3), max: 20 },
        {
          name: 'Momentum Shift (menit terakhir)',
          value: round1(comp4),
          max: 10,
        },
        {
          name: 'Broker Consistency Buy vs Sell',
          value: round1(comp5),
          max: 10,
        },
      ],
      power_breakdown: {
        total_buy_power: totalBuyPower,
        total_sell_power: totalSellPower,
        power_buy_algo: powerBuy,
        power_buy_big: powerBigBuy,
        power_sell_algo: powerSell,
        power_sell_big: powerBigSell,
        power_iceberg_buy: powerIcebergBuy,
        power_iceberg_sell: powerIcebergSell,
        vwap_market: vwapMarket,
      },
    },
  };
}

function stdDev(arr: number[]): number {
  if (arr.length < 2) return 0;
  const mean = arr.reduce((s, x) => s + x, 0) / arr.length;
  const variance =
    arr.reduce((s, x) => s + (x - mean) * (x - mean), 0) / arr.length;
  return Math.sqrt(variance);
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

// ============================================================
// Sample data — for demo/testing
// ============================================================

export const SAMPLE_DATA = `Time Stock Brd Price Qty BT BC SC ST
09:00:12 BBCA RG 9750 500 BU BI YU YU
09:00:15 BBCA RG 9750 200 BU BI YU YU
09:00:18 BBCA RG 9750 350 BU BI YU YU
09:00:21 BBCA RG 9750 800 BU BI YU YU
09:00:25 BBCA RG 9750 120 BU BI YU YU
09:00:28 BBCA RG 9750 600 BU BI YU YU
09:00:35 BBCA RG 9760 1500 BU PD YU YU
09:01:02 BBCA RG 9750 50 BU YU BI BI
09:01:05 BBCA RG 9750 80 BU YU BI BI
09:01:08 BBCA RG 9750 100 BU YU BI BI
09:02:10 BBCA RG 9760 2500 BU PD YU YU
09:05:30 BBCA RG 9770 5000 BU PD YU YU
09:08:15 BBCA RG 9760 800 BU YU BI BI
09:10:00 BBCA RG 9775 10000 BU PD YU YU
09:12:00 BBCA RG 9775 15000 BU PD YU YU
09:15:00 BBCA RG 9780 200 BU YU BI BI
09:15:02 BBCA RG 9780 100 BU YU BI BI
09:15:04 BBCA RG 9780 150 BU YU BI BI
09:15:06 BBCA RG 9780 80 BU YU BI BI
09:15:08 BBCA RG 9780 120 BU YU BI BI
09:20:00 BBCA RG 9790 12000 BU PD YU YU
09:25:00 BBCA RG 9790 8000 BU PD YU YU
09:30:00 BBCA RG 9800 600 BU YU BI BI
09:35:00 BBCA RG 9800 7500 BU PD YU YU
09:40:00 BBCA RG 9800 9000 BU PD YU YU
09:45:00 BBCA RG 9810 300 BU YU BI BI
09:50:00 BBCA RG 9810 11000 BU PD YU YU
10:00:00 BBCA RG 9820 10000 BU PD YU YU
10:05:00 BBCA RG 9820 8500 BU PD YU YU
10:10:00 BBCA RG 9825 200 BU YU BI BI
10:15:00 BBCA RG 9825 12500 BU PD YU YU
10:30:00 BBCA RG 9830 50 BU YU BI BI
10:35:00 BBCA RG 9830 9500 BU PD YU YU
11:00:00 BBCA RG 9840 7000 BU PD YU YU
11:15:00 BBCA RG 9840 400 BU YU BI BI
11:30:00 BBCA RG 9845 6500 BU PD YU YU
13:00:00 BBCA RG 9850 5500 BU PD YU YU
13:15:00 BBCA RG 9850 250 BU YU BI BI
13:30:00 BBCA RG 9855 4500 BU PD YU YU
14:00:00 BBCA RG 9860 3500 BU PD YU YU
14:15:00 BBCA RG 9860 1000 BU YU BI BI
14:30:00 BBCA RG 9865 2500 BU PD YU YU
14:45:00 BBCA RG 9870 1800 BU PD YU YU
14:50:00 BBCA RG 9870 800 BU YU BI BI
14:55:00 BBCA RG 9875 1200 BU PD YU YU
14:58:00 BBCA RG 9875 1500 BU PD YU YU
15:00:00 BBCA RG 9880 900 BU YU BI BI
15:05:00 BBCA RG 9880 600 BU YU BI BI
15:10:00 BBCA RG 9885 1500 BU PD YU YU
15:15:00 BBCA RG 9885 1100 BU PD YU YU`;
