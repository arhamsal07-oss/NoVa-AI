import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;

class AIService {
  static const String _apiUrl =
      'https://nova-ai-assistant-6j7m.onrender.com/chat';

  Future<String> sendMessage(String message) async {
    try {
      final response = await http
          .post(
            Uri.parse(_apiUrl),
            headers: {
              'Content-Type': 'application/json',
            },
            body: jsonEncode({
              'message': message,
            }),
          )
          .timeout(const Duration(seconds: 90));

      Map<String, dynamic>? data;
      try {
        final decoded = jsonDecode(response.body);
        if (decoded is Map<String, dynamic>) {
          data = decoded;
        }
      } catch (_) {
        return 'Non-JSON (${response.statusCode}): ${response.body}';
      }

      if (response.statusCode == 200) {
        return data?['reply']?.toString() ??
            'No response received from NoVa AI.';
      }

      return data?['error']?.toString() ??
          'Server error: ${response.statusCode}';
    } on TimeoutException {
      return 'Request timed out (Render server waking up or slow).';
    } catch (e) {
      return 'Connection error: $e';
    }
  }
}
