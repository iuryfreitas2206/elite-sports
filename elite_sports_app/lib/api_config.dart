// Configure a URL publica HTTPS com --dart-define=ELITE_API_URL=https://... .
// O endereco local funciona no Android em debug com adb reverse tcp:5257 tcp:5257.
class ApiConfig {
  static const baseUrl = String.fromEnvironment('ELITE_API_URL',
      defaultValue: 'http://127.0.0.1:5257');
}
