import 'package:flutter/material.dart';

import 'carrinho_page.dart';
import 'catalogo_page.dart';
import 'login_page.dart';
import 'meus_pedidos_page.dart';
import 'minha_conta_page.dart';
import 'sessao_usuario.dart';

/// Cabecalho visual compartilhado das telas de produto e carrinho.
class CabecalhoLoja extends StatefulWidget implements PreferredSizeWidget {
  final bool noCarrinho;
  final bool mostrarMenu;
  final VoidCallback? atualizar;

  const CabecalhoLoja({super.key, this.noCarrinho = false,
    this.mostrarMenu = false, this.atualizar});

  @override
  Size get preferredSize => Size.fromHeight(mostrarMenu ? 104 : 56);

  @override
  State<CabecalhoLoja> createState() => _CabecalhoLojaState();
}

class _CabecalhoLojaState extends State<CabecalhoLoja> {
  static const roxo = Color(0xFFA855F7);

  void _inicio() => Navigator.of(context).popUntil((rota) => rota.isFirst);

  Future<void> _abrir(Widget pagina) async {
    await Navigator.of(context).push(MaterialPageRoute(builder: (_) => pagina));
    if (mounted) setState(() {});
  }

  Future<void> _acaoConta(String acao) async {
    final usuario = await SessaoUsuario.ler();
    if (!mounted) return;
    if (usuario == null) {
      await _abrir(const LoginPage());
    } else if (acao == 'sair') {
      await SessaoUsuario.sair();
      if (mounted) _inicio();
    } else if (acao == 'pedidos') {
      await _abrir(const MeusPedidosPage());
    } else {
      await _abrir(const MinhaContaPage());
    }
  }

  Widget _acao(IconData icone, String texto, VoidCallback? clicar, bool largo) {
    if (largo) {
      return TextButton.icon(onPressed: clicar, icon: Icon(icone, size: 20),
        label: Text(texto), style: TextButton.styleFrom(foregroundColor: Colors.white));
    }
    return IconButton(tooltip: texto, onPressed: clicar, icon: Icon(icone));
  }

  @override
  Widget build(BuildContext context) {
    final largura = MediaQuery.sizeOf(context).width;
    final largo = largura >= 850;
    return AppBar(
      automaticallyImplyLeading: false,
      centerTitle: false,
      toolbarHeight: 56,
      titleSpacing: largura < 500 ? 10 : 28,
      backgroundColor: const Color(0xFF09090B),
      foregroundColor: Colors.white,
      surfaceTintColor: Colors.transparent,
      title: InkWell(
        onTap: _inicio,
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Image.asset('assets/img/logo.png', width: 34, height: 34,
            fit: BoxFit.contain),
          if (largura >= 390) ...[
            const SizedBox(width: 8),
            const Flexible(child: Text.rich(TextSpan(children: [
              TextSpan(text: 'Elite ', style: TextStyle(color: Colors.white)),
              TextSpan(text: 'Sports', style: TextStyle(color: roxo)),
            ]), maxLines: 1, overflow: TextOverflow.ellipsis,
              style: TextStyle(fontSize: 21, fontWeight: FontWeight.w800))),
          ],
        ]),
      ),
      actions: [
        _acao(Icons.arrow_back, 'Voltar', () => Navigator.of(context).maybePop(), largo),
        if (largura >= 500) _acao(Icons.home_outlined, 'Início', _inicio, largo),
        FutureBuilder<Map<String, dynamic>?>(
          future: SessaoUsuario.ler(),
          builder: (context, snapshot) {
            final usuario = snapshot.data;
            final nome = usuario?['nome']?.toString().trim() ?? '';
            final rotulo = usuario == null ? 'Login' : (nome.isEmpty ? 'Minha conta' : nome.split(' ').first);
            if (usuario == null) {
              return _acao(Icons.person_outline, rotulo, () => _acaoConta('conta'), largo);
            }
            return PopupMenuButton<String>(
              tooltip: 'Minha conta',
              onSelected: _acaoConta,
              itemBuilder: (_) => const [
                PopupMenuItem(value: 'conta', child: Text('Minha Conta')),
                PopupMenuItem(value: 'pedidos', child: Text('Meus Pedidos')),
                PopupMenuItem(value: 'sair', child: Text('Sair da conta')),
              ],
              child: Padding(padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  const Icon(Icons.person_outline),
                  if (largo) ...[const SizedBox(width: 6),
                    ConstrainedBox(constraints: const BoxConstraints(maxWidth: 120),
                      child: Text(rotulo, overflow: TextOverflow.ellipsis)),
                    const Icon(Icons.expand_more, size: 18)],
                ])),
            );
          },
        ),
        FutureBuilder<int>(future: CarrinhoPage.contarItens(), builder: (context, snapshot) {
          return TextButton(
            onPressed: widget.noCarrinho ? null : () => _abrir(const CarrinhoPage()),
            style: TextButton.styleFrom(foregroundColor: Colors.white,
              disabledForegroundColor: Colors.white, minimumSize: const Size(48, 44),
              padding: const EdgeInsets.symmetric(horizontal: 8)),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              const Icon(Icons.shopping_cart_outlined, size: 22),
              const SizedBox(width: 4),
              Text('${snapshot.data ?? 0}', style: const TextStyle(color: roxo, fontWeight: FontWeight.bold)),
            ]),
          );
        }),
        if (widget.noCarrinho) IconButton(tooltip: 'Atualizar preços e estoque',
          onPressed: widget.atualizar, icon: const Icon(Icons.refresh)),
        const SizedBox(width: 6),
      ],
      bottom: widget.mostrarMenu ? PreferredSize(
        preferredSize: const Size.fromHeight(48),
        child: Container(height: 48, width: double.infinity,
          decoration: const BoxDecoration(color: Color(0xFF131318),
            border: Border(top: BorderSide(color: Color(0xFF282830)))),
          child: Center(child: SingleChildScrollView(scrollDirection: Axis.horizontal,
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              for (final categoria in ['Início', 'Camisetas', 'Shorts', 'Acessórios'])
                TextButton(onPressed: categoria == 'Início' ? _inicio : () => _abrir(CatalogoPage(categoria: categoria)),
                  style: TextButton.styleFrom(foregroundColor: Colors.white70,
                    padding: EdgeInsets.symmetric(horizontal: largo ? 26 : 10)),
                  child: Text(categoria, style: const TextStyle(fontWeight: FontWeight.w600))),
            ]))),
        ),
      ) : null,
    );
  }
}
