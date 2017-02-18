import {Task, implementsTask} from "./task";
import {taskExecutor} from "./executor";
import {promiseSequence} from "./tools";

export {default as File} from "./file";
export {default as SSH} from "./ssh";
export {MysqlSource, MysqlTask} from "./mysql";
export {RsyncTask, SyncPreset as RsyncSyncPreset, BackupPreset as RsyncBackupPreset} from "./rsync";

export function run(...tasks: (Task | string)[]): Promise<string> {
	function onError(e: Error) {
		process.exit();
	}
	tasks.forEach((task, index) => {
		if (!(typeof task === "string" || implementsTask(task))) {
			throw new Error(`task #${index} type is unknown`);
		}
	});

	const tasksPromises = tasks.map(cmd => () => taskExecutor(cmd));

	return promiseSequence(...tasksPromises)
		.then(data => data.filter(i => i).join(""));
}

export function gulpRun(...tasks: (Task | string)[]): (done: (reason?: any) => void) => void {
	return (done: (reason?: any) => void) => {
		run(...tasks)
			.then(() => done())
			.catch(done);
	}
}