import { Task } from "./task";
import SSH from "./ssh";
import File from "./file";
export declare class MysqlSource {
    ssh?: SSH;
    user: string;
    host?: string;
    password?: string;
    database: string;
    port: number;
    constructor(data: {
        ssh?: SSH;
        user: string;
        host?: string;
        password?: string;
        database: string;
        port?: number;
    });
}
export declare class MysqlTask implements Task {
    src: MysqlSource | File;
    dest: MysqlSource | File;
    constructor(src: MysqlSource | File, dest: MysqlSource | File);
    getInput(): string;
    getOutput(): string;
    getCommand(): string;
}
