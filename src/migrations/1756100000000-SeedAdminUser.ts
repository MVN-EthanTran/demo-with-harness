import { MigrationInterface, QueryRunner } from 'typeorm';
import * as bcrypt from 'bcryptjs';

/**
 * Seeds a known admin account so a fresh database has a login-able user.
 *
 * WARNING: these are well-known demo credentials. Do not run this seed against a
 * real production database — rotate the password or drop the user there.
 */
const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'Admin@123';
// Matches AuthService's cost factor so the seeded hash verifies identically.
const SALT_ROUNDS = 10;

export class SeedAdminUser1756100000000 implements MigrationInterface {
  name = 'SeedAdminUser1756100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);
    // ON CONFLICT keeps this safe if the email already exists (idempotent).
    await queryRunner.query(
      `INSERT INTO "users" ("email", "password_hash")
       VALUES ($1, $2)
       ON CONFLICT ("email") DO NOTHING`,
      [ADMIN_EMAIL, passwordHash],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM "users" WHERE "email" = $1`, [
      ADMIN_EMAIL,
    ]);
  }
}
