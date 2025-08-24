import { Task } from "./task";
export declare class DefaultPreset {
    options: string;
}
export declare class SyncPreset extends DefaultPreset {
    options: string;
}
export declare class BackupPreset extends DefaultPreset {
    options: string;
}
export declare class RsyncTask implements Task {
    src: string;
    dest: string;
    preset: DefaultPreset | string;
    excludes: string[];
    test: boolean;
    private defaultExcludes;
    constructor(data: {
        src: string;
        dest: string;
        preset?: DefaultPreset | string;
        excludes?: string[];
        test?: boolean;
    });
    readonly keys: string;
    readonly fullExcludes: string[];
    getCommand(): string;
    private getData;
    set(data: {
        src?: string;
        dest?: string;
        preset?: DefaultPreset | string;
        excludes?: string[];
        test?: boolean;
    }): RsyncTask;
    swap(): RsyncTask;
}
