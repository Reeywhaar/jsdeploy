"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var task_1 = require("./task");
var executor_1 = require("./executor");
var tools_1 = require("./tools");
var file_1 = require("./file");
exports.File = file_1.default;
var ssh_1 = require("./ssh");
exports.SSH = ssh_1.default;
var mysql_1 = require("./mysql");
exports.MysqlSource = mysql_1.MysqlSource;
exports.MysqlTask = mysql_1.MysqlTask;
var rsync_1 = require("./rsync");
exports.RsyncTask = rsync_1.RsyncTask;
exports.RsyncSyncPreset = rsync_1.SyncPreset;
exports.RsyncBackupPreset = rsync_1.BackupPreset;
function run() {
    var tasks = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        tasks[_i] = arguments[_i];
    }
    function onError(e) {
        process.exit();
    }
    tasks.forEach(function (task, index) {
        if (!(typeof task === "string" || task_1.implementsTask(task))) {
            throw new Error("task #" + index + " type is unknown");
        }
    });
    var tasksPromises = tasks.map(function (cmd) { return function () { return executor_1.taskExecutor(cmd); }; });
    return tools_1.promiseSequence.apply(void 0, tasksPromises).then(function (data) { return data.filter(function (i) { return i; }).join(""); });
}
exports.run = run;
function gulpRun() {
    var tasks = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        tasks[_i] = arguments[_i];
    }
    return function (done) {
        run.apply(void 0, tasks).then(function () { return done(); })
            .catch(done);
    };
}
exports.gulpRun = gulpRun;
