export interface Task{
	getCommand(): string;
}

export function implementsTask(obj: Object): obj is Task{
	return "getCommand" in obj;
}