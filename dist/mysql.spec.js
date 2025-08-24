"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var mysql_1 = require("./mysql");
var ssh_1 = require("./ssh");
var file_1 = require("./file");
var assert = require("assert");
var path = require("path");
require("mocha");
describe("Mysql", function () {
    it("dumps to file", function () {
        var src = new mysql_1.MysqlSource({
            database: "test",
            user: "root",
        });
        var task = new mysql_1.MysqlTask(src, new file_1.default("./dump.sql"));
        assert.strictEqual(task.getCommand(), "mysqldump -P 3306 -uroot test > \"" + path.resolve("./dump.sql") + "\"");
    });
    it("dumps with password", function () {
        var src = new mysql_1.MysqlSource({
            database: "test",
            user: "root",
            password: "pass",
        });
        var task = new mysql_1.MysqlTask(src, new file_1.default("./dump.sql"));
        assert.strictEqual(task.getCommand(), "mysqldump -P 3306 -uroot -ppass test > \"" + path.resolve("./dump.sql") + "\"");
    });
    it("dumps with host", function () {
        var src = new mysql_1.MysqlSource({
            database: "test",
            user: "root",
            host: "dbhost",
        });
        var task = new mysql_1.MysqlTask(src, new file_1.default("./dump.sql"));
        assert.strictEqual(task.getCommand(), "mysqldump -P 3306 -h dbhost -uroot test > \"" + path.resolve("./dump.sql") + "\"");
    });
    it("dumps to file over ssh", function () {
        var src = new mysql_1.MysqlSource({
            database: "test",
            user: "root",
            ssh: new ssh_1.default({
                host: "fry",
            })
        });
        var task = new mysql_1.MysqlTask(src, new file_1.default("./dump.sql"));
        assert.strictEqual(task.getCommand(), "ssh -p 22 fry \"mysqldump -P 3306 -uroot test\" > \"" + path.resolve("./dump.sql") + "\"");
    });
    it("loads from file", function () {
        var db = new mysql_1.MysqlSource({
            database: "test",
            user: "root",
        });
        var task = new mysql_1.MysqlTask(new file_1.default("./dump.sql"), db);
        assert.strictEqual(task.getCommand(), "cat \"" + path.resolve("./dump.sql") + "\" | mysql --port=3306 -u root test");
    });
    it("loads from file with password", function () {
        var db = new mysql_1.MysqlSource({
            database: "test",
            user: "root",
            password: "pass",
        });
        var task = new mysql_1.MysqlTask(new file_1.default("./dump.sql"), db);
        assert.strictEqual(task.getCommand(), "cat \"" + path.resolve("./dump.sql") + "\" | mysql --port=3306 -u root -p\"pass\" test");
    });
    it("loads from file with host", function () {
        var db = new mysql_1.MysqlSource({
            database: "test",
            user: "root",
            host: "dbhost",
        });
        var task = new mysql_1.MysqlTask(new file_1.default("./dump.sql"), db);
        assert.strictEqual(task.getCommand(), "cat \"" + path.resolve("./dump.sql") + "\" | mysql --port=3306 -h dbhost -u root test");
    });
    it("loads between db", function () {
        var dba = new mysql_1.MysqlSource({
            database: "localdb",
            user: "root",
        });
        var dbb = new mysql_1.MysqlSource({
            database: "remotedb",
            user: "root",
        });
        var task = new mysql_1.MysqlTask(dba, dbb);
        assert.strictEqual(task.getCommand(), "mysqldump -P 3306 -uroot localdb | mysql --port=3306 -u root remotedb");
    });
    it("loads between db over ssh", function () {
        var dba = new mysql_1.MysqlSource({
            database: "localdb",
            user: "root",
        });
        var dbb = new mysql_1.MysqlSource({
            database: "remotedb",
            user: "root",
            ssh: new ssh_1.default({
                host: "remotehost"
            })
        });
        var task = new mysql_1.MysqlTask(dba, dbb);
        assert.strictEqual(task.getCommand(), "mysqldump -P 3306 -uroot localdb | ssh -p 22 remotehost \"mysql --port=3306 -u root remotedb\"");
    });
});
