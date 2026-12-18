import { Router } from "express";
import chatBox from "../controller/chat.js";

const router = Router();
router.post("/chat", chatBox);

export default router;