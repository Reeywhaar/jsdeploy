/// <reference types="core-js" />
export declare function promiseSequence<T>(...promises: (() => Promise<T>)[]): Promise<T[]>;
export declare function either<T>(subject: T, ...objects: T[]): boolean;
export declare function objectHasKeys(obj: Object, ...keys: string[]): boolean;
