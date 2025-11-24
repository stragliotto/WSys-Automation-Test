/* ===========================================================================================================================
Replicar  perfis da tabela TB_GRO_PerfilNegociacao_X_Usuario de um login referência (ex.: DEV) para user001..user100.

Vamos inserir para cada userXXX todas as linhas do usuário referência, trocando apenas Login (destino) e setando DT_Cad/DT_Alt = GETDATE().

----------------------------------- SQL (plug-and-play) ----------------------------------------------------------------------

   REPLICAR PERFIS (DINÂMICO) — TB_GRO_PerfilNegociacao_X_Usuario
   - Descobre as colunas reais da tabela pelo catálogo (sem chutar nomes)
   - Copia TODAS as colunas de negócio, exceto: Login, DT_Cad, DT_Alt
   - Seta DT_Cad = GETDATE(), DT_Alt = GETDATE()
   - Troca apenas o Login para user001..user100
   - Deduplica por (Login + todas as colunas de negócio)
   - Corrige collation em comparações texto (COLLATE DATABASE_DEFAULT)
   -------------------------------------------------------------------------------------
   Como usar:
     1) Ajuste @LoginRef se necessário (ex.: 'DEV').
     2) Rode o script — ele já executa a inserção.
==============================================================================================================================*/

SET NOCOUNT ON;
SET XACT_ABORT ON;

BEGIN TRY
BEGIN TRAN;

DECLARE @LoginRef sysname = N'DEV';
DECLARE @Schema sysname = N'dbo';
DECLARE @Table  sysname = N'TB_GRO_PerfilNegociacao_X_Usuario';

--------------------------------------------------------------------------------
-- Lista de destinos: user001..user100 (exclui o próprio @LoginRef, se coincidir)
--------------------------------------------------------------------------------
IF OBJECT_ID('tempdb..#Destinos') IS NOT NULL DROP TABLE #Destinos;
CREATE TABLE #Destinos (Login sysname PRIMARY KEY);

WITH N AS (
  SELECT 1 AS n
  UNION ALL SELECT n+1 FROM N WHERE n+1 <= 100
)
INSERT #Destinos(Login)
SELECT 'user' + RIGHT('000' + CAST(n AS varchar(10)), 3)
FROM N
WHERE 'user' + RIGHT('000' + CAST(n AS varchar(10)), 3) <> @LoginRef
OPTION (MAXRECURSION 0);

--------------------------------------------------------------------------------
-- Descobrir colunas da tabela (excluir Login, DT_Cad, DT_Alt)
--------------------------------------------------------------------------------
IF OBJECT_ID('tempdb..#Cols') IS NOT NULL DROP TABLE #Cols;
CREATE TABLE #Cols (
  colname sysname NOT NULL,
  colid   int     NOT NULL,
  is_text bit     NOT NULL  -- 1 = tipos character/texteis para aplicar COLLATE
);

INSERT #Cols(colname,colid,is_text)
SELECT c.name, c.column_id,
       CASE WHEN t.name IN ('char','varchar','nchar','nvarchar','text','ntext') THEN 1 ELSE 0 END
FROM sys.columns c
JOIN sys.objects o ON o.object_id = c.object_id
JOIN sys.types   t ON t.user_type_id = c.user_type_id
WHERE o.object_id = OBJECT_ID(QUOTENAME(@Schema)+'.'+QUOTENAME(@Table))
  AND c.name NOT IN ('Login','DT_Cad','DT_Alt')
  AND c.is_computed = 0
  AND c.is_identity = 0;

IF NOT EXISTS (SELECT 1 FROM #Cols)
  THROW 50020, 'Não encontrei colunas de negócio (além de Login/DTs) na tabela.', 1;

--------------------------------------------------------------------------------
-- Montar SQL dinâmico do INSERT … SELECT com deduplicação
--------------------------------------------------------------------------------
DECLARE @InsertCols nvarchar(max) =
  STUFF( (SELECT ', ' + QUOTENAME(colname)
          FROM #Cols ORDER BY colid
          FOR XML PATH(''), TYPE).value('.','nvarchar(max)'), 1, 2, '');

DECLARE @SelectCols nvarchar(max) =
  STUFF( (SELECT ', ' + CASE WHEN is_text=1
                             THEN 'ref.'+QUOTENAME(colname)+' COLLATE DATABASE_DEFAULT'
                             ELSE 'ref.'+QUOTENAME(colname) END
          FROM #Cols ORDER BY colid
          FOR XML PATH(''), TYPE).value('.','nvarchar(max)'), 1, 2, '');

-- Predicado de match para deduplicar: (chk.Login = d.Login) AND col-by-col (com NULL-safe)
DECLARE @DedupPred nvarchar(max) =
  'chk.Login COLLATE DATABASE_DEFAULT = d.Login COLLATE DATABASE_DEFAULT ' +
  (SELECT
     (SELECT ' AND ((' +
             CASE WHEN c.is_text=1
                  THEN 'chk.'+QUOTENAME(c.colname)+' COLLATE DATABASE_DEFAULT = ref.'+QUOTENAME(c.colname)+' COLLATE DATABASE_DEFAULT'
                  ELSE 'chk.'+QUOTENAME(c.colname)+' = ref.'+QUOTENAME(c.colname) END
             + ') OR (chk.'+QUOTENAME(c.colname)+' IS NULL AND ref.'+QUOTENAME(c.colname)+' IS NULL))'
      FROM #Cols c
      ORDER BY c.colid
      FOR XML PATH(''), TYPE).value('.','nvarchar(max)')
   );

DECLARE @sql nvarchar(max) = N'
INSERT INTO ' + QUOTENAME(@Schema)+'.'+QUOTENAME(@Table) + N' (
  ' + @InsertCols + N',
  DT_Cad, DT_Alt, Login
)
SELECT
  ' + @SelectCols + N',
  GETDATE() AS DT_Cad,
  GETDATE() AS DT_Alt,
  d.Login COLLATE DATABASE_DEFAULT AS Login
FROM ' + QUOTENAME(@Schema)+'.'+QUOTENAME(@Table) + N' AS ref
CROSS JOIN #Destinos AS d
LEFT JOIN ' + QUOTENAME(@Schema)+'.'+QUOTENAME(@Table) + N' AS chk
  ON ' + @DedupPred + N'
WHERE ref.Login COLLATE DATABASE_DEFAULT = @LoginRef COLLATE DATABASE_DEFAULT
  AND chk.Login IS NULL;
';

-- Debug opcional:
-- PRINT @sql;

EXEC sp_executesql @sql, N'@LoginRef sysname', @LoginRef=@LoginRef;

PRINT CONCAT('Perfis replicados: ', @@ROWCOUNT);

--------------------------------------------------------------------------------
COMMIT TRAN;
PRINT '✅ Réplica concluída (dinâmico: DT_Cad/DT_Alt = GETDATE()).';
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK TRAN;
  DECLARE @msg nvarchar(4000) = ERROR_MESSAGE();
  THROW 50021, @msg, 1;
END CATCH;

-- Dica: se quiser ver as colunas reais detectadas
-- SELECT * FROM #Cols ORDER BY colid;
