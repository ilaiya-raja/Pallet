import 'package:flutter/material.dart';
import 'config/theme.dart';
import 'screens/receipt_entry_screen.dart';
import 'screens/fifo_dashboard_screen.dart';
import 'screens/inventory_screen.dart';
import 'screens/issuance_screen.dart';
import 'screens/reports_screen.dart';
import 'screens/activity_log_screen.dart';

class PalletIQApp extends StatelessWidget {
  const PalletIQApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'PalletIQ',
      theme: AppTheme.light,
      debugShowCheckedModeBanner: false,
      initialRoute: '/',
      routes: {
        '/': (_) => const ReceiptEntryScreen(),
        '/dashboard': (_) => const FifoDashboardScreen(),
        '/inventory': (_) => const InventoryScreen(),
        '/issuance': (_) => const IssuanceScreen(),
        '/reports': (_) => const ReportsScreen(),
        '/logs': (_) => const ActivityLogScreen(),
      },
    );
  }
}
