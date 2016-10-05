"use strict";
const assert = require("assert");
const S = require("../main.js");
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
			`rsync -varzn --exclude ".DS_Store" --exclude "*.log" --exclude "*.tmp" --exclude ".git" "/a" "/b"`,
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
})