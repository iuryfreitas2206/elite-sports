USE [EliteSports];
GO
SELECT DB_NAME() AS banco, @@SERVERNAME AS servidor;
SELECT id_categoria, nome FROM dbo.categorias ORDER BY id_categoria;
SELECT p.id_produto, p.nome, p.preco, p.ativo,
       COUNT(v.id_variacao) AS variacoes, SUM(v.estoque) AS estoque_total
FROM dbo.produtos p LEFT JOIN dbo.produto_variacoes v ON v.id_produto = p.id_produto
GROUP BY p.id_produto, p.nome, p.preco, p.ativo ORDER BY p.id_produto;
SELECT name, is_disabled FROM sys.triggers WHERE parent_id = OBJECT_ID('dbo.produto_variacoes');
SELECT name FROM sys.procedures WHERE name = 'usp_consultar_produtos';
EXEC dbo.usp_consultar_produtos @id_categoria = NULL;
GO
