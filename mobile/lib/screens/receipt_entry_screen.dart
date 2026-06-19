import 'dart:convert';
import 'package:flutter/material.dart';
import '../config/theme.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../utils/helpers.dart';
import '../widgets/app_scaffold.dart';
import '../widgets/common_widgets.dart';
import '../widgets/qr_scanner.dart';

class ReceiptEntryScreen extends StatefulWidget {
  const ReceiptEntryScreen({super.key});

  @override
  State<ReceiptEntryScreen> createState() => _ReceiptEntryScreenState();
}

class _ReceiptEntryScreenState extends State<ReceiptEntryScreen> {
  final _api = ApiService();
  int _mode = 0; // 0=scan, 1=paste, 2=manual
  List<String>? _batteryIds;
  String _dispatchDate = '';
  String _entryDate = todayISO();
  String? _parseError;
  String? _successPalletId;
  bool _loading = false;
  final _manualControllers = List.generate(12, (_) => TextEditingController());
  final _dispatchController = TextEditingController();

  @override
  void dispose() {
    for (final c in _manualControllers) { c.dispose(); }
    _dispatchController.dispose();
    super.dispose();
  }

  void _applyPayload(Map<String, dynamic> data) {
    final error = validateQrPayload(data);
    setState(() {
      if (error != null) {
        _parseError = error;
        _batteryIds = null;
        _dispatchDate = '';
      } else {
        _parseError = null;
        _batteryIds = List<String>.from(data['batteryIds']);
        _dispatchDate = data['dispatchDate'] as String;
        _successPalletId = null;
      }
    });
  }

  Future<void> _scanQr() async {
    final result = await Navigator.push<String>(
      context,
      MaterialPageRoute(builder: (_) => const QrScannerScreen(title: 'Scan Vendor QR')),
    );
    if (result == null) return;
    try {
      _applyPayload(jsonDecode(result) as Map<String, dynamic>);
      _showSnack('QR code scanned successfully', isError: false);
    } catch (_) {
      setState(() => _parseError = 'Scanned QR does not contain valid JSON.');
    }
  }

  Future<void> _pasteJson() async {
    final result = await showDialog<String>(context: context, builder: (_) => const QrPasteDialog());
    if (result == null || result.isEmpty) return;
    try {
      _applyPayload(jsonDecode(result) as Map<String, dynamic>);
    } catch (_) {
      setState(() => _parseError = 'Invalid JSON format.');
    }
  }

  Future<void> _save() async {
    final ids = _mode == 2
        ? _manualControllers.map((c) => c.text.trim()).toList()
        : _batteryIds;

    final error = validateQrPayload({'batteryIds': ids, 'dispatchDate': _mode == 2 ? _dispatchController.text : _dispatchDate});
    if (error != null) {
      setState(() => _parseError = error);
      return;
    }

    setState(() { _loading = true; _parseError = null; });
    try {
      final pallet = await _api.createPallet(
        batteryIds: ids!,
        dispatchDate: _mode == 2 ? _dispatchController.text : _dispatchDate,
        entryDate: _entryDate,
      );
      setState(() {
        _successPalletId = pallet.palletId;
        _batteryIds = null;
        _dispatchDate = '';
        for (final c in _manualControllers) { c.clear(); }
        _dispatchController.clear();
      });
      _showSnack('Pallet ${pallet.palletId} received successfully');
    } on ApiException catch (e) {
      setState(() => _parseError = e.message);
    } finally {
      setState(() => _loading = false);
    }
  }

