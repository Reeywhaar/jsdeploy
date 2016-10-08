"use strict";
var child_process_1 = require("child_process");
var path = require("path");
var chalk = require("chalk");
var tools_1 = require("./tools");
var cwd = process.cwd();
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
exports.exec = function (cmd) {
    var execer = execFactory(function (cmd) {
        console.log("" + chalk.green("#: " + cmd));
    }, function (data) {
        console.log(data);
    }, function (data) {
        console.log(chalk.red("error:"));
        console.log(data);
    });
    return execer(cmd);
};
var defaultExcludes = [
    ".DS_Store",
    "*.log",
    "*.tmp",
    ".git",
    ".gitignore",
    ".gitattributes",
];
var presetsArgs = {
    "Sync": "-arvuzc --delete",
    "Backup": "-varz --progress --delete",
};
(function (Preset) {
    Preset[Preset["Sync"] = 0] = "Sync";
    Preset[Preset["Backup"] = 1] = "Backup";
})(exports.Preset || (exports.Preset = {}));
var Preset = exports.Preset;
var Syncer = (function () {
    function Syncer(opts, executor) {
        this.executor = executor;
        (opts.dest.indexOf(":") > -1) ? (this.dest = opts.dest) : (this.dest = path.resolve(opts.dest) + "/");
        (opts.src.indexOf(":") > -1) ? (this.src = opts.src) : (this.src = path.resolve(opts.src) + "/");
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
                else {
                    throw new Error("unknown keys type: " + part);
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
        return "rsync " + this.keys + " " + excludes + " \"" + this.src + "\" \"" + this.dest + "\" | grep -E '^deleting|[^/]$'";
    };
    Object.defineProperty(Syncer.prototype, "test", {
        set: function (v) {
            v ? this.keysShort.add("n") : this.keysShort.delete("n");
        },
        enumerable: true,
        configurable: true
    });
    Syncer.prototype.exec = function () {
        return this.executor(this.getString());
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
    return new Syncer(opts, exports.exec);
}
exports.SyncerWithExec = SyncerWithExec;
var MysqlManager = (function () {
    function MysqlManager(opts, exec) {
        this.exec = exec;
        this.user = opts.user;
        this.password = opts.password;
        this.database = opts.database;
        this.path = path.resolve(opts.path);
        opts.port ? (this.port = opts.port) : (this.port = 3306);
        if (opts.ssh) {
            this.ssh = opts.ssh;
            opts.sshPort ? (this.sshPort = opts.sshPort) : (this.sshPort = 22);
        }
    }
    MysqlManager.prototype.getDumpString = function () {
        var basicStr = "mysqldump -P " + this.port + " -u" + this.user + " -p" + this.password + " " + this.database;
        if (this.ssh) {
            return "ssh -p " + this.sshPort + " " + this.ssh + " \"" + basicStr + "\" > \"" + this.path + "\"";
        }
        else {
            return basicStr + " > \"" + this.path + "\"";
        }
    };
    MysqlManager.prototype.getLoadString = function () {
        var basicStr = "mysql --port=" + this.port + " -u " + this.user + " -p\"" + this.password + "\" " + this.database;
        if (this.ssh) {
            return "ssh -p " + this.sshPort + " " + this.ssh + " \"" + basicStr + "\" < \"" + this.path + "\"";
        }
        else {
            return basicStr + " < \"" + this.path + "\"";
        }
    };
    MysqlManager.prototype.load = function () {
        return this.exec(this.getLoadString());
    };
    MysqlManager.prototype.dump = function () {
        return this.exec(this.getDumpString());
    };
    return MysqlManager;
}());
exports.MysqlManager = MysqlManager;
function MysqlManagerWithExec(opts) {
    return new MysqlManager(opts, exports.exec);
}
exports.MysqlManagerWithExec = MysqlManagerWithExec;
function isTask(task) {
    for (var _i = 0, _a = Object.keys(TaskMatchers); _i < _a.length; _i++) {
        var matcher = _a[_i];
        if (TaskMatchers[matcher](task)) {
            return true;
        }
        ;
    }
    return false;
}
exports.isTask = isTask;
var TaskMatchers = {
    rsync: function (task) {
        return tools_1.objectHasKeys(task, "src", "dest", "keys");
    },
    mysql: function (task) {
        return tools_1.objectHasKeys(task, "user", "password", "database", "mode");
    },
    command: function (task) {
        return typeof task === "string";
    }
};
function convertTaskToString(task) {
    var command;
    var execMock = function (cmd) {
        return Promise.resolve("");
    };
    if (TaskMatchers.command(task)) {
        command = task;
    }
    else if (TaskMatchers.rsync(task)) {
        var syncer = new Syncer(task, execMock);
        command = syncer.getString();
    }
    else if (TaskMatchers.mysql(task)) {
        var mysql = new MysqlManager(task, execMock);
        switch (task.mode) {
            case "dump":
                command = mysql.getDumpString();
                break;
            case "load":
                command = mysql.getLoadString();
                break;
            default:
                throw new Error("task must have either load or dump option");
        }
        ;
    }
    else {
        throw new Error("supplied task is of unknown type");
    }
    ;
    return command;
}
exports.convertTaskToString = convertTaskToString;
function runWithShell(executor) {
    var tasks = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        tasks[_i - 1] = arguments[_i];
    }
    function onError(e) {
        process.exit();
    }
    tasks.forEach(function (task, index) {
        if (!isTask(task)) {
            throw new Error("task #" + index + " type is unknown");
        }
    });
    var commandsStrings = tasks.map(function (task) {
        return convertTaskToString(task);
    });
    var commandsPrepared = commandsStrings.map(function (shellCmd) {
        return function () { return executor(shellCmd); };
    });
    return new Promise(function (resolve, reject) {
        tools_1.promiseSequence.apply(void 0, commandsPrepared).then(function (data) {
            resolve(data.filter(function (i) {
                return i;
            }).join(""));
        }).catch(reject);
    });
}
exports.runWithShell = runWithShell;
function run() {
    var tasks = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        tasks[_i - 0] = arguments[_i];
    }
    return runWithShell.apply(void 0, [exports.exec].concat(tasks));
}
exports.run = run;
function gulpRun() {
    var tasks = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        tasks[_i - 0] = arguments[_i];
    }
    return function (done) {
        run.apply(void 0, tasks).then(function () {
            done();
        }).catch(done);
    };
}
exports.gulpRun = gulpRun;
/*
gulp.task("deploy", (done)=>{
    return run({
        command: "ls",
    }).then(done);
});
*/ 
