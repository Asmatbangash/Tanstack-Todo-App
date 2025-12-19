import { createFileRoute, Link, useLoaderData } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { PlusIcon } from "lucide-react";
import { TodoListTable } from "@/components/todo-list-table";
import { Button } from "@/components/ui/button";
import { db } from "@/db";

const serverLoader = createServerFn({ method: "GET" }).handler(() => {
	const todos = db.query.todos.findMany();
	return todos;
});

export const Route = createFileRoute("/")({
	component: App,
	loader: () => {
		return serverLoader();
	},
});

function App() {
	const todos = useLoaderData({ from: "/" });

	const completed = todos.filter((t) => t.isCompleted).length;
	const total = todos.length;

	return (
		<div className="container mx-auto flex flex-col items-center py-10">
			<div className="flex w-full max-w-2xl justify-between items-center mb-6">
				<div>
					<h1 className="text-2xl font-bold">Todos List</h1>
					<p className="text-muted-foreground">
						{completed} of {total} completed
					</p>
				</div>

				<Button asChild>
					<Link to="/todos/new" className="flex items-center gap-2">
						<PlusIcon size={16} />
						Add Todo
					</Link>
				</Button>
			</div>

			<TodoListTable todos={todos}></TodoListTable>
		</div>
	);
}
