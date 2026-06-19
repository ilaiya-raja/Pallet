import 'package:intl/intl.dart';

String formatDate(String? dateStr) {
  if (dateStr == null || dateStr.isEmpty) return '—';
  try {
    final date = DateTime.parse('${dateStr}T00:00:00');
    return DateFormat('dd MMM yyyy').format(date);
  } catch (_) {
    return dateStr;
  }
}

String formatTimestamp(String? iso) {
  if (iso == null || iso.isEmpty) return '—';
  try {
    final date = DateTime.parse(iso);
    return DateFormat('dd MMM yyyy, HH:mm').format(date);
  } catch (_) {
    return iso;
  }
}

String todayISO() {
  return DateFormat('yyyy-MM-dd').format(DateTime.now());
}

int daysSinceDispatch(String dispatchDate) {
  final dispatch = DateTime.parse('${dispatchDate}T00:00:00');
  final today = DateTime.now();
  final todayDate = DateTime(today.year, today.month, today.day);
  return todayDate.difference(dispatch).inDays;
}

class AgeLevel {
  final String label;
  final String colorKey;

  AgeLevel(this.label, this.colorKey);
}

AgeLevel getAgeLevel(int days) {
  if (days >= 30) return AgeLevel('Critical', 'red');
  if (days >= 14) return AgeLevel('Warning', 'amber');
  return AgeLevel('Normal', 'green');
}

String? validateQrPayload(Map<String, dynamic>? data) {
  if (data == null) {
    return 'Invalid QR data: expected battery IDs and dispatch date.';
  }
  final batteryIds = data['batteryIds'];
  if (batteryIds is! List) return 'Battery IDs must be provided as a list.';
  if (batteryIds.length != 12) {
    return 'Exactly 12 battery IDs are required (found ${batteryIds.length}).';
  }
  for (final id in batteryIds) {
    if (id is! String || id.trim().isEmpty) {
      return 'Each battery ID must be a non-empty value.';
    }
  }
  if (batteryIds.toSet().length != 12) {
    return 'Duplicate battery IDs detected.';
  }
  final dispatchDate = data['dispatchDate'];
  if (dispatchDate is! String || !_isValidDate(dispatchDate)) {
    return 'Dispatch date must be valid (YYYY-MM-DD).';
  }
  return null;
}

bool _isValidDate(String dateStr) {
  if (!RegExp(r'^\d{4}-\d{2}-\d{2}$').hasMatch(dateStr)) return false;
  try {
    DateTime.parse('${dateStr}T00:00:00');
    return true;
  } catch (_) {
    return false;
  }
}

const sampleQrPayload = {
  'batteryIds': [
    'B0001', 'B0002', 'B0003', 'B0004', 'B0005', 'B0006',
    'B0007', 'B0008', 'B0009', 'B0010', 'B0011', 'B0012',
  ],
  'dispatchDate': '2026-06-01',
};
