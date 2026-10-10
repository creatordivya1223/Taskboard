import express from "express";
import cors from "cors";
const app = express();
app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.get("/api/health",  (req, res) => {
  res.status(200).json({
    success: true,
    message: "Taskboard API is Running",
  });
});

export { app };
