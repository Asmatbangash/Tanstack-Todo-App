import { createFileRoute, Link } from "@tanstack/react-router";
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

export const Route = createFileRoute("/todos/new/")({
	component: RouteComponent,
});

function RouteComponent() {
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
						<CardTitle>Add New Todo</CardTitle>
						<CardDescription>
							Create new task to add to your todos
						</CardDescription>
					</CardHeader>
					<CardContent>
						<TodoForm />
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
