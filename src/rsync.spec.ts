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
	it("set", function () {
		const task = new RsyncTask({
			src: "./srcdir",
			dest: "../destdir",
			test: true,
		});
		const taskb = task.set({src: "../well"});
		assert.strictEqual(task.src, "./srcdir");
		assert.strictEqual(taskb.src, "../well");
	});
	it("swaps", function () {
		const task = new RsyncTask({
			src: "./srcdir",
			dest: "../destdir",
			test: true,
		});
		const taskb = task.swap();
		assert.strictEqual(taskb.src, task.dest);
		assert.strictEqual(taskb.dest, task.src);
	});
});