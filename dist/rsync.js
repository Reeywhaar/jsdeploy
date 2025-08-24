"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = Object.setPrototypeOf ||
        ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
        function (d, b) { for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p]; };
    return function (d, b) {
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
var DefaultPreset = /** @class */ (function () {
    function DefaultPreset() {
        this.options = "";
    }
    return DefaultPreset;
}());
exports.DefaultPreset = DefaultPreset;
var SyncPreset = /** @class */ (function (_super) {
    __extends(SyncPreset, _super);
    function SyncPreset() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.options = "-arvuzc --delete";
        return _this;
    }
    return SyncPreset;
}(DefaultPreset));
exports.SyncPreset = SyncPreset;
var BackupPreset = /** @class */ (function (_super) {
    __extends(BackupPreset, _super);
    function BackupPreset() {
        var _this = _super !== null && _super.apply(this, arguments) || this;
        _this.options = "-varz --progress --delete";
        return _this;
    }
    return BackupPreset;
}(DefaultPreset));
exports.BackupPreset = BackupPreset;
var RsyncTask = /** @class */ (function () {
    function RsyncTask(data) {
        this.defaultExcludes = [
            ".DS_Store",
            "*.log",
            "*.tmp",
            ".git",
            ".gitignore",
            ".gitattributes",
        ];
        this.src = data.src;
        this.dest = data.dest;
        this.preset = data.preset ? data.preset : new SyncPreset();
        this.excludes = data.excludes ? data.excludes : [];
        this.test = typeof (data.test) !== "undefined" ? data.test : false;
    }
    Object.defineProperty(RsyncTask.prototype, "keys", {
        get: function () {
            if (this.preset instanceof DefaultPreset) {
                return this.preset.options;
            }
            return this.preset;
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(RsyncTask.prototype, "fullExcludes", {
        get: function () {
            return this.defaultExcludes.concat(this.excludes);
        },
        enumerable: true,
        configurable: true
    });
    RsyncTask.prototype.getCommand = function () {
        var excludes = this.fullExcludes.map(function (x) { return "--exclude \"" + x + "\""; }).join(" ");
        return "rsync " + this.keys + (this.test ? " -n" : "") + " " + excludes + " \"" + this.src + "\" \"" + this.dest + "\" | grep -E '^deleting|[^/]$'";
    };
    RsyncTask.prototype.getData = function () {
        return {
            src: this.src,
            dest: this.dest,
            preset: this.preset,
            excludes: this.excludes,
            test: this.test,
        };
    };
    RsyncTask.prototype.set = function (data) {
        var obj = Object.assign({}, this.getData(), data);
        return new RsyncTask(obj);
    };
    RsyncTask.prototype.swap = function () {
        return this.set({
            src: this.dest,
            dest: this.src,
        });
    };
    return RsyncTask;
}());
exports.RsyncTask = RsyncTask;
