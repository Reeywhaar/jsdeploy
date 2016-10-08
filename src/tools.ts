"use strict";
export function promiseSequence<T>(...promises: (() => Promise<T>)[]): Promise<T[]>{
	const p1 = promises[0];
	switch (promises.length){
		case 1:
			return p1().then(data => {
				return Promise.resolve([data])
			});
		case 2:
			return p1().then(data => {
				return promises[1]().then(data2=>{
					return Promise.resolve([data, data2])
				});
			});
		default:
			const middle = promises.slice(1, promises.length - 1);
			const last = promises[promises.length - 1];
			let output: T[] = [];
			return new Promise((resolve, reject)=>{
				middle.reduce((carry, promiseFn)=>{
					carry = carry.then((data)=>{
						output.push(data);
						return promiseFn();
					});
					return carry;
				}, p1()).then((data)=>{
					output.push(data);
					return last();
				}).then(data=>{
					output.push(data);
					resolve(output);
				}).catch(reject);
			});
	};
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