"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var child_process_1 = require("child_process");
var chalk = require("chalk");
var task_1 = require("./task");
function execFactory(onStart, onIn, onErr) {
    return function (cmd) {
        return new Promise(function (resolve, reject) {
            onStart(cmd);
            var runner = child_process_1.spawn("/bin/sh", ["-c", cmd]);
            var output = [];
            var error = [];
            runner.stdout.on('data', function (data) {
                if (data) {
                    output.push("" + data);
                    onIn("" + data);
                }
            });
            runner.stderr.on('data', function (data) {
                if (data) {
                    error.push("" + data);
                    onErr("" + data);
                }
            });
            runner.on('close', function (code) {
                if (code !== 0) {
                    return reject(new Error("code: " + code + "\n" + error.join("\n")));
                }
                resolve(output.join(""));
            });
        });
    };
}
exports.execFactory = execFactory;
exports.executor = execFactory(function (cmd) {
    console.log("" + chalk.green("#: " + cmd));
}, function (data) {
    console.log(data);
}, function (data) {
    console.log(chalk.red("error:"));
    console.log(data);
});
function taskExecutor(task) {
    if (task_1.implementsTask(task)) {
        return exports.executor(task.getCommand());
    }
    return exports.executor(task);
}
exports.taskExecutor = taskExecutor;
