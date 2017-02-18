import { spawn } from "child_process";
import * as chalk from "chalk";
import {Task, implementsTask} from "./task";
import {promiseSequence} from "./tools";

export function execFactory(
	onStart: (cmd: string) => void,
	onIn: Function,
	onErr: Function
): (cmd: string) => Promise<string> {
	return (cmd: string): Promise<string> => {
		return new Promise<string>((resolve, reject) => {
			onStart(cmd);
			let runner = spawn("/bin/sh", ["-c", cmd]);

			let output: string[] = [];
			let error: string[] = [];

			runner.stdout.on('data', (data: Buffer) => {
				if (data) {
					output.push(`${data}`);
					onIn(`${data}`);
				}
			});

			runner.stderr.on('data', (data: Buffer) => {
				if (data) {
					error.push(`${data}`);
					onErr(`${data}`);
				}
			});

			runner.on('close', (code: number) => {
				if (code !== 0) {
					return reject(new Error(`code: ${code}\n${error.join("\n")}`));
				}
				resolve(output.join(""));
			});
		});
	};
}

export const executor = execFactory((cmd) => {
	console.log(`${chalk.green(`#: ${cmd}`)}`);
}, (data: string) => {
	console.log(data);
}, (data: string) => {
	console.log(chalk.red("error:"));
	console.log(data);
});

export function taskExecutor(task: Task | string){
	if(implementsTask(task)){
		return executor(task.getCommand());
	}
	return executor(task);
}