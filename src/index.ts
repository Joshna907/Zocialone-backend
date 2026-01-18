import "reflect-metadata";
import express from "express";
import dotenv from "dotenv";
import { sequelize } from "./database";
import authRoutes from "./routes/authRoutes";
import complaintRoutes from "./routes/complaintRoutes";
import { startCron } from "./cron/onboardingCron";

dotenv.config();

const app = express();
app.use(express.json());

// Routes
app.get("/health", (req, res) => res.send("OK"));
app.use("/auth", authRoutes);
app.use("/api", complaintRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);

    // Connect to DB after server starts
    connectToDatabase();
});

function connectToDatabase() {
    sequelize.authenticate()
        .then(() => {
            console.log("Database connection has been established successfully.");
            return sequelize.sync({ alter: true }); // Sync models
        })
        .then(() => {
            console.log("Models synchronized");
            // Start Cron
            startCron();
        })
        .catch((err) => {
            console.error("Unable to connect to the database:", err);
        });
}
