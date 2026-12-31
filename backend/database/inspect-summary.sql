-- Uma única grade para o SQL Editor. Somente metadados das seis tabelas.
BEGIN READ ONLY;
WITH tables AS (
  SELECT oid, relname, relrowsecurity, relforcerowsecurity
  FROM pg_class
  WHERE relnamespace = 'public'::regnamespace
    AND relname IN ('User','CreditCard','Purchase','Installment','Invoice','Goal')
), columns_info AS (
  SELECT table_name, column_name, ordinal_position, is_nullable, data_type,
         numeric_precision, numeric_scale, datetime_precision, column_default
  FROM information_schema.columns JOIN tables ON table_name = relname
  WHERE table_schema = 'public'
), constraints_info AS (
  SELECT relname, conname, convalidated, pg_get_constraintdef(c.oid) AS definition
  FROM pg_constraint c JOIN tables t ON t.oid = c.conrelid
), triggers_info AS (
  SELECT event_object_table, trigger_name, event_manipulation
  FROM information_schema.triggers JOIN tables ON event_object_table = relname
  WHERE event_object_schema = 'public'
), policies_info AS (
  SELECT tablename, policyname, cmd
  FROM pg_policies JOIN tables ON tablename = relname
  WHERE schemaname = 'public'
)
SELECT 'ambiente' AS secao, jsonb_build_object(
  'versao', current_setting('server_version'), 'fuso', current_setting('TimeZone'),
  'historico', to_regclass('public._prisma_migrations')::text
) AS resultado
UNION ALL SELECT 'colunas', to_jsonb(c) FROM columns_info c
UNION ALL SELECT 'restricoes', to_jsonb(c) FROM constraints_info c
UNION ALL SELECT 'rls', to_jsonb(t) - 'oid' FROM tables t
UNION ALL SELECT 'triggers', COALESCE(jsonb_agg(t), '[]'::jsonb) FROM triggers_info t
UNION ALL SELECT 'politicas', COALESCE(jsonb_agg(p), '[]'::jsonb) FROM policies_info p
ORDER BY 1, 2;
COMMIT;
