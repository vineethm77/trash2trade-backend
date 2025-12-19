import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/db.js";
import sendEmail from "./utils/sendEmail.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import materialRoutes from "./routes/materialRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

// 🔌 Connect DB (ONLY ONCE)
connectDB();

const app = express();

// --------------------
// 🌍 CORS CONFIG (FIXED)
// --------------------
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://trash2trade.vercel.app",
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// 🔥 IMPORTANT: Handle preflight explicitly
app.options("*", cors());

app.use(express.json());

// --------------------
// HEALTH CHECK
// --------------------
app.get("/", (req, res) => {
  res.status(200).json({ message: "Trash2Trade API is running 🚀" });
});

// --------------------
// ROUTES
// --------------------
app.use("/api/auth", authRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/users", userRoutes);

// --------------------
// SMTP TEST
// --------------------
app.get("/test-email", async (req, res) => {
  try {
    await sendEmail(
      process.env.EMAIL_USER,
      "SMTP Test - Trash2Trade",
      "<h2>SMTP is working ✅</h2>"
    );
    res.send("Email sent successfully");
  } catch (error) {
    res.status(500).send(error.message);
  }
});

// --------------------
// START SERVER
// --------------------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
