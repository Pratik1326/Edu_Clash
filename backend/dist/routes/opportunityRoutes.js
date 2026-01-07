"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const opportunityController_1 = require("../controllers/opportunityController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.use(auth_1.protect);
router.get('/', opportunityController_1.getOpportunities);
router.post('/', auth_1.protect, opportunityController_1.createOpportunity); // Admin only in production
exports.default = router;
