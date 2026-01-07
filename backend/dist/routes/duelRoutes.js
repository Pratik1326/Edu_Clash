"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const duelController_1 = require("../controllers/duelController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// All routes require authentication
router.use(auth_1.protect);
router.post('/challenge', [
    (0, express_validator_1.body)('opponentId').notEmpty().withMessage('Opponent ID required'),
    (0, express_validator_1.body)('difficulty').optional().isIn(['easy', 'medium', 'hard']),
], duelController_1.challengeUser);
router.post('/:duelId/accept', duelController_1.acceptDuel);
router.post('/:duelId/cancel', duelController_1.cancelDuel);
router.post('/:duelId/decline', duelController_1.declineDuel);
router.post('/:duelId/submit', [
    (0, express_validator_1.body)('code').notEmpty().withMessage('Code is required'),
    (0, express_validator_1.body)('language')
        .isIn(['java', 'cpp', 'python'])
        .withMessage('Invalid language'),
], duelController_1.submitDuelCode);
router.get('/:duelId', duelController_1.getDuel);
router.get('/', duelController_1.getMyDuels);
exports.default = router;
