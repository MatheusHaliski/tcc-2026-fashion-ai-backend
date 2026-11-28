-- Exclusividade vem do preset de fundo aplicado. A condição acompanha os modos aceitos no estúdio.
SET @ddl = IF(
  (SELECT COUNT(*) FROM information_schema.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'wardrobe_items'
     AND COLUMN_NAME = 'aura_metamorphose_status'
     AND LOWER(GENERATION_EXPRESSION) LIKE '%nullif%auraentitlementcode%') = 0,
  'ALTER TABLE wardrobe_items MODIFY COLUMN aura_metamorphose_status VARCHAR(20)
   GENERATED ALWAYS AS (
     CASE
       WHEN JSON_UNQUOTE(JSON_EXTRACT(background_config_json, ''$.auraMetamorphose'')) =
         CASE JSON_UNQUOTE(JSON_EXTRACT(background_config_json, ''$.auraMetamorphosePreset''))
           WHEN ''NIKE_ORANGE'' THEN ''PRISMA''
           WHEN ''ADIDAS_BLUE'' THEN ''FIO_VIVO''
           WHEN ''ASICS_WHITE'' THEN ''HOLOGRAFIA''
         END THEN ''SPECIAL''
       WHEN JSON_TYPE(JSON_EXTRACT(background_config_json, ''$.auraEntitlementCode'')) = ''STRING''
         AND NULLIF(TRIM(JSON_UNQUOTE(JSON_EXTRACT(background_config_json, ''$.auraEntitlementCode''))), '''') IS NOT NULL
         AND (
           JSON_UNQUOTE(JSON_EXTRACT(background_config_json, ''$.auraMetamorphose''))
             IN (''PRISMA'', ''CONSTELACAO'', ''FIO_VIVO'', ''HOLOGRAFIA'')
           OR (JSON_UNQUOTE(JSON_EXTRACT(background_config_json, ''$.compositionPreset.family'')) = ''METAMORPHOSE''
             AND JSON_TYPE(JSON_EXTRACT(background_config_json, ''$.compositionPreset.id'')) = ''STRING''
             AND NULLIF(TRIM(JSON_UNQUOTE(JSON_EXTRACT(background_config_json, ''$.compositionPreset.id''))), '''') IS NOT NULL)
         ) THEN ''SPECIAL''
       ELSE ''STANDARD''
     END
   ) STORED',
  'SELECT 1'
);
PREPARE marketplace_exclusive_ddl FROM @ddl;
EXECUTE marketplace_exclusive_ddl;
DEALLOCATE PREPARE marketplace_exclusive_ddl;
