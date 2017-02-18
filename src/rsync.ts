import {Task} from "./task";
import {nullFmt} from "./tools";

export class DefaultPreset{
	options = "";
}

export class SyncPreset extends DefaultPreset{
	options = "-arvuzc --delete";
}

export class BackupPreset extends DefaultPreset{
	options = "-varz --progress --delete";
}

export class RsyncTask implements Task{
	src: string;
	dest: string;
	preset: DefaultPreset | string;
	excludes: string[];
	test: boolean;
	private defaultExcludes = [
		".DS_Store",
		"*.log",
		"*.tmp",
		".git",
		".gitignore",
		".gitattributes",
	]

	constructor(data: {
		src: string,
		dest: string,
		preset?: DefaultPreset | string,
		excludes?: string[],
		test?: boolean,
	}){
		this.src = data.src;
		this.dest = data.dest;
		this.preset = data.preset ? data.preset : new SyncPreset();
		this.excludes = data.excludes ? data.excludes : [];
		this.test = typeof(data.test) !== "undefined" ? data.test : false;
	}

	get keys(): string{
		if(this.preset instanceof DefaultPreset){
			return this.preset.options;
		}
		return this.preset;
	}

	get fullExcludes(): string[]{
		return [...this.defaultExcludes, ...this.excludes];
	}

	getCommand(): string{
		const excludes = this.fullExcludes.map((x) => `--exclude "${x}"`).join(" ");
		return `rsync ${this.keys}${this.test ? " -n" : ""} ${excludes} "${this.src}" "${this.dest}" | grep -E '^deleting|[^/]$'`;
	}

	private getData(){
		return {
			src: this.src,
			dest: this.dest,
			preset: this.preset,
			excludes: this.excludes,
			test: this.test,
		}
	}

	set(data: {
		src?: string,
		dest?: string,
		preset?: DefaultPreset | string,
		excludes?: string[],
		test?: boolean,
	}){
		const obj = Object.assign({}, this.getData(), data);
		return new RsyncTask(obj);
	}

	swap(){
		return this.set({
			src: this.dest,
			dest: this.src,
		});
	}
}