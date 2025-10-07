-- This is an empty migration.

-- ===================================================================
-- MediDrone Fleet API - Database Constraints
-- Author: Richard Essuman
-- PostgreSQL v8.13.1
--
-- INSTRUCTIONS:
-- Option 1: Add to migration file after running:
--           npx prisma migrate dev --name add_db_constraints --create-only
--           Then edit: prisma/migrations/XXXXXX_add_db_constraints/migration.sql
--           Finally run: npx prisma migrate dev
--
-- Option 2: Run directly in psql:
--           psql -U your_username -d your_database_name -f constraints.sql
-- ===================================================================

-- =====================================================
-- DRONE CONSTRAINTS (Per PDF Requirements)
-- =====================================================

-- PDF: "Each drone has a weight limit (cannot exceed 500 grams)"
ALTER TABLE "drones"
  ADD CONSTRAINT chk_drone_weight_limit_range
  CHECK ("weightLimit" > 0 AND "weightLimit" <= 500);

-- PDF: "Each drone has a battery capacity (percentage)"
-- Operational Rule: "battery level is 25% or higher" for loading
-- But battery can be 0-100% at any time
ALTER TABLE "drones"
  ADD CONSTRAINT chk_drone_battery_capacity_range
  CHECK ("batteryCapacity" >= 0 AND "batteryCapacity" <= 100);

-- =====================================================
-- MEDICATION CONSTRAINTS (Per PDF Requirements)
-- =====================================================

-- PDF: "A name (letters, numbers, `-`, `_` only)"
ALTER TABLE "medications"
  ADD CONSTRAINT chk_medication_name_format
  CHECK (name ~ '^[A-Za-z0-9_-]+$');

-- PDF: "A code (uppercase letters, numbers, `_` only)"
ALTER TABLE "medications"
  ADD CONSTRAINT chk_medication_code_format
  CHECK (code ~ '^[A-Z0-9_]+$');

-- PDF: "A weight" - Must be positive (implicit requirement)
ALTER TABLE "medications"
  ADD CONSTRAINT chk_medication_weight_positive
  CHECK (weight > 0);

-- =====================================================
-- VERIFY CONSTRAINTS AFTER APPLYING
-- =====================================================
-- Run this query to verify all constraints are in place:

-- SELECT
--   conname AS constraint_name,
--   conrelid::regclass AS table_name,
--   pg_get_constraintdef(oid) AS constraint_definition
-- FROM pg_constraint
-- WHERE conrelid IN ('drones'::regclass, 'medications'::regclass)
--   AND contype = 'c'
-- ORDER BY table_name, constraint_name;

-- =====================================================
-- TEST CONSTRAINTS (Optional - Verify They Work)
-- =====================================================

-- Test 1: Try to insert drone with weight > 500 (should FAIL)
-- INSERT INTO "drones" ("id", "serialNumber", "model", "weightLimit", "batteryCapacity", "state", "createdAt", "updatedAt")
-- VALUES (gen_random_uuid(), 'TEST001', 'Heavyweight', 600, 100, 'IDLE', NOW(), NOW());
-- Expected: ERROR: new row violates check constraint "chk_drone_weight_limit_range"

-- Test 2: Try to insert medication with invalid name (should FAIL)
-- INSERT INTO "medications" ("id", "name", "weight", "code", "image", "createdAt", "updatedAt")
-- VALUES (gen_random_uuid(), 'Invalid@Name!', 50, 'TEST_CODE', 'https://example.com/image.jpg', NOW(), NOW());
-- Expected: ERROR: new row violates check constraint "chk_medication_name_format"

-- Test 3: Try to insert medication with lowercase code (should FAIL)
-- INSERT INTO "medications" ("id", "name", "weight", "code", "image", "createdAt", "updatedAt")
-- VALUES (gen_random_uuid(), 'Valid-Name', 50, 'lowercase_code', 'https://example.com/image.jpg', NOW(), NOW());
-- Expected: ERROR: new row violates check constraint "chk_medication_code_format"

-- Test 4: Try to insert medication with negative weight (should FAIL)
-- INSERT INTO "medications" ("id", "name", "weight", "code", "image", "createdAt", "updatedAt")
-- VALUES (gen_random_uuid(), 'Valid-Name', -10, 'VALID_CODE', 'https://example.com/image.jpg', NOW(), NOW());
-- Expected: ERROR: new row violates check constraint "chk_medication_weight_positive"

-- Test 5: Try to insert drone with battery > 100 (should FAIL)
-- INSERT INTO "drones" ("id", "serialNumber", "model", "weightLimit", "batteryCapacity", "state", "createdAt", "updatedAt")
-- VALUES (gen_random_uuid(), 'TEST002', 'Lightweight', 100, 150, 'IDLE', NOW(), NOW());
-- Expected: ERROR: new row violates check constraint "chk_drone_battery_capacity_range"

-- =====================================================
-- REMOVE CONSTRAINTS (If needed for rollback)
-- =====================================================

-- ALTER TABLE "drones" DROP CONSTRAINT IF EXISTS chk_drone_weight_limit_range;
-- ALTER TABLE "drones" DROP CONSTRAINT IF EXISTS chk_drone_battery_capacity_range;
-- ALTER TABLE "medications" DROP CONSTRAINT IF EXISTS chk_medication_name_format;
-- ALTER TABLE "medications" DROP CONSTRAINT IF EXISTS chk_medication_code_format;
-- ALTER TABLE "medications" DROP CONSTRAINT IF EXISTS chk_medication_weight_positive;

-- ===================================================================
-- END OF CONSTRAINTS
-- ===================================================================