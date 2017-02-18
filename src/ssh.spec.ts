import SSH from "./ssh";
import * as assert from "assert";

describe("SSH", function(){
	it("runs", function(){
		const ssh = new SSH({
			host: "testhost"
		});
		assert.strictEqual(ssh.getCommand(), "ssh -p 22 testhost");
	});
	it("runs with port", function(){
		const ssh = new SSH({
			host: "testhost",
			port: 3183,
		});
		assert.strictEqual(ssh.getCommand(), "ssh -p 3183 testhost");
	});
	it("runs with user", function(){
		const ssh = new SSH({
			host: "testhost",
			user: "member",
		});
		assert.strictEqual(ssh.getCommand(), "ssh -p 22 member@testhost");
	});
});