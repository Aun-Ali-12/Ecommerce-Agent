import express from "express";
import chat from "./routes/chat.js";
import cors from "cors";

//app
const app = express();

app.use(
  cors({
    origin: "http://localhost:3000",
  }),
);
app.use(express.json());

//
app.use("/api", chat);

export default app;
