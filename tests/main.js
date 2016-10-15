"use strict";
const assert = require("assert");
const S = require("../dist/main.js");
const exec = (b, cb) => {};

describe("Syncer", ()=>{
	it("works", ()=>{
		const syncer = new S.Syncer({
			src: "/a",
			dest: "/b",
			keys: "-varz",
			test: true,
		}, exec);
		assert(syncer);
		assert.strictEqual(
			`rsync -varzn --exclude ".DS_Store" --exclude "*.log" --exclude "*.tmp" --exclude ".git" --exclude ".gitignore" --exclude ".gitattributes" "/a/" "/b/" | grep -E '^deleting|[^/]$'`,
			syncer.getString()
		);
	});
	it("accepts preset", ()=>{
		const syncer = new S.Syncer({
			src: "/a",
			dest: "/b",
			keys: S.Preset.Sync,
			test: true,
		}, exec);
		assert.strictEqual(
			`-arvuzcn --delete`,
			syncer.keys
		);
	});
	it("throws if keys invalid", ()=>{
		assert.throws(()=>{
			new S.Syncer({
				src: "/a",
				dest: "/b",
				keys: "balaba --delete",
				test: true,
			}, exec);
		}, err => {
			return err.message === "unknown keys type: balaba";
		});
	});
});

describe("MysqlManager", ()=>{
	it("works", ()=>{
		const m = new S.MysqlManager({
			user: "root",
			password: "test",
			database: "testdb",
			path: "./data.sql",
		}, exec);
		assert(m);
	});
	it("load string", ()=>{
		const m = new S.MysqlManager({
			user: "root",
			password: "test",
			database: "testdb",
			path: "./data.sql",
		}, exec);
		assert.strictEqual(
			`mysql --port=3306 -u root -p"test" testdb < "/Volumes/Data/reeywhaar/Code/jsdeploy/data.sql"`,
			m.getLoadString()
		);
	});
	it("load string over ssh", ()=>{
		const m = new S.MysqlManager({
			user: "root",
			password: "test",
			database: "testdb",
			path: "./data.sql",
			ssh: "fry",
		}, exec);
		assert.strictEqual(
			`ssh -p 22 fry "mysql --port=3306 -u root -p"test" testdb" < "/Volumes/Data/reeywhaar/Code/jsdeploy/data.sql"`,
			m.getLoadString()
		);
	});
	it("dump string", ()=>{
		const m = new S.MysqlManager({
			user: "root",
			password: "test",
			database: "testdb",
			path: "./data.sql",
		}, exec);
		assert.strictEqual(
			`mysqldump -P 3306 -uroot -ptest testdb > "/Volumes/Data/reeywhaar/Code/jsdeploy/data.sql"`,
			m.getDumpString()
		);
	});
	it("dump string over ssh", ()=>{
		const m = new S.MysqlManager({
			user: "root",
			password: "test",
			database: "testdb",
			path: "./data.sql",
			ssh: "fry",
		}, exec);
		assert.strictEqual(
			`ssh -p 22 fry "mysqldump -P 3306 -uroot -ptest testdb" > "/Volumes/Data/reeywhaar/Code/jsdeploy/data.sql"`,
			m.getDumpString()
		);
	});
});

describe("runner", ()=>{
	it("runs rsync task", ()=>{
		const task = S.convertTaskToString({
			src: "/a",
			dest: "/b",
			keys: S.Preset.Sync,
			test: true,
		})
		assert.strictEqual("rsync", task.substr(0, 5));
	});
	it("runs mysql task", ()=>{
		const task = S.convertTaskToString({
			user: "root",
			password: "test",
			database: "testdb",
			path: "./data.sql",
			ssh: "fry",
			mode: "dump",
		})
		assert.strictEqual("ssh", task.substr(0, 3));
		assert.ok(task.indexOf("mysqldump") > -1);
	});
	it("runs command task", ()=>{
		const task = S.convertTaskToString("ls -al");
		assert.strictEqual("ls -al", task);
	});
	it("throws if not a task", ()=>{
		assert.throws(function(){
			const task = S.convertTaskToString({
				user: "root",
				password: "test",
				database: "testdb",
				path: "./data.sql",
				ssh: "fry",
				//mode propery is absent
			})
		});
	});

	const shellExecMock = S.execFactory(()=>{}, ()=>{}, ()=>{});

	it("runs", (done)=>{
		S.runWithShell(shellExecMock, `echo "hello"`).then((data)=>{
			assert.strictEqual("hello\n", data);
			done();
		});
	});
	it("runs multiple", (done)=>{
		S.runWithShell(shellExecMock, `echo "hello"`, `echo "goodbye"`).then((data)=>{
			assert.strictEqual("hello\ngoodbye\n", data);
			done();
		}).catch(done);
	});
	it("runs parallel", function(done){
		this.timeout(2000);
		S.runWithShell(shellExecMock, `echo "hello"`, 'sleep 1', `echo "second"`).then((data)=>{
			assert.strictEqual("hello\nsecond\n", data);
			done();
		}).catch(done);
	});
	it("throws if command unknown", ()=>{
		assert.throws(()=>{
			S.runWithShell(shellExecMock, {
				silva: "true",
			}).then(()=>{
			});
		}, (err)=>{
			return err.message === "task #0 type is unknown";
		});
	});
})