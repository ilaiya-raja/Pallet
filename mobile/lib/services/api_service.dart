import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config/api_config.dart';
import '../models/models.dart';

class ApiService {
  final String baseUrl;

  ApiService({String? baseUrl}) : baseUrl = baseUrl ?? ApiConfig.baseUrl;

  Future<dynamic> _get(String path) async {
    final response = await http.get(Uri.parse('$baseUrl$path'));
    return _handleResponse(response);
  }

  Future<dynamic> _post(String path, Map<String, dynamic> body) async {
    final response = await http.post(
      Uri.parse('$baseUrl$path'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(body),
    );
    return _handleResponse(response);
  }

  dynamic _handleResponse(http.Response response) {
    dynamic body;
    if (response.body.isNotEmpty) {
      body = jsonDecode(response.body);
    }

    if (response.statusCode >= 400) {
      final data = body is Map<String, dynamic> ? body : <String, dynamic>{};
      if (response.statusCode == 409) {
        throw ApiException(
          data['message'] as String? ?? 'FIFO Violation',
          409,
          data,
        );
      }
      final error = data['error'] as String? ?? data['message'] as String? ?? 'Request failed';
      throw ApiException(error, response.statusCode, data);
    }

    return body;
  }

  Future<Pallet> createPallet({
    required List<String> batteryIds,
    required String dispatchDate,
    required String entryDate,
  }) async {
    final data = await _post('/pallets', {
      'batteryIds': batteryIds,
      'dispatchDate': dispatchDate,
      'entryDate': entryDate,
    });
    return Pallet.fromJson(data as Map<String, dynamic>);
  }

  Future<List<Pallet>> getAvailablePallets() async {
    final data = await _get('/pallets?status=Available');
    return (data as List<dynamic>)
        .map((e) => Pallet.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<Pallet> issuePallet(String palletId, String issuanceDate) async {
    final data = await _post('/pallets/$palletId/issue', {
      'issuanceDate': issuanceDate,
    });
    return Pallet.fromJson(data as Map<String, dynamic>);
  }

  Future<List<Pallet>> getAvailableReport() async {
    final data = await _get('/reports/available');
    return (data as List<dynamic>)
        .map((e) => Pallet.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<Pallet>> getIssuedReport() async {
    final data = await _get('/reports/issued');
    return (data as List<dynamic>)
        .map((e) => Pallet.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<Pallet>> getAgeingReport() async {
    final data = await _get('/reports/ageing');
    return (data as List<dynamic>)
        .map((e) => Pallet.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<InventoryData> getInventory() async {
    final data = await _get('/inventory');
    return InventoryData.fromJson(data as Map<String, dynamic>);
  }

  Future<List<ActivityLogEntry>> getLogs({
    String? action,
    String? palletId,
    int limit = 100,
  }) async {
    final params = <String, String>{'limit': limit.toString()};
    if (action != null && action.isNotEmpty) params['action'] = action;
    if (palletId != null && palletId.isNotEmpty) params['palletId'] = palletId;
    final query = params.entries.map((e) => '${e.key}=${Uri.encodeComponent(e.value)}').join('&');
    final data = await _get('/logs?$query');
    return (data as List<dynamic>)
        .map((e) => ActivityLogEntry.fromJson(e as Map<String, dynamic>))
        .toList();
  }
}
