import 'dotenv/config';
import { closeSync, mkdirSync, openSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const databaseUrl = process.env.DATABASE_URL;
if (databaseUrl?.startsWith('file:')) {
  const [filename] = databaseUrl.slice('file:'.length).split('?', 1);
  if (filename && filename !== ':memory:') {
    // Prisma resolves relative SQLite paths from the schema directory.
    const databasePath = resolve(__dirname, filename);
    mkdirSync(dirname(databasePath), { recursive: true });

    // Prisma db push can fail on Windows before creating a missing SQLite file.
    try {
      closeSync(openSync(databasePath, 'wx'));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
  }
}
