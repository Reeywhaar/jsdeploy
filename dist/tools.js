"use strict";
function promiseSequence() {
    var promises = [];
    for (var _i = 0; _i < arguments.length; _i++) {
        promises[_i - 0] = arguments[_i];
    }
    var p1 = promises[0];
    switch (promises.length) {
        case 1:
            return p1().then(function (data) {
                return Promise.resolve([data]);
            });
        case 2:
            return p1().then(function (data) {
                return promises[1]().then(function (data2) {
                    return Promise.resolve([data, data2]);
                });
            });
        default:
            var middle_1 = promises.slice(1, promises.length - 1);
            var last_1 = promises[promises.length - 1];
            var output_1 = [];
            return new Promise(function (resolve, reject) {
                middle_1.reduce(function (carry, promiseFn) {
                    carry = carry.then(function (data) {
                        output_1.push(data);
                        return promiseFn();
                    });
                    return carry;
                }, p1()).then(function (data) {
                    output_1.push(data);
                    return last_1();
                }).then(function (data) {
                    output_1.push(data);
                    resolve(output_1);
                }).catch(reject);
            });
    }
    ;
}
exports.promiseSequence = promiseSequence;
function objectValues(obj) {
    return Object.keys(obj).map(function (key) { return obj[key]; });
}
exports.objectValues = objectValues;
function eitherFn(subject) {
    var predicates = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        predicates[_i - 1] = arguments[_i];
    }
    for (var _a = 0, predicates_1 = predicates; _a < predicates_1.length; _a++) {
        var cmp = predicates_1[_a];
        if (cmp(subject)) {
            return true;
        }
    }
    return false;
}
exports.eitherFn = eitherFn;
function either(subject) {
    var objects = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        objects[_i - 1] = arguments[_i];
    }
    for (var _a = 0, objects_1 = objects; _a < objects_1.length; _a++) {
        var object = objects_1[_a];
        if (subject === object) {
            return true;
        }
    }
    return false;
}
exports.either = either;
function objectHasKeys(obj) {
    var keys = [];
    for (var _i = 1; _i < arguments.length; _i++) {
        keys[_i - 1] = arguments[_i];
    }
    if (typeof obj !== "object") {
        return false;
    }
    ;
    for (var _a = 0, keys_1 = keys; _a < keys_1.length; _a++) {
        var key = keys_1[_a];
        if (!(key in obj))
            return false;
    }
    ;
    return true;
}
exports.objectHasKeys = objectHasKeys;
