import { Link, useRouter } from "@tanstack/react-router";
import { createServerFn, useServerFn } from "@tanstack/react-start";
import {
	type ColumnDef,
	type ColumnFiltersState,
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	type SortingState,
	useReactTable,
	type VisibilityState,
} from "@tanstack/react-table";
import { eq } from "drizzle-orm";
import { ArrowUpDown, ListTodo, MoreHorizontal, PlusIcon } from "lucide-react";
import { useState } from "react";
import z from "zod";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

import { db } from "@/db";
import { todos as todosTable } from "@/db/schema";

type Todo = {
	id: number;
	name: string;
	isCompleted: boolean;
	createdAt: Date | null;
};

const deleteTodo = createServerFn({ method: "POST" })
	.inputValidator(z.object({ id: z.number() }))
	.handler(async ({ data }) => {
		await db.delete(todosTable).where(eq(todosTable.id, data.id));
	});

const toggleTodoCompleted = createServerFn({ method: "POST" })
	.inputValidator(
		z.object({
			id: z.number(),
			isCompleted: z.boolean(),
		}),
	)
	.handler(async ({ data }) => {
		await db
			.update(todosTable)
			.set({ isCompleted: data.isCompleted })
			.where(eq(todosTable.id, data.id));
	});

// EMPTY STATE
function EmptyTodos() {
	return (
		<Card className="w-full max-w-2xl mx-auto">
			<CardHeader className="flex flex-col items-center text-center gap-2">
				<ListTodo size={40} className="text-muted-foreground" />
				<CardTitle>No Todos</CardTitle>
				<CardDescription>Try adding a new todo to get started</CardDescription>
			</CardHeader>

			<CardContent className="flex justify-center pb-6">
				<Button asChild>
					<Link to="/todos/new" className="flex items-center gap-2">
						<PlusIcon size={16} />
						Add Todo
					</Link>
				</Button>
			</CardContent>
		</Card>
	);
}

//   MAIN TABLE
export function TodoListTable({ todos }: { todos: Todo[] }) {
	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [rowSelection, setRowSelection] = useState({});
	const router = useRouter();

	const deleteTodoServerFn = useServerFn(deleteTodo);
	const toggleTodoCompletedFn = useServerFn(toggleTodoCompleted);

	const handleDeleteTodo = (id: number) => {
		deleteTodoServerFn({ data: { id } });
		router.invalidate({ sync: false });
	};

	const columns: ColumnDef<Todo>[] = [
		{
			id: "select",
			header: ({ table }) => (
				<Checkbox
					checked={
						table.getIsAllPageRowsSelected() ||
						(table.getIsSomePageRowsSelected() && "indeterminate")
					}
					onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
				/>
			),
			cell: ({ row }) => {
				const todo = row.original;

				return (
					<Checkbox
						checked={todo.isCompleted}
						onCheckedChange={(value) => {
							toggleTodoCompletedFn({
								data: {
									id: todo.id,
									isCompleted: !!value,
								},
							});
							router.invalidate({ sync: false });
						}}
					/>
				);
			},
			enableSorting: false,
			enableHiding: false,
		},
		{
			accessorKey: "id",
			header: ({ column }) => (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					ID
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			),
			cell: ({ row }) => row.getValue("id"),
		},
		{
			accessorKey: "name",
			header: ({ column }) => (
				<Button
					variant="ghost"
					onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				>
					Name
					<ArrowUpDown className="ml-2 h-4 w-4" />
				</Button>
			),
			cell: ({ row }) => {
				const isCompleted = row.original.isCompleted;

				return (
					<span
						className={isCompleted ? "line-through text-muted-foreground" : ""}
					>
						{row.getValue("name")}
					</span>
				);
			},
		},
		{
			accessorKey: "isCompleted",
			header: "is_completed",
			cell: ({ row }) => (row.getValue("isCompleted") ? "Yes" : "No"),
		},
		{
			accessorKey: "createdAt",
			header: "created_at",
			cell: ({ row }) => {
				const date = row.getValue<Date | null>("createdAt");
				return date ? new Date(date).toLocaleDateString() : "—";
			},
		},
		{
			id: "actions",
			enableHiding: false,
			cell: ({ row }) => {
				const todo = row.original;

				return (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" className="h-8 w-8 p-0">
								<MoreHorizontal />
							</Button>
						</DropdownMenuTrigger>

						<DropdownMenuContent align="end">
							<DropdownMenuLabel>Actions</DropdownMenuLabel>

							<Link to="/todos/$id/edit" params={{ id: String(todo.id) }}>
								<DropdownMenuItem>Update</DropdownMenuItem>
							</Link>

							<DropdownMenuItem
								className="text-destructive"
								onClick={() => handleDeleteTodo(todo.id)}
							>
								Delete
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];

	const table = useReactTable({
		data: todos,
		columns,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		onColumnVisibilityChange: setColumnVisibility,
		onRowSelectionChange: setRowSelection,
		state: {
			sorting,
			columnFilters,
			columnVisibility,
			rowSelection,
		},
	});

	if (!todos.length) return <EmptyTodos />;

	return (
		<div className="w-full">
			<div className="flex items-center py-4">
				<Input
					placeholder="Filter todos..."
					value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
					onChange={(e) =>
						table.getColumn("name")?.setFilterValue(e.target.value)
					}
					className="max-w-sm"
				/>
			</div>

			<div className="overflow-hidden rounded-md border">
				<Table>
					<TableHeader>
						{table.getHeaderGroups().map((hg) => (
							<TableRow key={hg.id}>
								{hg.headers.map((header) => (
									<TableHead key={header.id}>
										{flexRender(
											header.column.columnDef.header,
											header.getContext(),
										)}
									</TableHead>
								))}
							</TableRow>
						))}
					</TableHeader>

					<TableBody>
						{table.getRowModel().rows.map((row) => (
							<TableRow key={row.id}>
								{row.getVisibleCells().map((cell) => (
									<TableCell key={cell.id}>
										{flexRender(cell.column.columnDef.cell, cell.getContext())}
									</TableCell>
								))}
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
		</div>
	);
}
