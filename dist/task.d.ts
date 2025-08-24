export interface Task {
    getCommand(): string;
}
export declare function implementsTask(obj: Object): obj is Task;
