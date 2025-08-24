import { Task } from "./task";
export declare function execFactory(onStart: (cmd: string) => void, onIn: Function, onErr: Function): (cmd: string) => Promise<string>;
export declare const executor: (cmd: string) => Promise<string>;
export declare function taskExecutor(task: Task | string): Promise<string>;
