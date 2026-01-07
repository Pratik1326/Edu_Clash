"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.protect = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
const protect = async (req, res, next) => {
    try {
        const authHeader = req.header("Authorization");
        const token = authHeader?.startsWith("Bearer ")
            ? authHeader.replace("Bearer ", "")
            : null;
        if (!token) {
            res.status(401).json({ message: "No token, authorization denied" });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "fallback-secret");
        const userExists = await User_1.default.findById(decoded.id).select("_id");
        if (!userExists) {
            res.status(401).json({ message: "User not found" });
            return;
        }
        req.user = decoded;
        next();
    }
    catch {
        res.status(401).json({ message: "Token is not valid" });
    }
};
exports.protect = protect;
