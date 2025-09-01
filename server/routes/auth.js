import express from "express";
import { register, login } from "../controllers/auth.js";
import multer from "multer";

const router = express.Router();

// file upload (same as in server.js)
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/assets");
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  },
});
const upload = multer({ storage });

// ✅ Register route
router.post("/register", upload.single("picture"), register);

// ✅ Login route
router.post("/login", login);

export default router;
