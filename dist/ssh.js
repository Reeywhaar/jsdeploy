"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var tools_1 = require("./tools");
var SSHParameters = /** @class */ (function () {
    function SSHParameters(data) {
        this.host = data.host;
        this.user = data.user;
        this.port = data.port ? data.port : 22;
    }
    SSHParameters.prototype.getCommand = function () {
        return "ssh -p " + this.port + " " + tools_1.nullFmt("{:?}@", this.user) + this.host;
    };
    return SSHParameters;
}());
exports.default = SSHParameters;
