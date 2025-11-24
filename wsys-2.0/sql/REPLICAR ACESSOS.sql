/* =============================================================================
   REPLICAR ACESSOS De um usuário PARA user001 até o user100 (fix collation + datas)
   - Datas copiadas como GETDATE();
   - O usuário referência deve estar atribuído à um grupo para que os acessos, empresa,
     perfil negociador e regras especiais sejam corretamente atribuídos aos 100 users;
   - O banco de dados deve conter os 100 usuários criados por outro script (Favor
     entrar em contato com Rafael Stragliotto caso não tenha os 100 usuários). 
   ============================================================================= */
SET NOCOUNT ON;
SET XACT_ABORT ON;

BEGIN TRY
BEGIN TRAN;

DECLARE @LoginRef sysname = N'DEV';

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
-- 1) CORRIGIDO: TB_DIV_Usuario_X_Grupos
-- LoginGrp = do DEV; LoginUsr = usuário destino
--------------------------------------------------------------------------------
INSERT INTO dbo.TB_DIV_Usuario_X_Grupos (DT_Alt, DT_Cad, LoginGrp, LoginUsr, ST_Registro)
SELECT
    GETDATE() AS DT_Alt,
    GETDATE() AS DT_Cad,
    ref.LoginGrp COLLATE DATABASE_DEFAULT        AS LoginGrp,
    d.Login    COLLATE DATABASE_DEFAULT          AS LoginUsr,
    ref.ST_Registro COLLATE DATABASE_DEFAULT     AS ST_Registro
FROM dbo.TB_DIV_Usuario_X_Grupos AS ref
CROSS JOIN #Destinos AS d
LEFT JOIN dbo.TB_DIV_Usuario_X_Grupos AS chk
       ON chk.LoginGrp COLLATE DATABASE_DEFAULT = ref.LoginGrp COLLATE DATABASE_DEFAULT
      AND chk.LoginUsr COLLATE DATABASE_DEFAULT = d.Login    COLLATE DATABASE_DEFAULT
      AND ISNULL(chk.ST_Registro,'') COLLATE DATABASE_DEFAULT = ISNULL(ref.ST_Registro,'') COLLATE DATABASE_DEFAULT
WHERE (ref.LoginUsr COLLATE DATABASE_DEFAULT = @LoginRef COLLATE DATABASE_DEFAULT
    OR ref.LoginGrp COLLATE DATABASE_DEFAULT = @LoginRef COLLATE DATABASE_DEFAULT)
  AND chk.LoginUsr IS NULL;

PRINT CONCAT('Grupos - inseridos: ', @@ROWCOUNT);

--------------------------------------------------------------------------------
-- 2) TB_DIV_Usuario_X_UnidadeNegocioHedge (sem mudança)
--------------------------------------------------------------------------------
INSERT INTO dbo.TB_DIV_Usuario_X_UnidadeNegocioHedge (CD_UNH, DT_Alt, DT_Cad, Login)
SELECT
    ref.CD_UNH,
    GETDATE() AS DT_Alt,
    GETDATE() AS DT_Cad,
    d.Login COLLATE DATABASE_DEFAULT AS Login
FROM dbo.TB_DIV_Usuario_X_UnidadeNegocioHedge AS ref
CROSS JOIN #Destinos AS d
LEFT JOIN dbo.TB_DIV_Usuario_X_UnidadeNegocioHedge AS chk
       ON chk.Login COLLATE DATABASE_DEFAULT = d.Login COLLATE DATABASE_DEFAULT
      AND chk.CD_UNH = ref.CD_UNH
WHERE ref.Login COLLATE DATABASE_DEFAULT = @LoginRef COLLATE DATABASE_DEFAULT
  AND chk.Login IS NULL;

PRINT CONCAT('UNH - inseridos: ', @@ROWCOUNT);

--------------------------------------------------------------------------------
-- 3) TB_DIV_Usuario_X_UF (sem mudança)
--------------------------------------------------------------------------------
INSERT INTO dbo.TB_DIV_Usuario_X_UF (DT_Alt, DT_Cad, Login, UF)
SELECT
    GETDATE() AS DT_Alt,
    GETDATE() AS DT_Cad,
    d.Login COLLATE DATABASE_DEFAULT AS Login,
    ref.UF   COLLATE DATABASE_DEFAULT AS UF
FROM dbo.TB_DIV_Usuario_X_UF AS ref
CROSS JOIN #Destinos AS d
LEFT JOIN dbo.TB_DIV_Usuario_X_UF AS chk
       ON chk.Login COLLATE DATABASE_DEFAULT = d.Login COLLATE DATABASE_DEFAULT
      AND ISNULL(chk.UF,'') COLLATE DATABASE_DEFAULT = ISNULL(ref.UF,'') COLLATE DATABASE_DEFAULT
WHERE ref.Login COLLATE DATABASE_DEFAULT = @LoginRef COLLATE DATABASE_DEFAULT
  AND chk.Login IS NULL;

PRINT CONCAT('UF - inseridos: ', @@ROWCOUNT);

COMMIT TRAN;
PRINT 'OK: Réplica concluída.';
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRAN;
    DECLARE @msg nvarchar(4000) = ERROR_MESSAGE();
    THROW 50010, @msg, 1;
END CATCH;
