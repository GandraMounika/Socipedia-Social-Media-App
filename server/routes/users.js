// routes/users.js
import express from "express";
import { verifyToken } from "../middleware/auth.js";
import {
  getUser,
  getUserFriends,
  addRemoveFriend,
  updateSocialLinks,
} from "../controllers/users.js";

const router = express.Router();

router.get("/:id", verifyToken, getUser);
router.get("/:id/friends", verifyToken, getUserFriends);
router.patch("/:id/social", verifyToken, updateSocialLinks);
router.patch("/:id/:friendId", verifyToken, addRemoveFriend);


export default router;
