// Runs before every E2E spec (see test/jest-e2e.json `setupFiles`).
// The app fails fast without a JWT signing secret (src/auth/auth.module.ts), so
// provide a test-only default here — one place, so every spec that boots the
// real AppModule has it. Real deployments set JWT_SECRET in the environment.
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'e2e-test-secret';
