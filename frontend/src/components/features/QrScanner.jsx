import { useEffect, useRef, useState, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, ScanLine } from 'lucide-react';
import Button from '../ui/Button';
import { Card, CardHeader } from '../ui/Card';

const SCANNER_ID = 'qr-scanner-region';

export default function QrScanner({ onScan, onError, title = 'Scan QR Code' }) {
  const [active, setActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const scannerRef = useRef(null);
  const html5QrRef = useRef(null);

  const stopScanner = useCallback(async () => {
    if (html5QrRef.current) {
      try {
        const state = html5QrRef.current.getState();
        if (state === 2) {
          await html5QrRef.current.stop();
        }
        html5QrRef.current.clear();
      } catch {
        // scanner may already be stopped
      }
      html5QrRef.current = null;
    }
    setActive(false);
  }, []);

  const startScanner = useCallback(async () => {
    setCameraError('');
    try {
      if (!html5QrRef.current) {
        html5QrRef.current = new Html5Qrcode(SCANNER_ID);
      }

      await html5QrRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          onScan?.(decodedText);
          stopScanner();
        },
        () => {}
      );
      setActive(true);
    } catch (err) {
      const msg = err?.message || 'Unable to access camera.';
      setCameraError(msg);
      onError?.(msg);
    }
  }, [onScan, onError, stopScanner]);

  useEffect(() => {
    return () => { stopScanner(); };
  }, [stopScanner]);

  return (
    <Card padding={false} className="overflow-hidden">
      <div className="p-5 border-b border-surface-100">
        <CardHeader
          title={title}
          description="Point the camera at the QR code to auto-fill data."
          action={
            active ? (
              <Button variant="secondary" size="sm" icon={CameraOff} onClick={stopScanner}>
                Stop
              </Button>
            ) : (
              <Button size="sm" icon={Camera} onClick={startScanner}>
                Start Camera
              </Button>
            )
          }
        />
      </div>

      <div className="relative bg-surface-900 min-h-[280px] flex items-center justify-center">
        <div id={SCANNER_ID} ref={scannerRef} className="w-full" />
        {!active && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-surface-400 gap-3">
            <ScanLine className="w-12 h-12 opacity-40" />
            <p className="text-sm">Camera preview will appear here</p>
          </div>
        )}
      </div>

      {cameraError && (
        <div className="px-5 py-3 bg-amber-50 text-amber-800 text-sm border-t border-amber-100">
          {cameraError}
        </div>
      )}
    </Card>
  );
}
