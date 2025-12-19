import { redirect } from "@tanstack/react-router";
import { createServerFn, useServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { PlusIcon } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import z from "zod";
import { db } from "@/db";
import { todos } from "@/db/schema";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { LoadingSwap } from "./ui/loading-swap";

const addTodo = createServerFn({ method: "POST" })
	.inputValidator(z.object({ name: z.string().min(1) }))
	.handler(async ({ data }) => {
		await db.insert(todos).values({ ...data, isCompleted: false });
		throw redirect({ to: "/" });
	});

const updateTodo = createServerFn({ method: "POST" })
	.inputValidator(z.object({ id: z.number(), name: z.string() }))
	.handler(async ({ data }) => {
		await db.update(todos).set(data).where(eq(todos.id, data.id));
		throw redirect({ to: "/" });
	});

export function TodoForm({
	todo,
}: {
	todo?: {
		id: number;
		name: string;
	};
}) {
	const [isLoading, setIsLoading] = useState(false);
	const todoRef = useRef<HTMLInputElement>(null);
	const addServerFn = useServerFn(addTodo);
	const updateServerFn = useServerFn(updateTodo);

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		const name = todoRef.current?.value;
		if (!name) {
			return;
		}
		setIsLoading(false);
		if (todo == null) {
			addServerFn({ data: { name } });
		} else {
			updateServerFn({ data: { name, id: todo.id } });
		}
		setIsLoading(true);
	};
	return (
		<div>
			<form onSubmit={handleSubmit} className="flex gap-2">
				<Input
					autoFocus
					ref={todoRef}
					placeholder="enter your todo..."
					defaultValue={todo?.name}
				/>
				<Button type="submit" disabled={isLoading}>
					<LoadingSwap
						isLoading={isLoading}
						className="flex items-center gap-2"
					>
						{todo == null ? (
							<>
								<PlusIcon /> ADD
							</>
						) : (
							"Update"
						)}
					</LoadingSwap>
				</Button>
			</form>
		</div>
	);
}
