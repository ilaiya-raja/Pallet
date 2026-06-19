import 'package:flutter/material.dart';
import '../config/theme.dart';

class AppBadge extends StatelessWidget {
  final String label;
  final String colorKey;

  const AppBadge({super.key, required this.label, this.colorKey = 'slate'});

  @override
  Widget build(BuildContext context) {
    final colors = _colors[colorKey] ?? _colors['slate']!;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: colors.bg,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: colors.border),
      ),
      child: Text(
        label,
        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: colors.text),
      ),
    );
  }
}

class _BadgeColors {
  final Color bg;
  final Color text;
  final Color border;
  const _BadgeColors(this.bg, this.text, this.border);
}

const _colors = {
  'green': _BadgeColors(AppColors.emeraldLight, AppColors.emerald, Color(0xFFA7F3D0)),
  'amber': _BadgeColors(AppColors.amberLight, AppColors.amber, Color(0xFFFDE68A)),
  'red': _BadgeColors(AppColors.redLight, AppColors.red, Color(0xFFFECACA)),
  'blue': _BadgeColors(Color(0xFFD9E6FF), Color(0xFF1A44F5), Color(0xFFBCD4FF)),
  'slate': _BadgeColors(AppColors.surface100, AppColors.surface600, AppColors.surface200),
};

class StatusBadge extends StatelessWidget {
  final String status;
  const StatusBadge({super.key, required this.status});

  @override
  Widget build(BuildContext context) {
    return AppBadge(
      label: status,
      colorKey: status == 'Available' ? 'green' : 'slate',
    );
  }
}

class PageHeader extends StatelessWidget {
  final String title;
  final String description;
  final Widget? action;

  const PageHeader({
    super.key,
    required this.title,
    required this.description,
    this.action,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 20),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: AppColors.surface900)),
                const SizedBox(height: 4),
                Text(description, style: const TextStyle(fontSize: 13, color: AppColors.surface500)),
              ],
            ),
          ),
          if (action != null) action!,
        ],
      ),
    );
  }
}

class StatCard extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final String? sub;
  final Color iconBg;
  final Color iconColor;

  const StatCard({
    super.key,
    required this.icon,
    required this.label,
    required this.value,
    this.sub,
    required this.iconBg,
    required this.iconColor,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Row(
          children: [
            Container(
              width: 44,
              height: 44,
              decoration: BoxDecoration(color: iconBg, borderRadius: BorderRadius.circular(12)),
              child: Icon(icon, color: iconColor, size: 22),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(label, style: const TextStyle(fontSize: 11, color: AppColors.surface500, fontWeight: FontWeight.w500)),
                  Text(value, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: AppColors.surface900)),
                  if (sub != null)
                    Text(sub!, style: const TextStyle(fontSize: 10, color: AppColors.surface400)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class EmptyState extends StatelessWidget {
  final IconData icon;
  final String title;
  final String description;
  final Widget? action;

  const EmptyState({
    super.key,
    required this.icon,
    required this.title,
    required this.description,
    this.action,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(40),
      child: Column(
        children: [
          Icon(icon, size: 48, color: AppColors.surface400.withValues(alpha: 0.5)),
          const SizedBox(height: 12),
          Text(title, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
          const SizedBox(height: 4),
          Text(description, textAlign: TextAlign.center, style: const TextStyle(fontSize: 13, color: AppColors.surface500)),
          if (action != null) ...[const SizedBox(height: 16), action!],
        ],
      ),
    );
  }
}

class AppAlert extends StatelessWidget {
  final String? title;
  final String message;
  final String variant;

  const AppAlert({super.key, this.title, required this.message, this.variant = 'info'});

  @override
  Widget build(BuildContext context) {
    final colors = {
      'error': (AppColors.redLight, AppColors.red, const Color(0xFFFECACA)),
      'success': (AppColors.emeraldLight, AppColors.emerald, const Color(0xFFA7F3D0)),
      'warning': (AppColors.amberLight, AppColors.amber, const Color(0xFFFDE68A)),
      'info': (const Color(0xFFEEF4FF), AppColors.brand, const Color(0xFFBCD4FF)),
    }[variant]!;

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: colors.$1,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: colors.$3),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (title != null)
            Text(title!, style: TextStyle(fontWeight: FontWeight.w600, color: colors.$2, fontSize: 13)),
          Text(message, style: TextStyle(fontSize: 13, color: colors.$2)),
        ],
      ),
    );
  }
}

class BatteryIdGrid extends StatelessWidget {
  final List<String> batteryIds;

  const BatteryIdGrid({super.key, required this.batteryIds});

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: batteryIds.map((id) => Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: AppColors.surface50,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: AppColors.surface200),
        ),
        child: Text(id, style: const TextStyle(fontSize: 11, fontFamily: 'monospace', fontWeight: FontWeight.w500)),
      )).toList(),
    );
  }
}

class FifoPriorityCard extends StatelessWidget {
  final dynamic pallet;
  final VoidCallback? onIssue;

  const FifoPriorityCard({super.key, this.pallet, this.onIssue});

  @override
  Widget build(BuildContext context) {
    if (pallet == null) {
      return Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Container(
                width: 48, height: 48,
                decoration: BoxDecoration(color: AppColors.surface100, borderRadius: BorderRadius.circular(12)),
                child: const Icon(Icons.inventory_2_outlined, color: AppColors.surface400),
              ),
              const SizedBox(width: 14),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('No pallets in queue', style: TextStyle(fontWeight: FontWeight.w600)),
                    Text('Receive a pallet to begin FIFO tracking.', style: TextStyle(fontSize: 12, color: AppColors.surface500)),
                  ],
                ),
              ),
            ],
          ),
        ),
      );
    }

    return Card(
      color: AppColors.emeraldLight.withValues(alpha: 0.3),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Container(
              width: 48, height: 48,
              decoration: BoxDecoration(
                color: AppColors.emerald,
                borderRadius: BorderRadius.circular(12),
                boxShadow: [BoxShadow(color: AppColors.emerald.withValues(alpha: 0.3), blurRadius: 8, offset: const Offset(0, 4))],
              ),
              child: const Icon(Icons.inventory_2, color: Colors.white),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const AppBadge(label: 'Next to Issue', colorKey: 'green'),
                  const SizedBox(height: 4),
                  Text(
                    pallet.palletId,
                    style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold, fontFamily: 'monospace'),
                  ),
                  Text(
                    'Dispatched ${formatDate(pallet.dispatchDate)} · Received ${formatDate(pallet.entryDate)}',
                    style: const TextStyle(fontSize: 11, color: AppColors.surface500),
                  ),
                ],
              ),
            ),
            if (onIssue != null)
              ElevatedButton(
                onPressed: onIssue,
                child: const Text('Issue Now'),
              ),
          ],
        ),
      ),
    );
  }

  String formatDate(String d) {
    try {
      final date = DateTime.parse('${d}T00:00:00');
      return '${date.day.toString().padLeft(2, '0')} ${_months[date.month - 1]} ${date.year}';
    } catch (_) {
      return d;
    }
  }
}

const _months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
