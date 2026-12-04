import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'api_config.dart';

class SessaoUsuario {
  static const _chave = 'usuarioLogado';
  static const _token = 'elite_access_token';
  static const _expira = 'elite_access_expira';
  static const _origem = 'elite_api_origem';
  static final SharedPreferencesAsync _preferencias = SharedPreferencesAsync();
  static const FlutterSecureStorage _seguro = FlutterSecureStorage();

  static Future<String?> _tokenValido() async {
    final token = await _seguro.read(key: _token);
    final expira = DateTime.tryParse(await _seguro.read(key: _expira) ?? '');
    final origem = await _seguro.read(key: _origem);
    if (token == null || token.isEmpty || expira == null ||
        !expira.isAfter(DateTime.now()) || origem != ApiConfig.baseUrl) {
      await sair();
      return null;
    }
    return token;
  }

  static Future<Map<String, String>> headers() async {
    final token = await _tokenValido();
    return {'Content-Type': 'application/json; charset=UTF-8',
      if (token != null) 'Authorization': 'Bearer $token'};
  }

  static Future<Map<String, dynamic>?> ler() async {
    if (await _tokenValido() == null) return null;
    final texto = await _preferencias.getString(_chave);
    if (texto == null) return null;
    try {
      final dados = jsonDecode(texto);
      if (dados is! Map<String, dynamic> || dados['id_usuario'] == null) return null;
      return dados;
    } catch (_) { return null; }
  }

  static Future<void> salvarLogin(Map<String, dynamic> usuario, String token, String expira) async {
    await sair();
    if (DateTime.tryParse(expira) == null) throw const FormatException('Validade da sessao invalida.');
    await salvar(usuario);
    await _seguro.write(key: _expira, value: expira);
    await _seguro.write(key: _origem, value: ApiConfig.baseUrl);
    await _seguro.write(key: _token, value: token);
  }

  static Future<void> salvar(Map<String, dynamic> usuario) async {
    if (usuario['id_usuario'] == null) throw const FormatException('ID de usuario invalido.');
    final dados = <String, dynamic>{
      'id_usuario': usuario['id_usuario'],
      'nome': usuario['nome']?.toString() ?? '',
      'email': usuario['email']?.toString() ?? '',
      'telefone': usuario['telefone']?.toString() ?? '',
    };
    await _preferencias.setString(_chave, jsonEncode(dados));
  }

  static Future<void> sair() async {
    await _seguro.delete(key: _token);
    await _seguro.delete(key: _expira);
    await _seguro.delete(key: _origem);
    await _preferencias.remove(_chave);
  }
}
