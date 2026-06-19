import 'package:flutter/material.dart';
import '../config/theme.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../utils/helpers.dart';
import '../widgets/app_scaffold.dart';
import '../widgets/common_widgets.dart';

class ReportsScreen extends StatefulWidget {
  const ReportsScreen({super.key});

  @override
  State<ReportsScreen> createState() => _ReportsScreenState();
}

class _ReportsScreenState extends State<ReportsScreen> with SingleTickerProviderStateMixin {
  final _api = ApiService();
  late TabController _tabController;
  List<Pallet> _data = [];
  bool _loading = true;
  String? _error;
  final _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _tabController.addListener(() {
      if (!_tabController.indexIsChanging) _load();
    });
    _load();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      List<Pallet> data;
      switch (_tabController.index) {
        case 1:
          data = await _api.getIssuedReport();
        case 2:
          data = await _api.getAgeingReport();
        default:
          data = await _api.getAvailableReport();
      }
      setState(() { _data = data; _loading = false; });
    } on ApiException catch (e) {
      setState(() { _error = e.message; _loading = false; });
    }
  }

  List<Pallet> get _filtered {
    final q = _searchController.text.trim().toLowerCase();
    if (q.isEmpty) return _data;
    return _data.where((p) => p.palletId.toLowerCase().contains(q)).toList();
  }

  @override
  Widget build(BuildContext context) {
    return AppScaffold(
      title: 'Reports',
      body: Column(
        children: [
          TabBar(
            controller: _tabController,
            labelColor: AppColors.brand,
            unselectedLabelColor: AppColors.surface500,
            indicatorColor: AppColors.brand,
            tabs: const [
              Tab(text: 'Available'),
              Tab(text: 'Issued'),
              Tab(text: 'Ageing'),
            ],
          ),
          Padding(
            padding: const EdgeInsets.all(12),
            child: TextField(
              controller: _searchController,
              decoration: const InputDecoration(
                hintText: 'Search by pallet ID...',
                prefixIcon: Icon(Icons.search, size: 20),
              ),
              style: const TextStyle(fontFamily: 'monospace'),
              onChanged: (_) => setState(() {}),
            ),
          ),
                  if (_error != null) ...[
                    Padding(padding: const EdgeInsets.all(12), child: AppAlert(message: _error!, variant: 'error')),
                  ],
                  Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator(color: AppColors.brand))
                : RefreshIndicator(
                    onRefresh: _load,
                    child: _filtered.isEmpty
                        ? ListView(children: const [
                            EmptyState(icon: Icons.bar_chart, title: 'No records', description: 'Data will appear once pallets are received or issued.'),
                          ])
                        : ListView.builder(
                            itemCount: _filtered.length,
                            itemBuilder: (context, i) {
                              final p = _filtered[i];
                              final tab = _tabController.index;
                              final days = p.daysElapsed ?? daysSinceDispatch(p.dispatchDate);
                              final age = getAgeLevel(days);

                              return Card(
                                margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                                color: tab == 2 && days >= 30 ? AppColors.redLight.withValues(alpha: 0.3) : null,
                                child: ListTile(
                                  title: Text(p.palletId, style: const TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.bold)),
                                  subtitle: Text(
                                    tab == 1
                                        ? 'Issued: ${formatDate(p.issuanceDate)}'
                                        : 'Dispatch: ${formatDate(p.dispatchDate)} · Received: ${formatDate(p.entryDate)}',
                                  ),
                                  trailing: tab == 2
                                      ? AppBadge(label: '$days days', colorKey: age.colorKey)
                                      : StatusBadge(status: p.status),
                                ),
                              );
                            },
                          ),
                  ),
          ),
        ],
      ),
    );
  }
}
