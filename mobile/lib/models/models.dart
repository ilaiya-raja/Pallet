class Pallet {
  final String palletId;
  final List<String> batteryIds;
  final String dispatchDate;
  final String entryDate;
  final String status;
  final String? issuanceDate;
  final bool isOldest;
  final int? daysElapsed;
  final int? daysInQueue;
  final int? batteryCount;

  Pallet({
    required this.palletId,
    required this.batteryIds,
    required this.dispatchDate,
    required this.entryDate,
    required this.status,
    this.issuanceDate,
    this.isOldest = false,
    this.daysElapsed,
    this.daysInQueue,
    this.batteryCount,
  });

  factory Pallet.fromJson(Map<String, dynamic> json) {
    return Pallet(
      palletId: json['palletId'] as String,
      batteryIds: List<String>.from(json['batteryIds'] ?? []),
      dispatchDate: json['dispatchDate'] as String,
      entryDate: json['entryDate'] as String,
      status: json['status'] as String,
      issuanceDate: json['issuanceDate'] as String?,
      isOldest: json['isOldest'] as bool? ?? false,
      daysElapsed: json['daysElapsed'] as int?,
      daysInQueue: json['daysInQueue'] as int?,
      batteryCount: json['batteryCount'] as int?,
    );
  }
}

class InventorySummary {
  final int totalPallets;
  final int availablePallets;
  final int issuedPallets;
  final int totalBatteries;
  final int availableBatteries;
  final int issuedBatteries;
  final String? oldestAvailable;

  InventorySummary({
    required this.totalPallets,
    required this.availablePallets,
    required this.issuedPallets,
    required this.totalBatteries,
    required this.availableBatteries,
    required this.issuedBatteries,
    this.oldestAvailable,
  });

  factory InventorySummary.fromJson(Map<String, dynamic> json) {
    return InventorySummary(
      totalPallets: json['totalPallets'] as int? ?? 0,
      availablePallets: json['availablePallets'] as int? ?? 0,
      issuedPallets: json['issuedPallets'] as int? ?? 0,
      totalBatteries: json['totalBatteries'] as int? ?? 0,
      availableBatteries: json['availableBatteries'] as int? ?? 0,
      issuedBatteries: json['issuedBatteries'] as int? ?? 0,
      oldestAvailable: json['oldestAvailable'] as String?,
    );
  }
}

class InventoryData {
  final InventorySummary summary;
  final List<Pallet> pallets;

  InventoryData({required this.summary, required this.pallets});

  factory InventoryData.fromJson(Map<String, dynamic> json) {
    return InventoryData(
      summary: InventorySummary.fromJson(json['summary'] as Map<String, dynamic>),
      pallets: (json['pallets'] as List<dynamic>)
          .map((e) => Pallet.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}

class ActivityLogEntry {
  final String id;
  final String action;
  final String palletId;
  final String message;
  final String? timestamp;
  final Map<String, dynamic>? details;

  ActivityLogEntry({
    required this.id,
    required this.action,
    required this.palletId,
    required this.message,
    this.timestamp,
    this.details,
  });

  factory ActivityLogEntry.fromJson(Map<String, dynamic> json) {
    return ActivityLogEntry(
      id: json['id'] as String,
      action: json['action'] as String,
      palletId: json['palletId'] as String,
      message: json['message'] as String,
      timestamp: json['timestamp'] as String?,
      details: json['details'] as Map<String, dynamic>?,
    );
  }
}

class FifoViolation {
  final String message;
  final String expectedOldestPalletId;
  final String scannedPalletId;

  FifoViolation({
    required this.message,
    required this.expectedOldestPalletId,
    required this.scannedPalletId,
  });

  factory FifoViolation.fromJson(Map<String, dynamic> json) {
    return FifoViolation(
      message: json['message'] as String,
      expectedOldestPalletId: json['expectedOldestPalletId'] as String,
      scannedPalletId: json['scannedPalletId'] as String,
    );
  }
}

class ApiException implements Exception {
  final String message;
  final int status;
  final Map<String, dynamic>? data;

  ApiException(this.message, this.status, [this.data]);

  bool get isFifoViolation =>
      status == 409 && data?['error'] == 'FIFO_VIOLATION';

  FifoViolation? get fifoViolation =>
      isFifoViolation ? FifoViolation.fromJson(data!) : null;
}
