"use strict";
var child_process_1 = require("child_process");
var path = require("path");
var cwd = process.cwd();
var defaultExcludes = [
    ".DS_Store",
    "*.log",
    "*.tmp",
    ".git",
];
var presetsArgs = {
    "Sync": "-arvuzc --delete",
    "Backup": "-varz --progress",
};
(function (Preset) {
    Preset[Preset["Sync"] = 0] = "Sync";
    Preset[Preset["Backup"] = 1] = "Backup";
})(exports.Preset || (exports.Preset = {}));
var Preset = exports.Preset;
var Syncer = (function () {
    function Syncer(opts, executor) {
        var _this = this;
        this.executor = executor;
        ['src', 'dest'].forEach(function (v) {
            (opts[v].indexOf(":") > -1) ? (_this[v] = opts[v]) : (_this[v] = path.resolve(opts[v]));
        });
        this.setKeys(opts.keys);
        this.test = opts.test ? opts.test : false;
        this.exclude = opts.exclude;
    }
    ;
    Syncer.prototype.setKeys = function (v) {
        var setShort = new Set();
        var setLong = new Set();
        var addToShort = setShort.add.bind(setShort);
        var addToLong = setLong.add.bind(setLong);
        var process = function (preset) {
            preset.split(" ").forEach(function (part) {
                if (part.indexOf("--") === 0) {
                    addToLong(part.substr(2));
                }
                else if (part.indexOf("-") === 0) {
                    part.substr(1).split("").forEach(addToShort);
                }
            });
        };
        if (v in Preset) {
            process(presetsArgs[Preset[v]]);
        }
        else if (typeof v === "string") {
            process(v);
        }
        else {
            throw new Error("invalid preset");
        }
        this.keysShort = setShort;
        this.keysLong = setLong;
    };
    Object.defineProperty(Syncer.prototype, "keys", {
        get: function () {
            var out = "-" + Array.from(this.keysShort).map(function (v) { return ("" + v); }).join("");
            if (this.keysLong.size > 0) {
                out += " " + Array.from(this.keysLong).map(function (v) { return ("--" + v); }).join(" ");
            }
            return out;
        },
        enumerable: true,
        configurable: true
    });
    Syncer.prototype.getExcludes = function () {
        var excludes = new Set();
        var add = excludes.add.bind(excludes);
        defaultExcludes.forEach(add);
        if (this.exclude) {
            this.exclude.forEach(add);
        }
        return Array.from(excludes);
    };
    Syncer.prototype.getString = function () {
        var excludes = this.getExcludes().map(function (v) { return ("--exclude \"" + v + "\""); }).join(" ");
        return "rsync " + this.keys + " " + excludes + " \"" + this.src + "\" \"" + this.dest + "\"";
    };
    Object.defineProperty(Syncer.prototype, "test", {
        set: function (v) {
            v ? this.keysShort.add("n") : this.keysShort.delete("n");
        },
        enumerable: true,
        configurable: true
    });
    Syncer.prototype.exec = function () {
        this.executor(this.getString(), function (err, stdout, stderr) {
            if (err) {
                console.error("err");
                console.error(err);
            }
            if (stdout) {
                console.log(stdout);
            }
            if (stderr) {
                console.log("stderr");
                console.log(stderr);
            }
        });
    };
    return Syncer;
}());
exports.Syncer = Syncer;
function SyncerFactory(keys, test, exclude, exec) {
    return function (src, dest) {
        return new Syncer({
            src: src,
            dest: dest,
            keys: keys,
            test: test,
            exclude: exclude,
        }, exec);
    };
}
exports.SyncerFactory = SyncerFactory;
function SyncerWithExec(opts) {
    return new Syncer(opts, child_process_1.exec);
}
exports.SyncerWithExec = SyncerWithExec;
