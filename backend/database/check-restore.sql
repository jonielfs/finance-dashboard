-- Executar na origem e no clone com visibilidade integral das seis tabelas.
-- Não confundir linhas inseridas após o dump com falhas de restauração.
BEGIN READ ONLY;
-- Interrompe se o papel estiver sujeito a filtros RLS. Não altera políticas.
DO $$ BEGIN
  IF EXISTS (SELECT FROM pg_class WHERE relnamespace = 'public'::regnamespace
    AND relname IN ('User','CreditCard','Purchase','Installment','Invoice','Goal')
    AND row_security_active(oid)) THEN RAISE EXCEPTION 'Visibilidade parcial por RLS'; END IF;
END $$;
SELECT 'User' AS tabela, count(*) AS linhas,
       count(*) FILTER (WHERE "createdAt" IS NULL) AS datas_nulas,
       count(*) FILTER (WHERE "createdAt" <> date_trunc('milliseconds', "createdAt")) AS datas_sub_ms
FROM public."User"
UNION ALL SELECT 'CreditCard', count(*), NULL, NULL FROM public."CreditCard"
UNION ALL SELECT 'Purchase', count(*), count(*) - count("startMonth"),
       count(*) FILTER (WHERE "startMonth" <> date_trunc('milliseconds', "startMonth")) FROM public."Purchase"
UNION ALL SELECT 'Installment', count(*), count(*) - count("dueDate"),
       count(*) FILTER (WHERE "dueDate" <> date_trunc('milliseconds', "dueDate")) FROM public."Installment"
UNION ALL SELECT 'Invoice', count(*), count(*) - count("referenceDate"),
       count(*) FILTER (WHERE "referenceDate" <> date_trunc('milliseconds', "referenceDate")) FROM public."Invoice"
UNION ALL SELECT 'Goal', count(*), count(*) - count("createdAt"),
       count(*) FILTER (WHERE "createdAt" <> date_trunc('milliseconds', "createdAt")) FROM public."Goal"
ORDER BY 1;
COMMIT;
