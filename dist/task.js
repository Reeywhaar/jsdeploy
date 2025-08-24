"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function implementsTask(obj) {
    return "getCommand" in obj;
}
exports.implementsTask = implementsTask;
