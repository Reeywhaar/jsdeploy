"use strict";
import {exec} from "child_process";
import * as path from "path";

type Executor = (cmd: string, cb: (err: any, stdout: any, stderr: any)=>void) => void;

const cwd = process.cwd();

const defaultExcludes = [
	".DS_Store",
	"*.log",
	"*.tmp",
	".git",
]

const presetsArgs = {
	"Sync": "-arvuzc --delete",
	"Backup": "-varz --progress",
}

export enum Preset{
	Sync,
	Backup,
}

export interface Options{
	src: string;
	dest: string;
	keys: Preset | string;
	test?: boolean;
	exclude?: string[];
}

export class Syncer{
	src: string;
	dest: string;
	keysShort: Set<string>;
	keysLong: Set<string>;
	exclude?: string[];
	constructor(opts: Options, private executor: Executor){
		['src', 'dest'].forEach(v => {
			(opts[v].indexOf(":") > -1) ? (this[v] = opts[v]) : (this[v] = path.resolve(opts[v]));
		});
		this.setKeys(opts.keys);
		this.test = opts.test ? opts.test : false;
		this.exclude = opts.exclude;
	};

	setKeys(v: Preset | string){
		const setShort = new Set<string>();
		const setLong = new Set<string>();
		const addToShort = setShort.add.bind(setShort);
		const addToLong = setLong.add.bind(setLong);

		const process = (preset: string)=>{
			preset.split(" ").forEach(part => {
				if(part.indexOf("--") === 0){
					addToLong(part.substr(2));
				}
				else if(part.indexOf("-") === 0){
					part.substr(1).split("").forEach(addToShort);
				}
			})
		}

		if(v in Preset){
			process(presetsArgs[Preset[v]]);
		}
		else if(typeof v === "string"){
			process(v)
		}
		else {
			throw new Error("invalid preset");
		}
		this.keysShort = setShort;
		this.keysLong = setLong;
	}

	get keys(): string{
		let out = `-${Array.from(this.keysShort).map(v => `${v}`).join("")}`;
		if(this.keysLong.size > 0){
			out += ` ${Array.from(this.keysLong).map(v => `--${v}`).join(" ")}`
		}
		return out;
	}

	getExcludes(): string[]{
		const excludes = new Set<string>();
		const add = excludes.add.bind(excludes);
		defaultExcludes.forEach(add);
		if(this.exclude){
			this.exclude.forEach(add);
		}
		return Array.from(excludes);
	}

	getString(): string{
		let excludes = this.getExcludes().map(v => `--exclude "${v}"`).join(" ");
		return `rsync ${this.keys} ${excludes} "${this.src}" "${this.dest}"`;
	}

	set test(v: boolean){
		v ? this.keysShort.add("n") : this.keysShort.delete("n");
	}

	exec(){
		this.executor(this.getString(), (err, stdout, stderr)=>{
			if(err){
				console.error("err");
				console.error(err);
			}
			if(stdout){
				console.log(stdout);
			}
			if(stderr){
				console.log("stderr");
				console.log(stderr);
			}
		});
	}
}

export function SyncerFactory(keys: Preset | string, test: boolean, exclude: string[], exec: Executor){
	return function(src: string, dest: string){
		return new Syncer({
			src: src,
			dest: dest,
			keys: keys,
			test: test,
			exclude: exclude,
		}, exec);
	}
}

export function SyncerWithExec(opts: Options): Syncer{
	return new Syncer(opts, exec);
}