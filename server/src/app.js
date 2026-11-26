import express from "express";
import cors from "cors";
import userRouter from "./routes/user.routes.js";
import boardRouter from "./routes/board.routes.js";
import listRouter from "./routes/list.routes.js";
import cardRouter from "./routes/card.routes.js";
const app = express();
app.use(express.json());
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Taskboard API is Running",
  });
});

app.get("/", async (req, res) => {
  res.json({
    message: "Hello from the Taskboard Server",
  });
});
app.use("/api/v1/users", userRouter);
app.use("/api/v1/boards", boardRouter);
app.use("/api/v1", listRouter);
app.use("/api/v1", cardRouter);

export { app };
