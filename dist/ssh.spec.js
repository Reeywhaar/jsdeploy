"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var ssh_1 = require("./ssh");
var assert = require("assert");
describe("SSH", function () {
    it("runs", function () {
        var ssh = new ssh_1.default({
            host: "testhost"
        });
        assert.strictEqual(ssh.getCommand(), "ssh -p 22 testhost");
    });
    it("runs with port", function () {
        var ssh = new ssh_1.default({
            host: "testhost",
            port: 3183,
        });
        assert.strictEqual(ssh.getCommand(), "ssh -p 3183 testhost");
    });
    it("runs with user", function () {
        var ssh = new ssh_1.default({
            host: "testhost",
            user: "member",
        });
        assert.strictEqual(ssh.getCommand(), "ssh -p 22 member@testhost");
    });
});
