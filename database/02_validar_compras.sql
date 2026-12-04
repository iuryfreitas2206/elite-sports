USE EliteSports;
GO
SELECT id_usuario, nome, data_cadastro FROM dbo.usuarios ORDER BY id_usuario DESC;
SELECT id_pedido, id_usuario, status, valor_produtos, valor_frete, valor_total FROM dbo.pedidos ORDER BY id_pedido DESC;
SELECT id_pedido, id_variacao, nome_produto, preco_unitario, quantidade FROM dbo.itens_pedido ORDER BY id_item DESC;
SELECT p.nome, v.cor, v.tamanho, v.estoque FROM dbo.produto_variacoes v JOIN dbo.produtos p ON p.id_produto=v.id_produto ORDER BY p.nome,v.cor,v.tamanho;
