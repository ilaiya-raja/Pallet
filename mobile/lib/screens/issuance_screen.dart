import 'package:flutter/material.dart';
import '../config/theme.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../utils/helpers.dart';
import '../widgets/app_scaffold.dart';
import '../widgets/common_widgets.dart';
import '../widgets/qr_scanner.dart';

class IssuanceScreen extends StatefulWidget {
  const IssuanceScreen({super.key});

  @override
  State<IssuanceScreen> createState() => _IssuanceScreenState();
}

class _IssuanceScreenState extends State<IssuanceScreen> {
  final _api = ApiService();
  final _palletController = TextEditingController();
  String _issuanceDate = todayISO();
  List<Pallet> _available = [];
  bool _loading = false;
  bool _loadingPallets = true;
  FifoViolation? _violation;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadPallets();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final args = ModalRoute.of(context)?.settings.arguments;
      if (args is String) {
        _palletController.text = args;
      }
    });
  }

  @override
  void dispose() {
    _palletController.dispose();
    super.dispose();
  }

  Future<void> _loadPallets() async {
    try {
      final pallets = await _api.getAvailablePallets();
      setState(() { _available = pallets; _loadingPallets = false; });
    } catch (_) {
      setState(() => _loadingPallets = false);
    }
  }

  Pallet? get _oldest => _available.isEmpty ? null : _available.firstWhere((p) => p.isOldest, orElse: () => _available.first);

  bool get _isCorrect {
    final id = _palletController.text.trim().toUpperCase();
    return id.isNotEmpty && _oldest != null && id == _oldest!.palletId;
  }

  Future<void> _scanPalletId() async {
    final result = await Navigator.push<String>(
      context,
      MaterialPageRoute(builder: (_) => const QrScannerScreen(title: 'Scan Pallet QR', expectJson: false)),
    );
    if (result != null) {
      setState(() {
        _palletController.text = result.trim().toUpperCase();
        _violation = null;
      });
    }
  }

  Future<void> _issue() async {
    final palletId = _palletController.text.trim().toUpperCase();
    if (palletId.isEmpty) return;

    setState(() { _loading = true; _violation = null; _error = null; });
    try {
      final result = await _api.issuePallet(palletId, _issuanceDate);
      _palletController.clear();
      _loadPallets();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Pallet ${result.palletId} issued successfully'), backgroundColor: AppColors.emerald),
        );
      }
    } on ApiException catch (e) {
      if (e.isFifoViolation) {
        setState(() => _violation = e.fifoViolation);
      } else {
        setState(() => _error = e.message);
      }
    } finally {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return AppScaffold(
      title: 'Issuance',
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const PageHeader(
            title: 'Pallet Issuance',
            description: 'Issue pallets from inventory. FIFO rules are enforced.',
          ),
          if (_loadingPallets)
            const Center(child: CircularProgressIndicator(color: AppColors.brand))
          else
            FifoPriorityCard(pallet: _oldest),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  TextField(
                    controller: _palletController,
                    decoration: InputDecoration(
                      labelText: 'Pallet ID',
                      hintText: 'e.g. P001',
                      suffixIcon: IconButton(icon: const Icon(Icons.qr_code_scanner), onPressed: _scanPalletId),
                    ),
                    textCapitalization: TextCapitalization.characters,
                    style: const TextStyle(fontFamily: 'monospace'),
                    onChanged: (_) => setState(() => _violation = null),
                  ),
                  if (_oldest != null)
                    Text('Expected: ${_oldest!.palletId}', style: const TextStyle(fontSize: 11, color: AppColors.surface400)),
                  const SizedBox(height: 12),
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Issuance Date'),
                    subtitle: Text(formatDate(_issuanceDate)),
                    trailing: const Icon(Icons.calendar_today, size: 18),
                    onTap: () async {
                      final date = await showDatePicker(context: context, initialDate: DateTime.now(), firstDate: DateTime(2020), lastDate: DateTime(2030));
                      if (date != null) {
                        setState(() => _issuanceDate = '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}');
                      }
                    },
                  ),
                  if (_palletController.text.isNotEmpty && _oldest != null) ...[
                    const SizedBox(height: 8),
                    AppAlert(
                      message: _isCorrect
                          ? '✓ This is the correct pallet to issue (FIFO compliant)'
                          : '⚠ Issue ${_oldest!.palletId} first — not the oldest pallet.',
                      variant: _isCorrect ? 'success' : 'warning',
                    ),
                  ],
                  const SizedBox(height: 16),
                  ElevatedButton.icon(
                    onPressed: _loading ? null : _issue,
                    icon: _loading
                        ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                        : const Icon(Icons.assignment_turned_in),
                    label: Text(_loading ? 'Issuing…' : 'Confirm Issuance'),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          if (_violation != null) ...[
            AppAlert(title: 'FIFO Violation', message: _violation!.message, variant: 'error'),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: Card(
                    color: AppColors.redLight,
                    child: Padding(
                      padding: const EdgeInsets.all(12),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('You Scanned', style: TextStyle(fontSize: 10, color: AppColors.surface500)),
                          Text(_violation!.scannedPalletId, style: const TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.bold, fontSize: 18, color: AppColors.red)),
                        ],
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: GestureDetector(
                    onTap: () => setState(() {
                      _palletController.text = _violation!.expectedOldestPalletId;
                      _violation = null;
                    }),
                    child: Card(
                      color: AppColors.emeraldLight,
                      child: Padding(
                        padding: const EdgeInsets.all(12),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Issue This Instead', style: TextStyle(fontSize: 10, color: AppColors.surface500)),
                            Text(_violation!.expectedOldestPalletId, style: const TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.bold, fontSize: 18, color: AppColors.emerald)),
                            const Text('Tap to use', style: TextStyle(fontSize: 10, color: AppColors.emerald)),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ],
          if (_error != null) AppAlert(message: _error!, variant: 'error'),
        ],
      ),
    );
  }
}
