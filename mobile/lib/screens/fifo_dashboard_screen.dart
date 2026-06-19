import 'package:flutter/material.dart';
import '../config/theme.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../utils/helpers.dart';
import '../widgets/app_scaffold.dart';
import '../widgets/common_widgets.dart';

class FifoDashboardScreen extends StatefulWidget {
  const FifoDashboardScreen({super.key});

  @override
  State<FifoDashboardScreen> createState() => _FifoDashboardScreenState();
}

class _FifoDashboardScreenState extends State<FifoDashboardScreen> {
  final _api = ApiService();
  List<Pallet> _pallets = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final pallets = await _api.getAvailablePallets();
      setState(() { _pallets = pallets; _loading = false; });
    } on ApiException catch (e) {
      setState(() { _error = e.message; _loading = false; });
    }
  }

  Pallet? get _oldest => _pallets.isEmpty ? null : _pallets.firstWhere((p) => p.isOldest, orElse: () => _pallets.first);

  int get _avgAge {
    if (_pallets.isEmpty) return 0;
    final total = _pallets.fold<int>(0, (sum, p) => sum + daysSinceDispatch(p.dispatchDate));
    return (total / _pallets.length).round();
  }

  @override
  Widget build(BuildContext context) {
    return AppScaffold(
      title: 'FIFO Queue',
      actions: [
        IconButton(icon: const Icon(Icons.refresh), onPressed: _load),
      ],
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.brand))
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  const PageHeader(
                    title: 'FIFO Queue',
                    description: 'Available pallets sorted by dispatch date (oldest first).',
                  ),
                  if (_error != null) ...[
                    AppAlert(message: _error!, variant: 'error'),
                    const SizedBox(height: 12),
                  ],
                  GridView.count(
                    crossAxisCount: 2,
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    mainAxisSpacing: 10,
                    crossAxisSpacing: 10,
                    childAspectRatio: 1.6,
                    children: [
                      StatCard(icon: Icons.inventory_2, label: 'Available', value: '${_pallets.length}', iconBg: AppColors.brandLight, iconColor: AppColors.brand),
                      StatCard(icon: Icons.schedule, label: 'Avg. Age', value: '$_avgAge days', iconBg: AppColors.amberLight, iconColor: AppColors.amber),
                      StatCard(icon: Icons.arrow_forward, label: 'Next to Issue', value: _oldest?.palletId ?? '—', iconBg: AppColors.emeraldLight, iconColor: AppColors.emerald),
                    ],
                  ),
                  const SizedBox(height: 16),
                  FifoPriorityCard(
                    pallet: _oldest,
                    onIssue: _oldest != null
                        ? () => Navigator.pushReplacementNamed(context, '/issuance', arguments: _oldest!.palletId)
                        : null,
                  ),
                  const SizedBox(height: 16),
                  if (_pallets.isEmpty)
                    const EmptyState(
                      icon: Icons.inventory_2_outlined,
                      title: 'Queue is empty',
                      description: 'No available pallets. Receive a pallet to start.',
                    )
                  else
                    Card(
                      clipBehavior: Clip.antiAlias,
                      child: Column(
                        children: _pallets.map((p) => PalletListTile(
                          pallet: p,
                          highlight: p.isOldest,
                          showIssueButton: p.isOldest,
                          onIssue: () => Navigator.pushReplacementNamed(context, '/issuance', arguments: p.palletId),
                        )).toList(),
                      ),
                    ),
                ],
              ),
            ),
    );
  }
}
