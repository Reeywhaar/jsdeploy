import {Task} from "./task";
import SSH from "./ssh";
import File from "./file";
import {nullFmt} from "./tools";
import * as path from "path";

export class MysqlSource{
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
	}){
		this.ssh = data.ssh;
		this.user = data.user;
		this.host = data.host;
		this.password = data.password;
		this.database = data.database;
		this.port = data.port ? data.port : 3306;
	}
}

export class MysqlTask implements Task{
	constructor(
		public src: MysqlSource | File,
		public dest: MysqlSource | File,
	){}

	getInput(): string{
		const subj = this.src;
		if(subj instanceof File){
			return `cat "${path.resolve(subj.path)}"`;
		}

		let command = `mysqldump -P ${subj.port}${nullFmt(" -h {:?}", subj.host)} -u${subj.user}${nullFmt(" -p{:?}", subj.password)} ${subj.database}`;
		if(subj.ssh){
			command = `${subj.ssh.getCommand()} "${command}"`
		}
		return command;
	}

	getOutput(): string{
		const subj = this.dest;
		if (subj instanceof File) {
			return `"${path.resolve(subj.path)}"`;
		}

		let command = `mysql --port=${subj.port}${nullFmt(" -h {:?}", subj.host)} -u ${subj.user}${nullFmt(` -p"{:?}"`, subj.password)} ${subj.database}`
		if (subj.ssh) {
			command = `${subj.ssh.getCommand()} "${command}"`
		}
		return command;
	}

	getCommand(): string{
		if(this.src instanceof File && this.dest instanceof File){
			throw new Error("Both {src} and {dest} are instances of File");
		};
		return [
			this.getInput(),
			this.dest instanceof File ? ">" : "|",
			this.getOutput(),
		].join(" ");
	}
}