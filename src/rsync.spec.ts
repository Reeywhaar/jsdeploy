import {RsyncTask, SyncPreset, BackupPreset} from "./rsync";
import * as assert from "assert";

describe("Rsync", function () {
	it("runs", function () {
		const task = new RsyncTask({
			src: "./srcdir",
			dest: "../destdir",
		});
		assert(task.getCommand().indexOf("rsync -arvuzc --delete") === 0);
		assert(!!task.getCommand().match(/^rsync -arvuzc --delete (--exclude \".*?\")+ \"\.\/srcdir\" \"\.\.\/destdir\"/g), task.getCommand());
	});
	it("runs in test", function () {
		const task = new RsyncTask({
			src: "./srcdir",
			dest: "../destdir",
			test: true,
		});
		assert(task.getCommand().indexOf("rsync -arvuzc --delete -n") === 0);
	});
});