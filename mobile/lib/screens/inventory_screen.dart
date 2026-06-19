import 'package:flutter/material.dart';
import '../config/theme.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../utils/helpers.dart';
import '../widgets/app_scaffold.dart';
import '../widgets/common_widgets.dart';

class InventoryScreen extends StatefulWidget {
  const InventoryScreen({super.key});

  @override
  State<InventoryScreen> createState() => _InventoryScreenState();
}

class _InventoryScreenState extends State<InventoryScreen> {
  final _api = ApiService();
  InventoryData? _data;
  bool _loading = true;
  String? _error;
  String _filter = 'all';
  String? _expanded;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final data = await _api.getInventory();
      setState(() { _data = data; _loading = false; });
    } on ApiException catch (e) {
      setState(() { _error = e.message; _loading = false; });
    }
  }

  List<Pallet> get _filtered {
    if (_data == null) return [];
    if (_filter == 'all') return _data!.pallets;
    return _data!.pallets.where((p) => p.status == _filter).toList();
  }

  @override
  Widget build(BuildContext context) {
    final summary = _data?.summary;

    return AppScaffold(
      title: 'Inventory',
      actions: [IconButton(icon: const Icon(Icons.refresh), onPressed: _load)],
      body: _loading
          ? const Center(child: CircularProgressIndicator(color: AppColors.brand))
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  const PageHeader(
                    title: 'Inventory',
                    description: 'Complete view of all battery pallets — available and issued.',
                  ),
                  if (_error != null) AppAlert(message: _error!, variant: 'error'),
                  if (summary != null) ...[
                    GridView.count(
                      crossAxisCount: 2,
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      mainAxisSpacing: 10,
                      crossAxisSpacing: 10,
                      childAspectRatio: 1.5,
                      children: [
                        StatCard(icon: Icons.inventory_2, label: 'Total Pallets', value: '${summary.totalPallets}', iconBg: AppColors.brandLight, iconColor: AppColors.brand),
                        StatCard(icon: Icons.schedule, label: 'Available', value: '${summary.availablePallets}', sub: '${summary.availableBatteries} batteries', iconBg: AppColors.amberLight, iconColor: AppColors.amber),
                        StatCard(icon: Icons.check_circle_outline, label: 'Issued', value: '${summary.issuedPallets}', sub: '${summary.issuedBatteries} batteries', iconBg: AppColors.emeraldLight, iconColor: AppColors.emerald),
                        StatCard(icon: Icons.battery_charging_full, label: 'Total Batteries', value: '${summary.totalBatteries}', sub: summary.oldestAvailable != null ? 'Next: ${summary.oldestAvailable}' : null, iconBg: AppColors.surface100, iconColor: AppColors.surface600),
                      ],
                    ),
                    const SizedBox(height: 12),
                  ],
                  Row(
                    children: ['all', 'Available', 'Issued'].map((f) {
                      final label = f == 'all' ? 'All' : f;
                      final selected = _filter == f;
                      return Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: FilterChip(
                          label: Text(label),
                          selected: selected,
                          selectedColor: AppColors.brand,
                          labelStyle: TextStyle(color: selected ? Colors.white : AppColors.surface600, fontSize: 12),
                          onSelected: (_) => setState(() => _filter = f),
                        ),
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 12),
                  if (_filtered.isEmpty)
                    const EmptyState(icon: Icons.inventory_2_outlined, title: 'No inventory', description: 'Receive a pallet to start.')
                  else
                    Card(
                      clipBehavior: Clip.antiAlias,
                      child: Column(
                        children: _filtered.map((p) {
                          final highlight = p.status == 'Available' && p.palletId == summary?.oldestAvailable;
                          final expanded = _expanded == p.palletId;
                          return Column(
                            children: [
                              ListTile(
                                leading: Icon(expanded ? Icons.expand_more : Icons.chevron_right, size: 20),
                                title: Row(
                                  children: [
                                    Text(p.palletId, style: const TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.bold)),
                                    const SizedBox(width: 8),
                                    StatusBadge(status: p.status),
                                  ],
                                ),
                                subtitle: Text('${formatDate(p.dispatchDate)} · ${formatDate(p.entryDate)}'),
                                tileColor: highlight ? AppColors.emeraldLight.withValues(alpha: 0.4) : null,
                                onTap: () => setState(() => _expanded = expanded ? null : p.palletId),
                              ),
                              if (expanded)
                                Padding(
                                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
                                  child: BatteryIdGrid(batteryIds: p.batteryIds),
                                ),
                            ],
                          );
                        }).toList(),
                      ),
                    ),
                ],
              ),
            ),
    );
  }
}
