import 'dotenv/config';
import { readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Both databases use the same model definitions; Prisma requires a literal provider.
let schema = 'prisma/schema.prisma';
if (/^postgres(?:ql)?:\/\//i.test(process.env.DATABASE_URL ?? '')) {
  const source = readFileSync(schema, 'utf8');
  schema = 'prisma/postgresql.generated.prisma';
  writeFileSync(schema, source.replace(/provider\s*=\s*"sqlite"/, 'provider = "postgresql"'));
}

export default defineConfig({ schema });
