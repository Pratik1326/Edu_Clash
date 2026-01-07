"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const postController_1 = require("../controllers/postController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.get('/', postController_1.getPosts);
router.post('/', auth_1.protect, postController_1.createPost);
router.post('/:postId/like', auth_1.protect, postController_1.toggleLike);
router.post('/:postId/save', auth_1.protect, postController_1.toggleSave);
router.post('/:postId/comment', auth_1.protect, postController_1.addComment);
router.post('/:postId/vote', auth_1.protect, postController_1.votePoll);
exports.default = router;
