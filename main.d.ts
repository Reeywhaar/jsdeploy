/// <reference types="core-js" />
export declare type Executor = (cmd: string) => Promise<string>;
export declare function execFactory(onStart: (cmd: string) => void, onIn: Function, onErr: Function): (cmd: string) => Promise<string>;
export declare const exec: Executor;
export declare enum Preset {
    Sync = 0,
    Backup = 1,
}
export interface Options {
    src: string;
    dest: string;
    keys: Preset | string;
    test?: boolean;
    exclude?: string[];
}
export declare class Syncer {
    private executor;
    src: string;
    dest: string;
    keysShort: Set<string>;
    keysLong: Set<string>;
    exclude?: string[];
    constructor(opts: Options, executor: Executor);
    setKeys(v: Preset | string): void;
    readonly keys: string;
    getExcludes(): string[];
    getString(): string;
    test: boolean;
    exec(): Promise<string>;
}
export declare function SyncerFactory(keys: Preset | string, test: boolean, exclude: string[], exec: Executor): (src: string, dest: string) => Syncer;
export declare function SyncerWithExec(opts: Options): Syncer;
export interface MysqlOptions {
    user: string;
    password: string;
    database: string;
    path: string;
    port?: number;
    ssh?: string;
    sshPort?: number;
}
export declare class MysqlManager {
    private exec;
    user: string;
    password: string;
    database: string;
    path: string;
    port: number;
    ssh?: string;
    sshPort?: number;
    constructor(opts: MysqlOptions, exec: Executor);
    getDumpString(): string;
    getLoadString(): string;
    load(): Promise<string>;
    dump(): Promise<string>;
}
export declare function MysqlManagerWithExec(opts: MysqlOptions): MysqlManager;
export declare function objectHasKeys(obj: Object, ...keys: string[]): boolean;
export declare function isTask(task: any): boolean;
export interface RsyncTask extends Options {
}
export interface MysqlTask extends MysqlOptions {
    mode: "dump" | "load";
}
export interface CommandTask {
    command: string;
}
export declare type Task = RsyncTask | MysqlTask | CommandTask;
export declare function convertTaskToString(task: Task): string;
export declare function runWithShell(executor: (cmd: string) => Promise<string>, ...tasks: Task[]): Promise<string>;
export declare function run(...tasks: Task[]): Promise<string>;
