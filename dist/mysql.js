"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var file_1 = require("./file");
var tools_1 = require("./tools");
var path = require("path");
var MysqlSource = /** @class */ (function () {
    function MysqlSource(data) {
        this.ssh = data.ssh;
        this.user = data.user;
        this.host = data.host;
        this.password = data.password;
        this.database = data.database;
        this.port = data.port ? data.port : 3306;
    }
    return MysqlSource;
}());
exports.MysqlSource = MysqlSource;
var MysqlTask = /** @class */ (function () {
    function MysqlTask(src, dest) {
        this.src = src;
        this.dest = dest;
    }
    MysqlTask.prototype.getInput = function () {
        var subj = this.src;
        if (subj instanceof file_1.default) {
            return "cat \"" + path.resolve(subj.path) + "\"";
        }
        var command = "mysqldump -P " + subj.port + tools_1.nullFmt(" -h {:?}", subj.host) + " -u" + subj.user + tools_1.nullFmt(" -p{:?}", subj.password) + " " + subj.database;
        if (subj.ssh) {
            command = subj.ssh.getCommand() + " \"" + command + "\"";
        }
        return command;
    };
    MysqlTask.prototype.getOutput = function () {
        var subj = this.dest;
        if (subj instanceof file_1.default) {
            return "\"" + path.resolve(subj.path) + "\"";
        }
        var command = "mysql --port=" + subj.port + tools_1.nullFmt(" -h {:?}", subj.host) + " -u " + subj.user + tools_1.nullFmt(" -p\"{:?}\"", subj.password) + " " + subj.database;
        if (subj.ssh) {
            command = subj.ssh.getCommand() + " \"" + command + "\"";
        }
        return command;
    };
    MysqlTask.prototype.getCommand = function () {
        if (this.src instanceof file_1.default && this.dest instanceof file_1.default) {
            throw new Error("Both {src} and {dest} are instances of File");
        }
        ;
        return [
            this.getInput(),
            this.dest instanceof file_1.default ? ">" : "|",
            this.getOutput(),
        ].join(" ");
    };
    return MysqlTask;
}());
exports.MysqlTask = MysqlTask;
