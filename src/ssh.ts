import {nullFmt} from "./tools";

export default class SSHParameters{
	host: string;
	user?: string;
	port?: number;
	constructor(data: {
		host: string,
		user?: string,
		port?: number,
	}){
		this.host = data.host;
		this.user = data.user;
		this.port = data.port ? data.port : 22;
	}

	getCommand(): string{
		return `ssh -p ${this.port} ${nullFmt("{:?}@", this.user)}${this.host}`;
	}
}