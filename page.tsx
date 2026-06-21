'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { AnalysisResult } from '@/lib/stock-analyzer';
import { WhaleScoreCard } from './whale-score-card';
import { numIdr, fmtMinute } from './formatters';

interface Props {
  result: AnalysisResult;
}

export function ResultsDashboard({ result }: Props) {
  return (
    <div className="space-y-4">
      <WhaleScoreCard result={result} />

      <Accordion type="multiple" defaultValue={['sec-1']} className="space-y-3">
        {/* 1. Broker Summary */}
        <SectionCard
          value="sec-1"
          title="1. Identifikasi Broker (Bandarmologi)"
          description="Top 5 NET BUY (akumulator) & Top 5 NET SELL (distributor)"
        >
          <div className="grid md:grid-cols-2 gap-4">
            <BrokerList
              title="🟢 Top 5 NET BUY (Akumulator)"
              stats={result.brokerStats.top_buyers}
              maxAbsNet={result.brokerStats.max_abs_net}
              isBuy
            />
            <BrokerList
              title="🔴 Top 5 NET SELL (Distributor)"
              stats={result.brokerStats.top_sellers}
              maxAbsNet={result.brokerStats.max_abs_net}
              isBuy={false}
            />
          </div>
        </SectionCard>

        {/* 2. Algo / HFT */}
        <SectionCard
          value="sec-2"
          title="2. Algo Trading (Robot HFT)"
          description="Transaksi berulang (>5 hit) di waktu & harga yang sama"
        >
          <div className="grid md:grid-cols-2 gap-3 mb-3">
            <PowerCard
              label="⚡ Power Algo BUY (HAKA)"
              value={result.algo.power_buy}
              color="emerald"
            />
            <PowerCard
              label="⚡ Power Algo SELL (HAKI)"
              value={result.algo.power_sell}
              color="red"
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <AlgoTable title="📈 Algo Buy (Top 20)" rows={result.algo.buy} />
            <AlgoTable title="📉 Algo Sell (Top 20)" rows={result.algo.sell} />
          </div>
        </SectionCard>

        {/* 2b. Big Single */}
        <SectionCard
          value="sec-2b"
          title="2b. Big Single Trade (Whale — 1x Hit Besar)"
          description="Transaksi tunggal tanpa pecah, volume/nilai jumbo"
        >
          <div className="grid md:grid-cols-2 gap-3 mb-3">
            <PowerCard
              label="⚡ Total Nilai Big Single BUY"
              value={result.bigSingle.power_buy}
              color="emerald"
            />
            <PowerCard
              label="⚡ Total Nilai Big Single SELL"
              value={result.bigSingle.power_sell}
              color="red"
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <BigSingleTable
              title="🟢 Top 20 Big Single BUY"
              rows={result.bigSingle.buy}
            />
            <BigSingleTable
              title="🔴 Top 20 Big Single SELL"
              rows={result.bigSingle.sell}
            />
          </div>
        </SectionCard>

        {/* 2c. Iceberg */}
        <SectionCard
          value="sec-2c"
          title="2c. Iceberg Order Detection"
          description="Whale yang pecah lot bervariasi di rentang harga sempit"
        >
          <IcebergParamsCard params={result.iceberg.params} />
          <div className="grid md:grid-cols-2 gap-3 mb-3 mt-3">
            <PowerCard
              label="🧊 Power Iceberg BUY"
              value={result.iceberg.power_buy}
              color="cyan"
            />
            <PowerCard
              label="🧊 Power Iceberg SELL"
              value={result.iceberg.power_sell}
              color="purple"
            />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <IcebergTable title="🟢 Top 15 Iceberg BUY" rows={result.iceberg.buy} />
            <IcebergTable title="🔴 Top 15 Iceberg SELL" rows={result.iceberg.sell} />
          </div>
        </SectionCard>

        {/* 3. Price Pinning & VWAP */}
        <SectionCard
          value="sec-3"
          title="3. Price Pinning & VWAP Market"
          description="VWAP pasar dan tembok volume (harga dengan volume terbesar)"
        >
          <div className="mb-3 p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">
              📍 VWAP Market:
            </span>{' '}
            <span className="text-lg font-bold">
              Rp {numIdr(result.vwap_pinning.vwap_market)}
            </span>
          </div>
          <div className="space-y-2">
            <div className="text-sm font-semibold">
              🧱 Tembok Volume (Top 5)
            </div>
            {result.vwap_pinning.pinning.map((p, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <div className="w-28 font-mono">Rp {numIdr(p.price)}</div>
                <div className="flex-1 flex gap-px">
                  {Array.from({ length: 25 }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-4 flex-1 ${
                        idx < p.bar.length ? 'bg-emerald-500' : 'bg-muted'
                      }`}
                    />
                  ))}
                </div>
                <div className="w-32 text-right tabular-nums">
                  {Math.floor(p.qty).toLocaleString()} Lot
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* 4. Time Window */}
        <SectionCard
          value="sec-4"
          title="4. Time Window & Buy/Sell Pressure per Menit"
          description="Volume per jam & top 20 menit terpanas dengan arah tekanan"
        >
          <div className="mb-4">
            <div className="text-sm font-semibold mb-2">⏰ Volume per Jam</div>
            <div className="space-y-1">
              {result.timeWindow.hour_data.map((h) => (
                <div key={h.hour} className="flex items-center gap-2 text-sm">
                  <div className="w-20 font-mono">Jam {String(h.hour).padStart(2, '0')}:00</div>
                  <div className="flex-1 flex gap-px">
                    {Array.from({ length: 30 }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-4 flex-1 ${
                          idx < h.bar.length ? 'bg-blue-500' : 'bg-muted'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="w-32 text-right tabular-nums">
                    {Math.floor(h.qty).toLocaleString()} Lot
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-sm font-semibold mb-2">
            📊 Buy/Sell Pressure per Menit (Top 20 menit terpanas)
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead className="text-right">Buy Lot</TableHead>
                  <TableHead className="text-right">Sell Lot</TableHead>
                  <TableHead className="text-right">Net</TableHead>
                  <TableHead className="text-right">Ratio</TableHead>
                  <TableHead>Arah</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.timeWindow.top_minutes.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-mono">
                      {fmtMinute(r.MINUTE)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-emerald-600">
                      {Math.floor(r.Buy).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-red-600">
                      {Math.floor(r.Sell).toLocaleString()}
                    </TableCell>
                    <TableCell
                      className={`text-right tabular-nums font-semibold ${
                        r.Net >= 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {Math.floor(r.Net).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {isFinite(r.Ratio) ? r.Ratio.toFixed(2) : 'INF'}
                    </TableCell>
                    <TableCell>
                      {r.arah === 'BUY' && (
                        <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                          🟢 BUY dominant
                        </Badge>
                      )}
                      {r.arah === 'SELL' && (
                        <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
                          🔴 SELL dominant
                        </Badge>
                      )}
                      {r.arah === 'NEUTRAL' && (
                        <Badge variant="secondary">⚖️ Seimbang</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </SectionCard>

        {/* 4b. Momentum Shift */}
        <SectionCard
          value="sec-4b"
          title="4b. Momentum Shift Detection"
          description="Deteksi kapan market berbalik arah — timing entry/exit"
        >
          {result.momentum.shifts.length === 0 ? (
            <div className="text-sm text-muted-foreground p-3 rounded bg-muted/50">
              Tidak ada momentum shift terdeteksi (market konsisten satu arah).
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Jenis Shift</TableHead>
                    <TableHead>Waktu</TableHead>
                    <TableHead className="text-right">Buy Lot</TableHead>
                    <TableHead className="text-right">Sell Lot</TableHead>
                    <TableHead className="text-right">Net Roll</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.momentum.shifts.map((s, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium">{s.jenis}</TableCell>
                      <TableCell className="font-mono">{s.waktu}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {s.buy_lots.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {s.sell_lots.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {Math.floor(s.net_roll).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {result.momentum.last_shift && (
                <div
                  className={`mt-3 p-3 rounded border-2 ${
                    result.momentum.last_shift.jenis.includes('BUY')
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                      : 'border-red-500 bg-red-50 dark:bg-red-950/30'
                  }`}
                >
                  <div className="text-sm">
                    {result.momentum.last_shift.jenis.includes('BUY') ? (
                      <>
                        ✅ Shift terakhir [{result.momentum.last_shift.waktu}]:
                        Market{' '}
                        <strong className="text-emerald-700 dark:text-emerald-400">
                          BERBALIK KE BUY
                        </strong>{' '}
                        → Potensi momentum positif, waspadai volume konfirmasi.
                      </>
                    ) : (
                      <>
                        ⚠️ Shift terakhir [{result.momentum.last_shift.waktu}]:
                        Market{' '}
                        <strong className="text-red-700 dark:text-red-400">
                          BERBALIK KE SELL
                        </strong>{' '}
                        → Tekanan jual meningkat, hindari entry terburu-buru.
                      </>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </SectionCard>

        {/* 5. Broker Consistency */}
        <SectionCard
          value="sec-5"
          title="5. Broker Consistency Score"
          description="Broker beli terus-terusan = bandar; sekali besar = ritel/whale sesaat"
        >
          <div className="grid md:grid-cols-2 gap-4">
            <ConsistencyTable
              title="🟢 Top 10 Broker BUY — Consistency Score"
              rows={result.consistency.buy}
            />
            <ConsistencyTable
              title="🔴 Top 10 Broker SELL — Consistency Score"
              rows={result.consistency.sell}
            />
          </div>
        </SectionCard>
      </Accordion>
    </div>
  );
}

// ============================================================
// Sub-components
// ============================================================

function SectionCard({
  value,
  title,
  description,
  children,
}: {
  value: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <AccordionItem value={value}>
        <CardHeader className="pb-2">
          <AccordionTrigger className="hover:no-underline py-0">
            <div className="text-left">
              <CardTitle className="text-base">{title}</CardTitle>
              {description && (
                <CardDescription className="text-xs">
                  {description}
                </CardDescription>
              )}
            </div>
          </AccordionTrigger>
        </CardHeader>
        <AccordionContent>
          <CardContent className="pt-0">{children}</CardContent>
        </AccordionContent>
      </AccordionItem>
    </Card>
  );
}

function BrokerList({
  title,
  stats,
  maxAbsNet,
  isBuy,
}: {
  title: string;
  stats: { broker: string; Net_Qty: number; Buy_VWAP: number; Sell_VWAP: number }[];
  maxAbsNet: number;
  isBuy: boolean;
}) {
  return (
    <div>
      <div className="text-sm font-semibold mb-2">{title}</div>
      <div className="space-y-2">
        {stats.map((s, i) => {
          const ratio = Math.min(
            Math.abs(s.Net_Qty) / Math.max(maxAbsNet, 1),
            1
          );
          return (
            <div key={i} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-mono font-bold w-12">{s.broker}</span>
                <span
                  className={`tabular-nums ${
                    isBuy ? 'text-emerald-600' : 'text-red-600'
                  }`}
                >
                  Net {isBuy ? '+' : ''}
                  {Math.floor(s.Net_Qty).toLocaleString()} Lot
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      isBuy ? 'bg-emerald-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${ratio * 100}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground w-32 text-right">
                  VWAP Rp {numIdr(isBuy ? s.Buy_VWAP : s.Sell_VWAP)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PowerCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: 'emerald' | 'red' | 'cyan' | 'purple';
}) {
  const colorMap = {
    emerald: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400',
    red: 'bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400',
    cyan: 'bg-cyan-50 dark:bg-cyan-950/30 text-cyan-700 dark:text-cyan-400',
    purple: 'bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400',
  };
  return (
    <div className={`rounded-lg p-3 ${colorMap[color]}`}>
      <div className="text-xs font-semibold">{label}</div>
      <div className="text-lg font-mono font-bold">
        Rp {numIdr(value)}
      </div>
    </div>
  );
}

function AlgoTable({
  title,
  rows,
}: {
  title: string;
  rows: {
    TIME: string;
    BROKER: string;
    TradeCount: number;
    Total_Lot: number;
    Nominal_IDR: number;
  }[];
}) {
  return (
    <div>
      <div className="text-sm font-semibold mb-2">{title}</div>
      {rows.length === 0 ? (
        <div className="text-xs text-muted-foreground p-2">(Tidak terdeteksi)</div>
      ) : (
        <div className="max-h-72 overflow-y-auto rounded border">
          <Table>
            <TableHeader sticky>
              <TableRow>
                <TableHead className="text-xs">Time</TableHead>
                <TableHead className="text-xs">Broker</TableHead>
                <TableHead className="text-xs text-right">Hits</TableHead>
                <TableHead className="text-xs text-right">Lot</TableHead>
                <TableHead className="text-xs text-right">Nominal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="text-xs font-mono">{r.TIME}</TableCell>
                  <TableCell className="text-xs font-mono">{r.BROKER}</TableCell>
                  <TableCell className="text-xs text-right tabular-nums">
                    {r.TradeCount}
                  </TableCell>
                  <TableCell className="text-xs text-right tabular-nums">
                    {Math.floor(r.Total_Lot).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs text-right tabular-nums">
                    Rp {numIdr(r.Nominal_IDR)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function BigSingleTable({
  title,
  rows,
}: {
  title: string;
  rows: {
    TIME: string;
    PRICE: number;
    BROKER: string;
    Total_Lot: number;
    Nominal_IDR: number;
  }[];
}) {
  return (
    <div>
      <div className="text-sm font-semibold mb-2">{title}</div>
      {rows.length === 0 ? (
        <div className="text-xs text-muted-foreground p-2">(Tidak terdeteksi)</div>
      ) : (
        <div className="max-h-72 overflow-y-auto rounded border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Broker</TableHead>
                <TableHead className="text-xs">Time</TableHead>
                <TableHead className="text-xs text-right">Price</TableHead>
                <TableHead className="text-xs text-right">Lot</TableHead>
                <TableHead className="text-xs text-right">Nominal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="text-xs font-mono">{r.BROKER}</TableCell>
                  <TableCell className="text-xs font-mono">{r.TIME}</TableCell>
                  <TableCell className="text-xs text-right tabular-nums">
                    Rp {numIdr(r.PRICE)}
                  </TableCell>
                  <TableCell className="text-xs text-right tabular-nums">
                    {Math.floor(r.Total_Lot).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs text-right tabular-nums">
                    Rp {numIdr(r.Nominal_IDR)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function IcebergParamsCard({
  params,
}: {
  params: {
    median_price: number;
    tick_size: number;
    max_range_idr: number;
    median_trades: number;
    adaptive_min_trades: number;
    min_nominal_idr: number;
    min_std_lot: number;
  };
}) {
  return (
    <div className="rounded-lg bg-muted/50 p-3 text-xs space-y-1">
      <div className="font-semibold mb-1">⚙️ Parameter Adaptif Iceberg (auto-detect):</div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        <div>
          Median harga:{' '}
          <span className="font-mono">Rp {numIdr(params.median_price)}</span> → Tick
          IDX = <span className="font-mono">Rp {params.tick_size}</span>
        </div>
        <div>
          Max range harga: <span className="font-mono">Rp {params.max_range_idr}</span>{' '}
          (3 tick)
        </div>
        <div>
          Median trade/broker/window:{' '}
          <span className="font-mono">{params.median_trades.toFixed(1)}</span> → Min
          trades = <span className="font-mono">{params.adaptive_min_trades}</span>
        </div>
        <div>
          Min nilai nominal:{' '}
          <span className="font-mono">Rp {numIdr(params.min_nominal_idr)}</span>
        </div>
        <div>
          Min StdLot: <span className="font-mono">{params.min_std_lot}</span> lot
        </div>
      </div>
    </div>
  );
}

function IcebergTable({
  title,
  rows,
}: {
  title: string;
  rows: {
    Broker: string;
    WIN: Date;
    TradeCount: number;
    TotalLot: number;
    StdLot: number;
    Nominal_IDR: number;
  }[];
}) {
  return (
    <div>
      <div className="text-sm font-semibold mb-2">{title}</div>
      {rows.length === 0 ? (
        <div className="text-xs text-muted-foreground p-2">(Tidak terdeteksi)</div>
      ) : (
        <div className="max-h-72 overflow-y-auto rounded border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Broker</TableHead>
                <TableHead className="text-xs">Window</TableHead>
                <TableHead className="text-xs text-right">Trades</TableHead>
                <TableHead className="text-xs text-right">Std Lot</TableHead>
                <TableHead className="text-xs text-right">Total Lot</TableHead>
                <TableHead className="text-xs text-right">Nominal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="text-xs font-mono">{r.Broker}</TableCell>
                  <TableCell className="text-xs font-mono">
                    {fmtMinute(r.WIN)}
                  </TableCell>
                  <TableCell className="text-xs text-right tabular-nums">
                    {r.TradeCount}
                  </TableCell>
                  <TableCell className="text-xs text-right tabular-nums">
                    {r.StdLot.toFixed(1)}
                  </TableCell>
                  <TableCell className="text-xs text-right tabular-nums">
                    {Math.floor(r.TotalLot).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs text-right tabular-nums">
                    Rp {numIdr(r.Nominal_IDR)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function ConsistencyTable({
  title,
  rows,
}: {
  title: string;
  rows: {
    broker: string;
    Consistency_Score: number;
    ActiveMin: number;
    TradeCount: number;
    AvgLotPerTrade: number;
    StdLot: number;
    TotalLot: number;
    is_bandar: boolean;
  }[];
}) {
  return (
    <div>
      <div className="text-sm font-semibold mb-2">{title}</div>
      <div className="max-h-80 overflow-y-auto rounded border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs">Broker</TableHead>
              <TableHead className="text-xs text-right">Score</TableHead>
              <TableHead className="text-xs text-right">Active Min</TableHead>
              <TableHead className="text-xs text-right">Trades</TableHead>
              <TableHead className="text-xs text-right">Avg Lot</TableHead>
              <TableHead className="text-xs text-right">Std Lot</TableHead>
              <TableHead className="text-xs text-right">Total Lot</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r, i) => (
              <TableRow key={i}>
                <TableCell className="text-xs font-mono font-bold">
                  {r.broker}
                  {r.is_bandar && (
                    <span className="ml-1 text-amber-600">★ BANDAR?</span>
                  )}
                </TableCell>
                <TableCell
                  className={`text-xs text-right tabular-nums font-bold ${
                    r.is_bandar ? 'text-amber-600' : ''
                  }`}
                >
                  {r.Consistency_Score.toFixed(1)}
                </TableCell>
                <TableCell className="text-xs text-right tabular-nums">
                  {r.ActiveMin}
                </TableCell>
                <TableCell className="text-xs text-right tabular-nums">
                  {r.TradeCount.toLocaleString()}
                </TableCell>
                <TableCell className="text-xs text-right tabular-nums">
                  {r.AvgLotPerTrade.toFixed(1)}
                </TableCell>
                <TableCell className="text-xs text-right tabular-nums">
                  {r.StdLot.toFixed(1)}
                </TableCell>
                <TableCell className="text-xs text-right tabular-nums">
                  {Math.floor(r.TotalLot).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
