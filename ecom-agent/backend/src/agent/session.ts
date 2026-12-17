import type { AgentInputItem } from "@openai/agents";

//Session
export type Session = {
  history: AgentInputItem[]; //User's chat messages
  knownPrices: Set<number>; //Prices agent is allowed to say
  lastUsed: number; //time of user's last message
  busy: boolean; //true while bot is answering
};

//A List, has session id (user's data)
const sessions = new Map<string, Session>();

//gets session, if not found then sets session
export function getSession(id: string): Session {
  //gets id
  let session = sessions.get(id);

  //if session not found, then assigns session
  if (!session) {
    session = {
      history: [],
      knownPrices: new Set(),
      lastUsed: Date.now(),
      busy: false,
    };
  }

  //sets id and session in sessions which we created
  sessions.set(id, session);
  //also assigns last used as user just used
  session.lastUsed = Date.now();
  //returns session
  return session;
}

setInterval(
  () => {
    for (const [id, session] of sessions) {
      if (Date.now() - session.lastUsed > 30 * 60 * 1000) {
        sessions.delete(id);
      }
    }
  },
  5 * 60 * 1000,
).unref;
