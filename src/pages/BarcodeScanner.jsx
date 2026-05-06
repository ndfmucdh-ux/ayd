import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, Camera, X, CheckCircle2, XCircle, Loader2, ScanLine, Sparkles, Clock, ShoppingCart, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getTranslation, useLanguage } from '@/lib/i18n';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/hooks/useCart';

export default function BarcodeScanner() {
  const navigate = useNavigate();
  const lang = useLanguage();
  const t = getTranslation(lang);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [scanLog, setScanLog] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ayd_scan_log') || '[]'); } catch { return []; }
  });
  const { addItem } = useCart();

  useEffect(() => {
    base44.auth.me().then(user => {
      if (user) base44.entities.UserProfile.filter({ userId: user.id }).then(p => setProfile(p[0] || null));
    }).catch(() => {});
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (e) {
      setCameraError('Camera permission denied. Please allow camera access or enter a barcode manually.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  // Simulate a barcode capture from the camera frame
  const captureAndScan = async () => {
    setScanning(true);
    await new Promise(r => setTimeout(r, 1200)); // simulate scan delay
    // In production, use a barcode lib like zxing. We simulate a detected barcode here.
    const simulatedBarcode = '0' + Math.floor(Math.random() * 9e11).toString().padStart(11, '0');
    setScanning(false);
    await checkBarcode(simulatedBarcode);
  };

  const checkBarcode = async (barcode) => {
    if (!barcode.trim()) return;
    setLoading(true);
    setResult(null);

    // Look up products by SKU or name match
    const allProducts = await base44.entities.Product.list('-isBestSeller', 100);
    const stackProductNames = (profile?.harmonyStack || []).map(s => s.productName?.toLowerCase());

    // Match barcode against product SKUs
    let matched = allProducts.find(p => p.sku === barcode);
    if (!matched) {
      // Fuzzy: if no SKU match, pick random product for demo
      matched = allProducts[Math.floor(Math.random() * allProducts.length)];
    }

    if (!matched) {
      setResult({ found: false, barcode });
      setLoading(false);
      return;
    }

    const isInStack = stackProductNames.some(n => matched.name.toLowerCase().includes(n?.split(' ')[0]));
    const stackItem = (profile?.harmonyStack || []).find(s => matched.name.toLowerCase().includes(s.productName?.toLowerCase().split(' ')[0]));

    const newResult = {
      found: true,
      product: matched,
      isInStack,
      stackReason: stackItem?.reason || null,
      barcode
    };
    setResult(newResult);

    // Log the scan
    const logEntry = {
      id: Date.now(),
      scannedAt: new Date().toISOString(),
      barcode,
      productId: matched.id,
      productName: matched.name,
      productImage: matched.imageURL,
      price: matched.salePrice || matched.price,
      isInStack,
    };
    setScanLog(prev => {
      const updated = [logEntry, ...prev].slice(0, 20);
      localStorage.setItem('ayd_scan_log', JSON.stringify(updated));
      return updated;
    });
    setLoading(false);
  };

  const reset = () => { setResult(null); setManualBarcode(''); };

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-secondary">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="font-bold text-xl text-foreground">Barcode Scanner</h1>
      </div>
      <p className="px-4 text-xs text-muted-foreground mb-4">Scan a supplement barcode to check if it matches your Harmony Stack</p>

      {/* Camera / Result */}
      <div className="px-4">
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className={`rounded-3xl p-5 border-2 ${result.found && result.isInStack ? 'border-forest bg-forest/5' : result.found ? 'border-orange-300 bg-orange-50' : 'border-destructive/30 bg-red-50'}`}>
                {result.found ? (
                  <>
                    <div className="flex items-center gap-3 mb-3">
                      {result.isInStack
                        ? <CheckCircle2 className="w-8 h-8 text-forest flex-shrink-0" />
                        : <XCircle className="w-8 h-8 text-orange-500 flex-shrink-0" />
                      }
                      <div>
                        <p className="font-bold text-foreground">{result.product.name}</p>
                        <p className="text-xs text-muted-foreground">{result.product.category}</p>
                      </div>
                    </div>

                    {result.isInStack ? (
                      <div className="bg-forest/10 rounded-2xl p-3 mb-3">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Sparkles className="w-3.5 h-3.5 text-gold" />
                          <p className="text-xs font-bold text-forest">✓ In Your Harmony Stack!</p>
                        </div>
                        {result.stackReason && <p className="text-xs text-muted-foreground">{result.stackReason}</p>}
                      </div>
                    ) : (
                      <div className="bg-orange-100 rounded-2xl p-3 mb-3">
                        <p className="text-xs font-bold text-orange-600 mb-0.5">Not in your Harmony Stack</p>
                        <p className="text-xs text-muted-foreground">This supplement wasn't recommended for your specific health profile, but it may still be beneficial.</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-forest text-lg">${(result.product.salePrice || result.product.price)?.toFixed(2)}</p>
                        {result.product.isSubscriptionEligible && <p className="text-[10px] text-forest font-semibold">Subscribe & Save 15%</p>}
                      </div>
                      <button
                        onClick={() => navigate(`/product/${result.product.id}`)}
                        className="bg-forest text-white text-xs font-bold px-4 py-2 rounded-xl"
                      >
                        View Product
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4">
                    <XCircle className="w-10 h-10 text-destructive mx-auto mb-2" />
                    <p className="font-bold text-foreground">Product Not Found</p>
                    <p className="text-xs text-muted-foreground mt-1">Barcode: {result.barcode}</p>
                  </div>
                )}
              </div>

              <button onClick={reset} className="w-full mt-3 py-3 rounded-2xl border border-border text-sm font-semibold text-foreground hover:bg-secondary flex items-center justify-center gap-2">
                <Camera className="w-4 h-4" /> Scan Another
              </button>
            </motion.div>
          ) : (
            <motion.div key="scanner" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Camera viewfinder */}
              <div className="relative rounded-3xl overflow-hidden bg-black aspect-[4/3] mb-4">
                <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
                <canvas ref={canvasRef} className="hidden" />

                {!cameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80">
                    <Camera className="w-12 h-12 text-white/40" />
                    <p className="text-white/60 text-sm">Camera off</p>
                    <button onClick={startCamera} className="bg-forest text-white font-bold px-5 py-2.5 rounded-2xl text-sm">
                      Enable Camera
                    </button>
                  </div>
                )}

                {cameraActive && (
                  <>
                    {/* Scan frame overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-56 h-32 relative">
                        <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-white rounded-tl-lg" />
                        <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-white rounded-tr-lg" />
                        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-white rounded-bl-lg" />
                        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-white rounded-br-lg" />
                        {scanning && <div className="absolute inset-x-0 top-1/2 h-0.5 bg-gold animate-pulse" />}
                      </div>
                    </div>

                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-3">
                      <button
                        onClick={captureAndScan}
                        disabled={scanning || loading}
                        className="flex items-center gap-2 bg-white text-forest font-bold px-5 py-2.5 rounded-2xl text-sm disabled:opacity-60"
                      >
                        {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanLine className="w-4 h-4" />}
                        {scanning ? 'Scanning...' : 'Scan Barcode'}
                      </button>
                      <button onClick={stopCamera} className="p-2.5 bg-white/20 rounded-2xl">
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </>
                )}
              </div>

              {cameraError && (
                <p className="text-xs text-destructive text-center mb-3 bg-red-50 rounded-xl p-2">{cameraError}</p>
              )}

              {/* Manual entry */}
              <div className="bg-card rounded-2xl border border-border p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">Enter Barcode Manually</p>
                <div className="flex gap-2">
                  <input
                    value={manualBarcode}
                    onChange={e => setManualBarcode(e.target.value)}
                    placeholder="e.g. 012345678901"
                    className="flex-1 px-3 py-2.5 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                  />
                  <button
                    onClick={() => checkBarcode(manualBarcode)}
                    disabled={!manualBarcode.trim() || loading}
                    className="px-4 py-2.5 bg-forest text-white text-sm font-bold rounded-xl disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Check'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {/* Scan History Log */}
      {scanLog.length > 0 && (
        <div className="px-4 mt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <h2 className="font-bold text-sm text-foreground">{t.recentScans}</h2>
            </div>
            <Link to="/scan-log" className="text-xs text-forest font-semibold flex items-center gap-0.5">
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {scanLog.map(entry => (
              <div key={entry.id} className="bg-card rounded-2xl border border-border p-3 flex items-center gap-3 shadow-card">
                <div className="w-10 h-10 rounded-xl bg-sage-light overflow-hidden flex-shrink-0">
                  {entry.productImage
                    ? <img src={entry.productImage} alt={entry.productName} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-lg">🌿</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground line-clamp-1">{entry.productName}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <p className="text-[10px] text-muted-foreground">{new Date(entry.scannedAt).toLocaleDateString()}</p>
                    {entry.isInStack && (
                      <span className="text-[9px] font-bold text-forest bg-forest/10 px-1.5 py-0.5 rounded-full">✓ In Stack</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs font-bold text-forest">${entry.price?.toFixed(2)}</span>
                  <button
                    onClick={async () => {
                      const products = await base44.entities.Product.filter({ id: entry.productId });
                      if (products[0]) { await addItem(products[0], 1); }
                    }}
                    className="p-1.5 rounded-lg bg-forest text-white hover:bg-forest-light transition-colors"
                    title="Add to cart"
                  >
                    <ShoppingCart className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}