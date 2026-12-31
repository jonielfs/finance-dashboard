-- Relatório de metadados, sem leitura de senhas ou registros pessoais.
BEGIN READ ONLY;
SELECT current_setting('server_version'), current_setting('TimeZone'),
       to_regclass('public._prisma_migrations') AS migration_history;
SELECT table_name, column_name, is_nullable, data_type, numeric_precision,
       numeric_scale, datetime_precision, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('User','CreditCard','Purchase','Installment','Invoice','Goal')
ORDER BY table_name, ordinal_position;
SELECT conrelid::regclass, conname, convalidated, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE connamespace = 'public'::regnamespace
ORDER BY conrelid::regclass::text, conname;
SELECT tablename, indexdef FROM pg_indexes WHERE schemaname = 'public';
SELECT event_object_table, trigger_name, event_manipulation FROM information_schema.triggers
WHERE event_object_schema = 'public';
SELECT tablename, policyname, cmd FROM pg_policies WHERE schemaname = 'public';
COMMIT;
