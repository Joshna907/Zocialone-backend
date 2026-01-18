import { Request, Response } from "express";
import { User } from "../models/User";
import { Complaint } from "../models/Complaint"; // Needed for include
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

interface AuthRequest extends Request {
    user?: {
        id: number;
        email: string;
        role?: "user" | "admin";
        business_name?: string | null;
    };
}

export const register = async (req: Request, res: Response) => {
    const { name, email, password, business_name } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: "Name, email, and password are required" });
    }

    try {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(409).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            business_name: business_name || null,
            onboarding_stage: 0,
            onboarding_complete: false,
            current_stage_entered_at: new Date(),
        });

        return res.status(201).json({ message: "User created successfully", userId: user.id });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // Update last login
        user.last_login_at = new Date();
        await user.save();

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: "24h" });

        return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, business_name: user.business_name } });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getUserDetails = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    try {
        const user = await User.findByPk(userId, {
            include: [Complaint],
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const response = {
            id: user.id,
            name: user.name,
            email: user.email,
            created_at: user.createdAt, // Sequelize uses createdAt by default or mapped
            onboarding_stage: user.onboarding_stage,
            complaints_count: user.complaints.length,
            onboarding_complete: user.onboarding_complete,
            business_name: user.business_name,
            role: user.role,
            last_login_at: user.last_login_at,
        };

        return res.json(response);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const updateUserStage = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { stage } = req.body; // 0, 1, or 2

    if (![0, 1, 2].includes(stage)) {
        return res.status(400).json({ message: "Invalid stage" });
    }

    try {
        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.onboarding_stage = stage;
        user.current_stage_entered_at = new Date(); // Reset timer

        await user.save();
        return res.json({ message: "Stage updated", user });
    } catch (error) {
        return res.status(500).json({ message: "Error updating stage" });
    }
};
