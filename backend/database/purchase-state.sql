-- Diagnóstico somente leitura. Ausência ou conflito nunca autoriza backfill.
WITH columns AS (
  SELECT bool_or(column_name = 'startMonth') AS current_month,
         bool_or(column_name = 'purchaseDate') AS legacy_date
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'Purchase'
)
SELECT CASE
  WHEN current_month AND legacy_date THEN 'compare-both'
  WHEN current_month THEN 'verify-current'
  WHEN legacy_date THEN 'bridge-required'
  ELSE 'blocked'
END AS purchase_state FROM columns;
