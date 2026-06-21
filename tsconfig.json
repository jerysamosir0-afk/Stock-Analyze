'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import {
  analyze,
  parseClipboard,
  SAMPLE_DATA,
  type AnalysisResult,
} from '@/lib/stock-analyzer';
import { ResultsDashboard } from '@/components/analyzer/results';

export default function Home() {
  const [rawText, setRawText] = useState('');
  const [kode, setKode] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Auto-detect stock code from pasted data
  const detectedStocks = useMemo(() => {
    if (!rawText.trim()) return [];
    const lines = rawText.split(/\r?\n/);
    const stocks = new Set<string>();
    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 9 && /^\d{2}:\d{2}:\d{2}$/.test(parts[0])) {
        stocks.add(parts[1].toUpperCase());
      }
    }
    return Array.from(stocks);
  }, [rawText]);

  const handleAnalyze = () => {
    setError(null);
    if (!rawText.trim()) {
      setError('Clipboard kosong! Paste data dari IPOT Done Detail terlebih dahulu.');
      return;
    }
    setLoading(true);
    try {
      const parsed = parseClipboard(rawText);
      if (!parsed || parsed.length === 0) {
        setError(
          'Gagal membaca data. Pastikan format data dari IPOT Done Detail sudah ter-copy (Time Stock Brd Price Qty BT BC SC ST).'
        );
        setLoading(false);
        return;
      }

      let kodeToUse = kode.trim().toUpperCase();
      if (!kodeToUse) {
        const uniqueStocks = Array.from(
          new Set(parsed.map((r) => r.STOCK.toUpperCase()))
        );
        if (uniqueStocks.length === 1) {
          kodeToUse = uniqueStocks[0];
        } else if (uniqueStocks.length > 1) {
          setError(
            `Ditemukan beberapa saham: ${uniqueStocks.join(
              ', '
            )}. Masukkan kode saham yang ingin dianalisis.`
          );
          setLoading(false);
          return;
        } else {
          setError('Tidak ada saham terdeteksi dari data.');
          setLoading(false);
          return;
        }
      }

      const res = analyze(parsed, kodeToUse);
      if (!res) {
        setError(
          `Data untuk ${kodeToUse} tidak ditemukan. Periksa kode saham atau data yang dipaste.`
        );
        setLoading(false);
        return;
      }
      setResult(res);
      setKode(kodeToUse);
      toast({
        title: 'Analisis selesai ✓',
        description: `${res.summary.total_rows.toLocaleString()} transaksi ${kodeToUse} berhasil dianalisis.`,
      });
      // Scroll to results
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (e) {
      setError(`Terjadi kesalahan: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = () => {
    setRawText(SAMPLE_DATA);
    setKode('BBCA');
    toast({
      title: 'Sample data dimuat',
      description: 'Data dummy BBCA siap dianalisis. Klik "Analisis" untuk lihat hasilnya.',
    });
  };

  const handleClear = () => {
    setRawText('');
    setKode('');
    setResult(null);
    setError(null);
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRawText(text);
        toast({
          title: 'Data dari clipboard dimuat',
          description: `${text.length.toLocaleString()} karakter.`,
        });
      } else {
        toast({
          title: 'Clipboard kosong',
          description: 'Tidak ada teks di clipboard.',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'Tidak bisa akses clipboard',
        description:
          'Browser memblokir akses clipboard. Silakan paste manual dengan Ctrl+V di textarea.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">
              📊 Stock Analyzer — IPOT Tape Reading
            </h1>
            <p className="text-xs text-muted-foreground">
              Bandarmologi • Algo/HFT • Iceberg • Whale Score — langsung di browser
            </p>
          </div>
          <Badge variant="outline" className="text-xs">
            v1.0 • Client-side • No data sent to server
          </Badge>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {/* How to use */}
        <Card className="border-2 border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              📋 Cara Pakai
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1.5">
            <div>
              <strong>1.</strong> Buka <strong>IPOT Desktop</strong> → menu{' '}
              <strong>View Done Detail</strong>
            </div>
            <div>
              <strong>2.</strong> Isi kode saham &amp; tanggal, klik{' '}
              <strong>Show</strong>
            </div>
            <div>
              <strong>3.</strong> Klik di dalam tabel → <kbd className="px-1 py-0.5 rounded bg-muted border text-xs">Ctrl+A</kbd> →{' '}
              <kbd className="px-1 py-0.5 rounded bg-muted border text-xs">Ctrl+C</kbd>
            </div>
            <div>
              <strong>4.</strong> Kembali ke sini → klik tombol{' '}
              <strong>"Paste dari Clipboard"</strong> atau paste manual{' '}
              <kbd className="px-1 py-0.5 rounded bg-muted border text-xs">Ctrl+V</kbd> di
              textarea bawah
            </div>
            <div>
              <strong>5.</strong> Klik <strong>"Analisis"</strong> → hasil muncul lengkap
              di bawah
            </div>
          </CardContent>
        </Card>

        {/* Input form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Input Data IPOT</CardTitle>
            <CardDescription>
              Paste data transaksi dari IPOT Done Detail di sini. Format: Time Stock Brd Price Qty BT BC SC ST
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button onClick={handlePasteFromClipboard} variant="default" size="sm">
                📋 Paste dari Clipboard
              </Button>
              <Button onClick={handleLoadSample} variant="outline" size="sm">
                🧪 Muat Sample Data
              </Button>
              <Button onClick={handleClear} variant="ghost" size="sm">
                🗑️ Clear
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="raw-text">
                Data Transaksi (dari IPOT Done Detail)
              </Label>
              <Textarea
                id="raw-text"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={`Time Stock Brd Price Qty BT BC SC ST\n09:00:12 BBCA RG 9750 500 BU BI YU YU\n09:00:15 BBCA RG 9750 200 BU BI YU YU\n...`}
                className="font-mono text-xs min-h-[200px] md:min-h-[280px]"
              />
              <div className="text-xs text-muted-foreground flex items-center gap-3">
                <span>{rawText.length.toLocaleString()} karakter</span>
                {detectedStocks.length > 0 && (
                  <span>
                    Saham terdeteksi:{' '}
                    {detectedStocks.map((s) => (
                      <Badge key={s} variant="secondary" className="ml-1">
                        {s}
                      </Badge>
                    ))}
                  </span>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-[200px_1fr] gap-3 items-end">
              <div className="space-y-2">
                <Label htmlFor="kode">Kode Saham (opsional)</Label>
                <Input
                  id="kode"
                  value={kode}
                  onChange={(e) => setKode(e.target.value)}
                  placeholder="Auto-detect"
                  className="uppercase"
                />
              </div>
              <Button
                onClick={handleAnalyze}
                disabled={loading || !rawText.trim()}
                size="lg"
                className="md:w-auto w-full"
              >
                {loading ? '⏳ Menganalisis...' : '🚀 Analisis'}
              </Button>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertTitle>❌ Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <div id="results" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Hasil Analisis</h2>
              <Button onClick={handleClear} variant="outline" size="sm">
                Analisis Saham Lain
              </Button>
            </div>
            <ResultsDashboard result={result} />
          </div>
        )}
      </main>

      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 py-4 text-xs text-center text-muted-foreground">
          Stock Analyzer untuk data IPOT — semua proses di browser, data tidak pernah
          dikirim ke server.
        </div>
      </footer>
    </div>
  );
}
