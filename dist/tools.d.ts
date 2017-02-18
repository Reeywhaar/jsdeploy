/// <reference types="core-js" />
export declare function promiseSequence<T>(...promises: (() => Promise<T>)[]): Promise<T[]>;
export declare function objectValues(obj: Object): any[];
export declare function eitherFn<T>(subject: T, ...predicates: ((item: T) => boolean)[]): boolean;
export declare function either<T>(subject: T, ...objects: T[]): boolean;
export declare function objectHasKeys(obj: Object, ...keys: string[]): boolean;
export declare function nullFmt(template: string, subj: any): string;
