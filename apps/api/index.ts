import express  from "express";
import userRouter from "./routes/user"
import websiteRouter from "./routes/website"
import { authMiddleware } from "./middleware/middleware";
import cors from "cors";

const allowedOrigin = process.env.ALLOWED_ORIGIN || "http://localhost:3000"

export const app = express();
app.use(express.json())

app.use(cors({
    origin: allowedOrigin,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}))

// used by Kubernetes to check that the api is running
app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.use("/user", userRouter);
app.use("", authMiddleware, websiteRouter);

app.listen(process.env.PORT || 4000);