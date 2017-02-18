/// <reference types="core-js" />
import { Task } from "./task";
export { default as File } from "./file";
export { default as SSH } from "./ssh";
export { MysqlSource, MysqlTask } from "./mysql";
export { RsyncTask, SyncPreset as RsyncSyncPreset, BackupPreset as RsyncBackupPreset } from "./rsync";
export declare function run(...tasks: (Task | string)[]): Promise<string>;
export declare function gulpRun(...tasks: (Task | string)[]): (done: (reason?: any) => void) => void;
