-- Preserve the five published migrations. Never truncate historical dates.
DO $migration$
DECLARE
  legacy boolean;
  current_month boolean;
BEGIN
  LOCK TABLE public."Purchase" IN ACCESS EXCLUSIVE MODE;

  SELECT bool_or(attname = 'purchaseDate'), bool_or(attname = 'startMonth')
    INTO legacy, current_month
    FROM pg_attribute
   WHERE attrelid = 'public."Purchase"'::regclass AND attnum > 0 AND NOT attisdropped;

  IF legacy AND NOT current_month THEN
    IF EXISTS (SELECT FROM public."Purchase") THEN
      RAISE EXCEPTION 'Purchase possui datas históricas: reconciliar os meses e escritores antes de migrar';
    END IF;
    ALTER TABLE public."Purchase" RENAME COLUMN "purchaseDate" TO "startMonth";
  ELSIF legacy OR NOT current_month THEN
    RAISE EXCEPTION 'Purchase ambígua: esperada exatamente uma entre purchaseDate e startMonth';
  END IF;

  IF NOT EXISTS (
    SELECT FROM pg_attribute
     WHERE attrelid = 'public."Purchase"'::regclass AND attname = 'startMonth'
       AND NOT attisdropped AND attnotnull AND atttypid = 'timestamp'::regtype
  ) THEN
    RAISE EXCEPTION 'Purchase.startMonth deve ser timestamp sem fuso e obrigatório';
  END IF;
END
$migration$;
