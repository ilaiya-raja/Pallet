import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../config/theme.dart';

class QrScannerScreen extends StatefulWidget {
  final String title;
  final bool expectJson;

  const QrScannerScreen({
    super.key,
    this.title = 'Scan QR Code',
    this.expectJson = true,
  });

  @override
  State<QrScannerScreen> createState() => _QrScannerScreenState();
}

class _QrScannerScreenState extends State<QrScannerScreen> {
  bool _scanned = false;

  void _onDetect(BarcodeCapture capture) {
    if (_scanned) return;
    final barcode = capture.barcodes.firstOrNull;
    final value = barcode?.rawValue;
    if (value == null || value.isEmpty) return;

    setState(() => _scanned = true);
    Navigator.pop(context, value);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.title)),
      body: Column(
        children: [
          Expanded(
            flex: 4,
            child: MobileScanner(onDetect: _onDetect),
          ),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(16),
            color: AppColors.surface900,
            child: Text(
              widget.expectJson
                  ? 'Point camera at vendor QR code (JSON payload)'
                  : 'Point camera at pallet QR code',
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.white70, fontSize: 13),
            ),
          ),
        ],
      ),
    );
  }
}

class QrPasteDialog extends StatefulWidget {
  const QrPasteDialog({super.key});

  @override
  State<QrPasteDialog> createState() => _QrPasteDialogState();
}

class _QrPasteDialogState extends State<QrPasteDialog> {
  final _controller = TextEditingController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Paste QR JSON'),
      content: TextField(
        controller: _controller,
        maxLines: 8,
        decoration: const InputDecoration(hintText: 'Paste JSON payload here...'),
        style: const TextStyle(fontFamily: 'monospace', fontSize: 12),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(
          onPressed: () => Navigator.pop(context, _controller.text),
          child: const Text('Apply'),
        ),
      ],
    );
  }
}
