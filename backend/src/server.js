import express from "express";
import { configDotenv } from "dotenv";
import { connectDB } from "./config/dbConfig.js";

import cors from "cors";
import binRoutes from "./routes/binRoutes.js";
import routeRoutes from "./routes/routeRoutes.js";

configDotenv();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/bins", binRoutes);
app.use("/routes", routeRoutes);

app.get("/", (req, res) => {
  res.send("Smart Waste Backend Running");
});

connectDB();

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
