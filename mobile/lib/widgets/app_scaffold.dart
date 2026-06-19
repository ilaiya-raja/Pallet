import 'package:flutter/material.dart';
import '../config/theme.dart';
import '../models/models.dart';
import 'common_widgets.dart';
import '../utils/helpers.dart';

class AppScaffold extends StatelessWidget {
  final String title;
  final Widget body;
  final Widget? floatingActionButton;
  final List<Widget>? actions;

  const AppScaffold({
    super.key,
    required this.title,
    required this.body,
    this.floatingActionButton,
    this.actions,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Image.asset('assets/images/hero-logo.png', height: 24),
            const SizedBox(width: 10),
            RichText(
              text: const TextSpan(
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: AppColors.surface900),
                children: [
                  TextSpan(text: 'Pallet'),
                  TextSpan(text: 'IQ', style: TextStyle(color: AppColors.brand)),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Container(width: 1, height: 16, color: AppColors.surface200),
            const SizedBox(width: 8),
            Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w500, color: AppColors.surface500)),
          ],
        ),
        actions: actions,
      ),
      drawer: const AppDrawer(),
      body: body,
      floatingActionButton: floatingActionButton,
      bottomNavigationBar: const AppFooter(),
    );
  }
}

class AppDrawer extends StatelessWidget {
  const AppDrawer({super.key});

  static const navItems = [
    ('/', 'Receipt Entry', Icons.add_box_outlined),
    ('/dashboard', 'FIFO Queue', Icons.dashboard_outlined),
    ('/inventory', 'Inventory', Icons.inventory_2_outlined),
    ('/issuance', 'Issuance', Icons.assignment_turned_in_outlined),
    ('/reports', 'Reports', Icons.bar_chart_outlined),
    ('/logs', 'Activity Log', Icons.history),
  ];

  @override
  Widget build(BuildContext context) {
    final currentRoute = ModalRoute.of(context)?.settings.name ?? '/';

    return Drawer(
      child: Column(
        children: [
          DrawerHeader(
            decoration: const BoxDecoration(color: Colors.white, border: Border(bottom: BorderSide(color: AppColors.surface200))),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Image.asset('assets/images/hero-logo.png', height: 32),
                const SizedBox(height: 12),
                RichText(
                  text: const TextSpan(
                    style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: AppColors.surface900),
                    children: [
                      TextSpan(text: 'Pallet'),
                      TextSpan(text: 'IQ', style: TextStyle(color: AppColors.brand)),
                    ],
                  ),
                ),
                const Text('Battery FIFO Management', style: TextStyle(fontSize: 11, color: AppColors.surface500)),
              ],
            ),
          ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
              children: navItems.map((item) {
                final isActive = currentRoute == item.$1;
                return Padding(
                  padding: const EdgeInsets.only(bottom: 4),
                  child: ListTile(
                    leading: Icon(item.$3, size: 20, color: isActive ? Colors.white : AppColors.surface600),
                    title: Text(item.$2, style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w500,
                      color: isActive ? Colors.white : AppColors.surface600,
                    )),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    tileColor: isActive ? AppColors.brand : null,
                    onTap: () {
                      Navigator.pop(context);
                      if (currentRoute != item.$1) {
                        Navigator.pushReplacementNamed(context, item.$1);
                      }
                    },
                  ),
                );
              }).toList(),
            ),
          ),
          const Divider(),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('POWERED BY', style: TextStyle(fontSize: 9, color: AppColors.surface400, letterSpacing: 1)),
                const SizedBox(height: 6),
                Image.asset('assets/images/careyu-logo.png', height: 28),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class AppFooter extends StatelessWidget {
  const AppFooter({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 8),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(top: BorderSide(color: AppColors.surface200)),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const Text('Powered by', style: TextStyle(fontSize: 10, color: AppColors.surface400)),
          const SizedBox(width: 6),
          Image.asset('assets/images/careyu-logo.png', height: 18),
        ],
      ),
    );
  }
}

class PalletListTile extends StatelessWidget {
  final Pallet pallet;
  final bool highlight;
  final VoidCallback? onIssue;
  final bool showIssueButton;

  const PalletListTile({
    super.key,
    required this.pallet,
    this.highlight = false,
    this.onIssue,
    this.showIssueButton = false,
  });

  @override
  Widget build(BuildContext context) {
    final days = pallet.daysInQueue ?? pallet.daysElapsed ?? daysSinceDispatch(pallet.dispatchDate);
    final age = getAgeLevel(days);

    return Container(
      decoration: BoxDecoration(
        color: highlight ? AppColors.emeraldLight.withValues(alpha: 0.4) : Colors.white,
        border: highlight ? const Border(left: BorderSide(color: AppColors.emerald, width: 3)) : null,
      ),
      child: ListTile(
        title: Row(
          children: [
            Text(pallet.palletId, style: const TextStyle(fontFamily: 'monospace', fontWeight: FontWeight.bold)),
            if (pallet.isOldest) ...[
              const SizedBox(width: 8),
              const AppBadge(label: 'Issue Next', colorKey: 'green'),
            ],
          ],
        ),
        subtitle: Text('Dispatch: ${formatDate(pallet.dispatchDate)} · Received: ${formatDate(pallet.entryDate)}'),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (pallet.status == 'Available')
              AppBadge(label: '${days}d', colorKey: age.colorKey),
            const SizedBox(width: 6),
            StatusBadge(status: pallet.status),
            if (showIssueButton && onIssue != null) ...[
              const SizedBox(width: 6),
              IconButton(icon: const Icon(Icons.arrow_forward, size: 18), onPressed: onIssue, color: AppColors.brand),
            ],
          ],
        ),
      ),
    );
  }
}
