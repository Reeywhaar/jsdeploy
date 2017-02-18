"use strict";
export function promiseSequence<T>(...promises: (() => Promise<T>)[]): Promise<T[]>{
	if(!promises.length){
		throw new TypeError("No promises given");
	};

	let output: T[] = [];
	return new Promise((resolve, reject)=>{
		promises.slice(1).reduce((carry, promiseFn)=>{
			const out = carry.then((data)=>{
				output.push(data);
				return promiseFn();
			});
			return out;
		}, promises[0]()).then((data)=>{
			output.push(data);
			resolve(output);
		}).catch(reject);
	});
}

export function objectValues(obj: Object): any[]{
	return Object.keys(obj).map(key=>(<any>obj)[key]);
}
export function eitherFn<T>(subject: T, ...predicates: ((item: T)=>boolean)[]): boolean{
	for(let cmp of predicates){
		if(cmp(subject)){
			return true;
		}
	}
	return false;
}
export function either<T>(subject: T, ...objects: T[]): boolean{
	for(let object of objects){
		if(subject === object){
			return true;
		}
	}
	return false;
}
export function objectHasKeys(obj: Object, ...keys: string[]): boolean{
	if(typeof obj !== "object"){
		return false;
	};
	for(let key of keys){
		if(!(key in obj)) return false;
	};
	return true;
}

export function nullFmt(template: string, subj: any): string{
	if(!subj) return "";
	return template.replace(/\{\:\?\}/g, subj);
}