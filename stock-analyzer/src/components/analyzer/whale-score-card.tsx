'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { AnalysisResult } from '@/lib/stock-analyzer';
import { numIdr } from './formatters';

interface Props {
  result: AnalysisResult;
}

export function WhaleScoreCard({ result }: Props) {
  const { whaleScore: ws, summary } = result;
  const filled = ws.bar_filled;

  // Color for the score bar
  let barColor = 'bg-red-500';
  if (ws.score >= 75) barColor = 'bg-emerald-500';
  else if (ws.score >= 60) barColor = 'bg-green-500';
  else if (ws.score >= 45) barColor = 'bg-amber-500';
  else if (ws.score >= 30) barColor = 'bg-orange-500';

  return (
    <Card className="overflow-hidden border-2">
      <CardContent className="p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Score visualization */}
          <div className="flex flex-col items-center gap-3 lg:w-1/2">
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Whale Score &mdash; {result.kode_saham}
            </div>
            <div className={`text-6xl font-black ${ws.color_class}`}>
              {ws.score.toFixed(1)}
              <span className="text-2xl font-medium text-muted-foreground">
                {' '}
                / 100
              </span>
            </div>
            <div className="flex gap-1 w-full max-w-md">
              {Array.from({ length: 20 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-3 flex-1 rounded-sm ${
                    i < filled ? barColor : 'bg-muted'
                  }`}
                />
              ))}
            </div>
            <div className="text-lg font-bold text-center">{ws.label}</div>
            <div
              className={`px-4 py-1 rounded-full text-sm font-semibold border-2 ${ws.color_class} border-current`}
            >
              ACTION: {ws.action}
            </div>
          </div>

          {/* Right: Summary stats */}
          <div className="lg:w-1/2 grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-muted/50 p-3 text-center">
              <div className="text-xs text-muted-foreground">Total Data</div>
              <div className="text-lg font-bold">
                {summary.total_rows.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">transaksi</div>
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-center">
              <div className="text-xs text-muted-foreground">Total Volume</div>
              <div className="text-lg font-bold">
                {summary.total_lot.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Lot</div>
            </div>
            <div className="rounded-lg bg-muted/50 p-3 text-center">
              <div className="text-xs text-muted-foreground">Total Nilai</div>
              <div className="text-lg font-bold">Rp {numIdr(summary.total_val)}</div>
              <div className="text-xs text-muted-foreground">IDR</div>
            </div>

            {/* Breakdown */}
            <div className="col-span-3 mt-2 space-y-1">
              <div className="text-xs font-semibold text-muted-foreground mb-1">
                Breakdown Whale Score
              </div>
              {ws.components.map((c) => (
                <div key={c.name} className="flex items-center gap-2 text-xs">
                  <div className="flex-1 truncate">{c.name}</div>
                  <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor}`}
                      style={{ width: `${(c.value / c.max) * 100}%` }}
                    />
                  </div>
                  <div className="w-16 text-right tabular-nums">
                    {c.value.toFixed(1)}/{c.max}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Power breakdown */}
        <div className="mt-4 pt-4 border-t grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <div className="rounded bg-emerald-50 dark:bg-emerald-950/30 p-2">
            <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
              Total BUY Power
            </div>
            <div className="font-mono font-bold">
              Rp {numIdr(ws.power_breakdown.total_buy_power)}
            </div>
          </div>
          <div className="rounded bg-red-50 dark:bg-red-950/30 p-2">
            <div className="text-red-700 dark:text-red-400 font-semibold">
              Total SELL Power
            </div>
            <div className="font-mono font-bold">
              Rp {numIdr(ws.power_breakdown.total_sell_power)}
            </div>
          </div>
          <div className="rounded bg-cyan-50 dark:bg-cyan-950/30 p-2">
            <div className="text-cyan-700 dark:text-cyan-400 font-semibold">
              Iceberg BUY / SELL
            </div>
            <div className="font-mono font-bold text-[10px]">
              Rp {numIdr(ws.power_breakdown.power_iceberg_buy)} / Rp{' '}
              {numIdr(ws.power_breakdown.power_iceberg_sell)}
            </div>
          </div>
          <div className="rounded bg-purple-50 dark:bg-purple-950/30 p-2">
            <div className="text-purple-700 dark:text-purple-400 font-semibold">
              VWAP Market
            </div>
            <div className="font-mono font-bold">
              Rp {numIdr(ws.power_breakdown.vwap_market)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
