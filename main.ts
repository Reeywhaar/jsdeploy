"use strict";
import {spawn} from "child_process";
import * as path from "path";
import * as fs from "fs";
import * as chalk from "chalk";

export type Executor = (cmd: string) => Promise<string>;

const cwd = process.cwd();

export function execFactory(onStart: (cmd:string)=>void, onIn: Function, onErr: Function): (cmd: string) => Promise<string>{
	return (cmd: string): Promise<string> => {
		return new Promise<string>((resolve, reject)=>{
			onStart(cmd);
			let runner = spawn("/bin/sh", ["-c", cmd]);

			let output: string[] = [];
			let error: string[] = [];

			runner.stdout.on('data', (data: Buffer) => {
				if(data){
					output.push(`${data}`);
					onIn(`${data}`);
				}
			});

			runner.stderr.on('data', (data: Buffer) => {
				if(data){
					error.push(`${data}`);
					onErr(`${data}`);
				}
			});

			runner.on('close', (code: number) => {
				if(code !== 0){
					return reject(new Error(`code: ${code}\n${error.join("\n")}`));
				}
				resolve(output.join(""));
			});
		});
	};
}

export const exec: Executor = function(cmd:string): Promise<string>{
	const execer = execFactory((cmd)=> {
		console.log(`${chalk.green(`#: ${cmd}`)}`);
	},(data: string)=>{
		console.log(data);
	}, (data: string)=>{
		console.log(chalk.red("error:"));
		console.log(data);
	});
	return execer(cmd);
}

function promiseSequence<T>(...promises: (() => Promise<T>)[]): Promise<T[]>{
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

const defaultExcludes = [
	".DS_Store",
	"*.log",
	"*.tmp",
	".git",
]

const presetsArgs: {[key: string]: string} = {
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
		(opts.dest.indexOf(":") > -1) ? (this.dest = opts.dest as string) : (this.dest = path.resolve(opts.dest));
		(opts.src.indexOf(":") > -1) ? (this.src = opts.src as string) : (this.src = path.resolve(opts.src));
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
				else {
					throw new Error(`unknown keys type: ${part}`);
				}
			})
		}

		if(v in Preset){
			process(presetsArgs[Preset[<number>v]]);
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

	exec(): Promise<string>{
		return this.executor(this.getString());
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

export interface MysqlOptions{
	user: string;
	password: string;
	database: string;
	path: string;
	port?: number;
	ssh?: string;
	sshPort?: number;
}

export class MysqlManager{
	user:string;
	password: string;
	database: string;
	path: string;
	port: number;
	ssh?: string;
	sshPort?: number;
	constructor(opts: MysqlOptions, private exec: Executor){
		this.user = opts.user;
		this.password = opts.password;
		this.database = opts.database;
		this.path = path.resolve(opts.path);
		opts.port ? (this.port = opts.port) : (this.port = 3306);
		if(opts.ssh){
			this.ssh = opts.ssh;
			opts.sshPort ? (this.sshPort = opts.sshPort) : (this.sshPort = 22);
		}
	}
	getDumpString(): string{
		const basicStr = `mysqldump -P ${this.port} -u${this.user} -p${this.password} ${this.database}`;
		if(this.ssh){
			return `ssh -p ${this.sshPort} ${this.ssh} "${basicStr}" > "${this.path}"`;
		} else {
			return `${basicStr} > "${this.path}"`;
		}
	}

	getLoadString(): string{
		const basicStr = `mysql --port=${this.port} -u ${this.user} -p ${this.password} ${this.database}`;
		if(this.ssh){
			return `ssh -p ${this.sshPort} ${this.ssh} "${basicStr}" < "${this.path}"`;
		} else {
			return `${basicStr} < "${this.path}"`;
		}
	}

	load(): Promise<string>{
		return this.exec(this.getLoadString());
	}

	dump(): Promise<string>{
		return this.exec(this.getDumpString());
	}
}

export function MysqlManagerWithExec(opts: MysqlOptions): MysqlManager{
	return new MysqlManager(opts, exec);
}

export function objectHasKeys(obj: Object, ...keys: string[]){
	for(let key of keys){
		if(!(key in obj)) return false;
	}
	return true;
}

function isRsyncTask(task: Object): boolean{
	return objectHasKeys(task, "src", "dest", "keys")
}

function isMysqlTask(task: Object): boolean{
	return objectHasKeys(task, "user", "password", "database", "mode");
}

function isCommandTask(task: Object): boolean{
	return objectHasKeys(task, "command");
}

export function isTask(task: any){
	for(let matcher of Object.keys((<any>isTask).matchers)){
		if((<any>isTask).matchers[matcher](task)){
			return true;
		};
	}

	return false;
}

(<any>isTask).matchers = {
	rsync(task: Object): boolean{
		return objectHasKeys(task, "src", "dest", "keys")
	},
	mysql(task: Object): boolean{
		return objectHasKeys(task, "user", "password", "database", "mode");
	},
	command(task: Object): boolean{
		return objectHasKeys(task, "command");
	}
}

export interface RsyncTask extends Options{
}

export interface MysqlTask extends MysqlOptions{
	mode: "dump" | "load",
}

export interface CommandTask{
	command: string;
}

export type Task = RsyncTask|MysqlTask|CommandTask;

export function convertTaskToString(task: Task): string{
	let command: string;

	const execMock = (cmd:string)=>{
		return Promise.resolve("");
	}

	if(isRsyncTask(task)){
		let syncer = new Syncer(task as Options, execMock);
		command = syncer.getString();
	}
	else if(isMysqlTask(task)){
		let mysql = new MysqlManager(task as MysqlOptions, execMock);
		switch ((<MysqlTask>task).mode){
			case "dump":
				command = mysql.getDumpString();
				break;
			case "load":
				command = mysql.getLoadString();
				break;
			default:
				throw new Error("task must have either load or dump option");
		};
	}
	else if(isCommandTask(task)){
		command = (<CommandTask>task).command;
	} else {
		throw new Error("supplied task is of unknown type");
	}

	return command;
}

export function runWithShell(executor: (cmd: string)=>Promise<string>, ...tasks: Task[]): Promise<string>{
	function onError(e: Error){
		process.exit();
	}
	tasks.forEach((task, index)=>{
		if(!isTask(task)){
			throw new Error(`task #${index} type is unknown`);
		}
	})

	const commandsStrings = tasks.map(task => {
		return convertTaskToString(task);
	});

	const commandsPrepared = commandsStrings.map(shellCmd => {
		return () => executor(shellCmd);
	});

	return new Promise((resolve, reject)=>{
		promiseSequence<string>(...commandsPrepared).then(data => {
			resolve(data.filter(i=>{
				return i;
			}).join(""));
		}).catch(reject);
	});
}

export function run(...tasks: Task[]): Promise<string>{
	return runWithShell(exec, ...tasks);
}

/*
gulp.task("deploy", (done)=>{
	return run({
		command: "ls",
	}).then(done);
});
*/