  void _showSnack(String msg, {bool isError = false}) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(msg), backgroundColor: isError ? AppColors.red : AppColors.emerald),
    );
  }

  Future<void> _pickEntryDate() async {
    final date = await showDatePicker(
      context: context,
      initialDate: DateTime.now(),
      firstDate: DateTime(2020),
      lastDate: DateTime(2030),
    );
    if (date != null) {
      setState(() => _entryDate = '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}');
    }
  }

  @override
  Widget build(BuildContext context) {
    final hasData = _mode == 2
        ? _manualControllers.any((c) => c.text.isNotEmpty)
        : _batteryIds != null;

    return AppScaffold(
      title: 'Receipt Entry',
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const PageHeader(
            title: 'Receipt Entry',
            description: 'Receive incoming battery pallets. Scan vendor QR or enter manually.',
          ),
          SegmentedButton<int>(
            segments: const [
              ButtonSegment(value: 0, label: Text('Scan'), icon: Icon(Icons.qr_code_scanner, size: 16)),
              ButtonSegment(value: 1, label: Text('Paste'), icon: Icon(Icons.content_paste, size: 16)),
              ButtonSegment(value: 2, label: Text('Manual'), icon: Icon(Icons.edit, size: 16)),
            ],
            selected: {_mode},
            onSelectionChanged: (s) => setState(() => _mode = s.first),
          ),
          const SizedBox(height: 16),
          if (_mode == 0) ...[
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    const Icon(Icons.qr_code_scanner, size: 48, color: AppColors.surface400),
                    const SizedBox(height: 8),
                    const Text('Scan vendor QR code with camera'),
                    const SizedBox(height: 12),
                    ElevatedButton.icon(
                      onPressed: _scanQr,
                      icon: const Icon(Icons.camera_alt),
                      label: const Text('Start Camera'),
                    ),
                  ],
                ),
              ),
            ),
          ],
          if (_mode == 1) ...[
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    ElevatedButton(onPressed: _pasteJson, child: const Text('Paste QR JSON')),
                    TextButton(
                      onPressed: () {
                        _applyPayload(sampleQrPayload);
                      },
                      child: const Text('Load sample data'),
                    ),
                  ],
                ),
              ),
            ),
          ],
          if (_mode == 2) ...[
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    ...List.generate(12, (i) => Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: TextField(
                        controller: _manualControllers[i],
                        decoration: InputDecoration(
                          labelText: 'Battery ${i + 1}',
                          hintText: 'B${(i + 1).toString().padLeft(4, '0')}',
                        ),
                        style: const TextStyle(fontFamily: 'monospace', fontSize: 13),
                      ),
                    )),
                    TextField(
                      controller: _dispatchController,
                      decoration: const InputDecoration(labelText: 'Dispatch Date (YYYY-MM-DD)'),
                    ),
                  ],
                ),
              ),
            ),
          ],
          const SizedBox(height: 16),
          if (_parseError != null) ...[
            AppAlert(title: 'Validation Error', message: _parseError!, variant: 'error'),
            const SizedBox(height: 12),
          ],
          if (_successPalletId != null) ...[
            AppAlert(
              title: 'Pallet Received',
              message: 'Pallet $_successPalletId is now available in the FIFO queue.',
              variant: 'success',
            ),
            const SizedBox(height: 12),
          ],
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: hasData || _dispatchDate.isNotEmpty
                  ? Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('CAPTURED DATA', style: TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: AppColors.surface400, letterSpacing: 1)),
                        const SizedBox(height: 12),
                        if (_batteryIds != null || _mode == 2)
                          BatteryIdGrid(batteryIds: _mode == 2 ? _manualControllers.map((c) => c.text).where((t) => t.isNotEmpty).toList() : _batteryIds!),
                        const SizedBox(height: 12),
                        Text('Dispatch: ${_mode == 2 ? _dispatchController.text : _dispatchDate}'),
                        const SizedBox(height: 8),
                        ListTile(
                          contentPadding: EdgeInsets.zero,
                          title: const Text('Entry Date'),
                          subtitle: Text(formatDate(_entryDate)),
                          trailing: const Icon(Icons.calendar_today, size: 18),
                          onTap: _pickEntryDate,
                        ),
                      ],
                    )
                  : const Center(
                      child: Padding(
                        padding: EdgeInsets.all(24),
                        child: Text('Scan or paste QR data to preview', style: TextStyle(color: AppColors.surface400)),
                      ),
                    ),
            ),
          ),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: _loading || !hasData ? null : _save,
              icon: _loading
                  ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                  : const Icon(Icons.save),
              label: Text(_loading ? 'Saving…' : 'Save to Inventory'),
            ),
          ),
        ],
      ),
    );
  }
}
