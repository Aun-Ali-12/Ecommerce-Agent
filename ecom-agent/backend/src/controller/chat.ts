import type { Request, Response } from "express";
import { getSession } from "../agent/session.js";
import { handleMessage } from "../agent/agent.js";

async function chatBox(req: Request, res: Response) {
  const { sessionId, message } = req.body;

  if (!sessionId || !message) {
    return res.status(400).json({ error: "sessionId and message required" });
  }

  try {
    //pass session id to getSession Func to get session of user
    const session = getSession(sessionId);

    const result = await handleMessage(session, message);
    return res.json(result);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Something went wrong" });
  }
}

export default chatBox;
