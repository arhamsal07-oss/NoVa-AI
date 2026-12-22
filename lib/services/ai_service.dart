
import 'dart:convert';
import 'package:http/http.dart' as http;

class AIService {
  static const String _apiUrl =
      'https://YOUR_BACKEND_URL/chat';

  Future<String> sendMessage(String message) async {
    try {
      final response = await http.post(
        Uri.parse(_apiUrl),
        headers: {
          'Content-Type': 'application/json',
        },
        body: jsonEncode({
          'message': message,
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['reply'] ?? 'No response received.';
      }

      return 'AI server error: ${response.statusCode}';
    } catch (e) {
      return 'Connection error. Please try again.';
    }
  }
}
