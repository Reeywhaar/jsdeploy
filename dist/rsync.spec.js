"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var rsync_1 = require("./rsync");
var assert = require("assert");
describe("Rsync", function () {
    it("runs", function () {
        var task = new rsync_1.RsyncTask({
            src: "./srcdir",
            dest: "../destdir",
        });
        assert(task.getCommand().indexOf("rsync -arvuzc --delete") === 0);
        assert(!!task.getCommand().match(/^rsync -arvuzc --delete (--exclude \".*?\")+ \"\.\/srcdir\" \"\.\.\/destdir\"/g), task.getCommand());
    });
    it("runs in test", function () {
        var task = new rsync_1.RsyncTask({
            src: "./srcdir",
            dest: "../destdir",
            test: true,
        });
        assert(task.getCommand().indexOf("rsync -arvuzc --delete -n") === 0);
    });
    it("set", function () {
        var task = new rsync_1.RsyncTask({
            src: "./srcdir",
            dest: "../destdir",
            test: true,
        });
        var taskb = task.set({ src: "../well" });
        assert.strictEqual(task.src, "./srcdir");
        assert.strictEqual(taskb.src, "../well");
    });
    it("swaps", function () {
        var task = new rsync_1.RsyncTask({
            src: "./srcdir",
            dest: "../destdir",
            test: true,
        });
        var taskb = task.swap();
        assert.strictEqual(taskb.src, task.dest);
        assert.strictEqual(taskb.dest, task.src);
    });
});
