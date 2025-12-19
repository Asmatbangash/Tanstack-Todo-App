import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema.ts";

const db_url = process.env.DATABASE_URL;

const pool = new Pool({
	connectionString: db_url,
});
export const db = drizzle(pool, { schema });
