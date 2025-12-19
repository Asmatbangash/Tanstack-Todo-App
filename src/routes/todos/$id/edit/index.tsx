import {
	createFileRoute,
	Link,
	notFound,
	useLoaderData,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { eq } from "drizzle-orm";
import { ArrowLeftIcon } from "lucide-react";
import { TodoForm } from "@/components/TodoForm";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { db } from "@/db";
import { todos } from "@/db/schema";

const loaderFn = createServerFn({ method: "GET" })
	.inputValidator((data: { id: number }) => data)
	.handler(async ({ data }) => {
		const todo = db.query.todos.findFirst({
			where: eq(todos.id, data.id),
		});
		if (todo == null) {
			throw notFound();
		}

		return todo;
	});

export const Route = createFileRoute("/todos/$id/edit/")({
	component: RouteComponent,
	loader(ctx) {
		const todoId = Number(ctx.params.id);

		return loaderFn({
			data: {
				id: todoId,
			},
		});
	},
});

function RouteComponent() {
	const todo = useLoaderData({ from: "/todos/$id/edit/" });
	return (
		<div className="container mx-auto flex flex-col items-center py-10">
			<div className="w-full max-w-2xl">
				<Button variant={"ghost"} className="mb-4" asChild>
					<Link to="/">
						<ArrowLeftIcon /> Todo List
					</Link>
				</Button>
				<Card>
					<CardHeader>
						<CardTitle>Edit Todo Whare id is {todo?.id}</CardTitle>
						<CardDescription>Edit task to add to your todos</CardDescription>
					</CardHeader>
					<CardContent>
						<TodoForm todo={todo} />
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
