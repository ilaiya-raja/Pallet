import 'package:flutter/material.dart';
import '../config/theme.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import '../utils/helpers.dart';
import '../widgets/app_scaffold.dart';
import '../widgets/common_widgets.dart';

class ActivityLogScreen extends StatefulWidget {
  const ActivityLogScreen({super.key});

  @override
  State<ActivityLogScreen> createState() => _ActivityLogScreenState();
}

class _ActivityLogScreenState extends State<ActivityLogScreen> {
  final _api = ApiService();
  final _searchController = TextEditingController();
  List<ActivityLogEntry> _logs = [];
  bool _loading = true;
  String? _error;
  String _actionFilter = '';

  static const _actions = [
    ('', 'All'),
    ('RECEIPT', 'Receipt'),
    ('ISSUANCE', 'Issuance'),
    ('FIFO_VIOLATION', 'FIFO Violation'),
  ];

  static const _actionLabels = {
    'RECEIPT': 'Receipt',
    'ISSUANCE': 'Issuance',
    'FIFO_VIOLATION': 'FIFO Violation',
  };

  static const _actionColors = {
    'RECEIPT': 'green',
    'ISSUANCE': 'blue',
    'FIFO_VIOLATION': 'red',
  };

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() { _loading = true; _error = null; });
    try {
      final logs = await _api.getLogs(
        action: _actionFilter.isEmpty ? null : _actionFilter,
        palletId: _searchController.text.trim().isEmpty ? null : _searchController.text.trim(),
      );
      setState(() { _logs = logs; _loading = false; });
    } on ApiException catch (e) {
      setState(() { _error = e.message; _loading = false; });
    }
  }

  @override
  Widget build(BuildContext context) {
    return AppScaffold(
      title: 'Activity Log',
      actions: [IconButton(icon: const Icon(Icons.refresh), onPressed: _load)],
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 12, 12, 0),
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: _actions.map((a) {
                  final selected = _actionFilter == a.$1;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: FilterChip(
                      label: Text(a.$2),
                      selected: selected,
                      selectedColor: AppColors.brand,
                      labelStyle: TextStyle(color: selected ? Colors.white : AppColors.surface600, fontSize: 12),
                      onSelected: (_) {
                        setState(() => _actionFilter = a.$1);
                        _load();
                      },
                    ),
                  );
                }).toList(),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(12),
            child: TextField(
              controller: _searchController,
              decoration: InputDecoration(
                hintText: 'Filter by pallet ID...',
                prefixIcon: const Icon(Icons.search, size: 20),
                suffixIcon: IconButton(icon: const Icon(Icons.clear, size: 18), onPressed: () { _searchController.clear(); _load(); }),
              ),
              textCapitalization: TextCapitalization.characters,
              style: const TextStyle(fontFamily: 'monospace'),
              onSubmitted: (_) => _load(),
            ),
          ),
          if (_error != null)
            Padding(padding: const EdgeInsets.symmetric(horizontal: 12), child: AppAlert(message: _error!, variant: 'error')),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator(color: AppColors.brand))
                : _logs.isEmpty
                    ? const EmptyState(icon: Icons.history, title: 'No activity yet', description: 'Operations will be logged here.')
                    : RefreshIndicator(
                        onRefresh: _load,
                        child: ListView.builder(
                          itemCount: _logs.length,
                          itemBuilder: (context, i) {
                            final log = _logs[i];
                            final colorKey = _actionColors[log.action] ?? 'slate';
                            return Card(
                              margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                              color: log.action == 'FIFO_VIOLATION' ? AppColors.redLight.withValues(alpha: 0.3) : null,
                              child: ListTile(
                                title: Row(
                                  children: [
                                    AppBadge(label: _actionLabels[log.action] ?? log.action, colorKey: colorKey),
                                    const SizedBox(width: 8),
                                    Text(log.palletId, style: const TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.bold, fontSize: 13)),
                                  ],
                                ),
                                subtitle: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(log.message, style: const TextStyle(fontSize: 12)),
                                    Text(formatTimestamp(log.timestamp), style: const TextStyle(fontSize: 10, color: AppColors.surface400)),
                                  ],
                                ),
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
