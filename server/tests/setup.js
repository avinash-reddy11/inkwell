// Runs before every test file.
// Loads the test database settings and refuses to continue unless the
// database is a LOCAL database whose name ends in "_test". The tests wipe
// every table, so they must never run against real or production data.
require('dotenv').config({ path: '.env.test' });

const url = process.env.DATABASE_URL || '';
let host = '';
let dbName = '';

try {
  const parsed = new URL(url);
  host = parsed.hostname;
  dbName = parsed.pathname.replace('/', '');
} catch {
  // leave host and dbName empty; the check below will fail
}

if (!['localhost', '127.0.0.1'].includes(host) || !dbName.endsWith('_test')) {
  throw new Error(
    'Refusing to run tests: DATABASE_URL in .env.test must point to a local database whose name ends in "_test".'
  );
}

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
