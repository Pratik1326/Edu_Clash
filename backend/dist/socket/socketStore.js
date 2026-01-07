"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSocketIO = exports.setSocketIO = void 0;
let io = null;
const setSocketIO = (serverIO) => {
    io = serverIO;
};
exports.setSocketIO = setSocketIO;
const getSocketIO = () => {
    if (!io) {
        throw new Error("Socket.io not initialized");
    }
    return io;
};
exports.getSocketIO = getSocketIO;
