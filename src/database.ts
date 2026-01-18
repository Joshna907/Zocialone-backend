import { Sequelize } from "sequelize-typescript";
import { User } from "./models/User";
import { Complaint } from "./models/Complaint";
import dotenv from "dotenv";

dotenv.config();

const isLocal = process.env.DATABASE_URL?.includes("localhost") || process.env.DATABASE_URL?.includes("127.0.0.1");

export const sequelize = new Sequelize(process.env.DATABASE_URL as string, {
    dialect: "postgres",
    models: [User, Complaint],
    logging: false,
    dialectOptions: isLocal ? {} : {
        ssl: {
            require: true,
            rejectUnauthorized: false // Required for NeonDB and other cloud Postgres providers
        }
    }
});
