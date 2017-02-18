import {MysqlTask, MysqlSource} from "./mysql";
import SSH from "./ssh";
import File from "./file";
import * as assert from "assert";
import * as path from "path";
import "mocha";

describe("Mysql", function(){
	it("dumps to file", function(){
		const src = new MysqlSource({
			database: "test",
			user: "root",
		});
		const task = new MysqlTask(src, new File("./dump.sql"));
		assert.strictEqual(
			task.getCommand(),
			`mysqldump -P 3306 -uroot test > "${path.resolve("./dump.sql")}"`
		);
	});
	it("dumps with password", function(){
		const src = new MysqlSource({
			database: "test",
			user: "root",
			password: "pass",
		});
		const task = new MysqlTask(src, new File("./dump.sql"));
		assert.strictEqual(
			task.getCommand(),
			`mysqldump -P 3306 -uroot -ppass test > "${path.resolve("./dump.sql")}"`
		);
	});
	it("dumps with host", function(){
		const src = new MysqlSource({
			database: "test",
			user: "root",
			host: "dbhost",
		});
		const task = new MysqlTask(src, new File("./dump.sql"));
		assert.strictEqual(
			task.getCommand(),
			`mysqldump -P 3306 -h dbhost -uroot test > "${path.resolve("./dump.sql")}"`
		);
	});
	it("dumps to file over ssh", function(){
		const src = new MysqlSource({
			database: "test",
			user: "root",
			ssh: new SSH({
				host: "fry",
			})
		});
		const task = new MysqlTask(src, new File("./dump.sql"));
		assert.strictEqual(
			task.getCommand(),
			`ssh -p 22 fry "mysqldump -P 3306 -uroot test" > "${path.resolve("./dump.sql")}"`
		);
	});
	it("loads from file", function(){
		const db = new MysqlSource({
			database: "test",
			user: "root",
		});
		const task = new MysqlTask(new File("./dump.sql"), db);
		assert.strictEqual(
			task.getCommand(),
			`cat "${path.resolve("./dump.sql")}" | mysql --port=3306 -u root test`
		);
	});
	it("loads from file with password", function(){
		const db = new MysqlSource({
			database: "test",
			user: "root",
			password: "pass",
		});
		const task = new MysqlTask(new File("./dump.sql"), db);
		assert.strictEqual(
			task.getCommand(),
			`cat "${path.resolve("./dump.sql")}" | mysql --port=3306 -u root -p"pass" test`
		);
	});
	it("loads from file with host", function(){
		const db = new MysqlSource({
			database: "test",
			user: "root",
			host: "dbhost",
		});
		const task = new MysqlTask(new File("./dump.sql"), db);
		assert.strictEqual(
			task.getCommand(),
			`cat "${path.resolve("./dump.sql")}" | mysql --port=3306 -h dbhost -u root test`
		);
	});
	it("loads between db", function(){
		const dba = new MysqlSource({
			database: "localdb",
			user: "root",
		});
		const dbb = new MysqlSource({
			database: "remotedb",
			user: "root",
		});
		const task = new MysqlTask(dba, dbb);
		assert.strictEqual(
			task.getCommand(),
			`mysqldump -P 3306 -uroot localdb | mysql --port=3306 -u root remotedb`
		);
	});
	it("loads between db over ssh", function(){
		const dba = new MysqlSource({
			database: "localdb",
			user: "root",
		});
		const dbb = new MysqlSource({
			database: "remotedb",
			user: "root",
			ssh: new SSH({
				host: "remotehost"
			})
		});
		const task = new MysqlTask(dba, dbb);
		assert.strictEqual(
			task.getCommand(),
			`mysqldump -P 3306 -uroot localdb | ssh -p 22 remotehost "mysql --port=3306 -u root remotedb"`
		);
	});
})