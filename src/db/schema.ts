import {
	boolean,
	pgTable,
	serial,
	timestamp,
	varchar,
} from "drizzle-orm/pg-core";

export const todos = pgTable("todos", {
	id: serial("id").primaryKey(),
	name: varchar("name").notNull(),
	isCompleted: boolean("is_completed").notNull().default(false),
	createdAt: timestamp("created_at").defaultNow(),
});
