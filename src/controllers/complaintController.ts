import { Request, Response } from "express";
import { Complaint, ComplaintType, ComplaintStatus } from "../models/Complaint";

import { sendNotification } from "../services/notificationService";

interface AuthRequest extends Request {
    user?: {
        id: number;
        email: string;
        role?: "user" | "admin";
        business_name?: string | null;
    };
}

export const createComplaint = async (req: AuthRequest, res: Response) => {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { complaint_type, details } = req.body;

    if (!Object.values(ComplaintType).includes(complaint_type)) {
        return res.status(400).json({ message: "Invalid complaint type" });
    }

    // Type-specific validation
    if (complaint_type === ComplaintType.LIVE_DEMO) {
        if (!details?.preferred_date || !details?.preferred_time || !details?.business_name || !details?.contact_number) {
            return res.status(400).json({ message: "preferred_date, preferred_time, business_name, and contact_number are required for Live Demo" });
        }
    } else if (complaint_type === ComplaintType.TECHNICAL_ISSUE) {
        if (!details?.issue_description) {
            return res.status(400).json({ message: "issue_description is required for Technical Issue" });
        }
    } else if (complaint_type === ComplaintType.BILLING_ISSUE) {
        if (!details?.invoice_id || !details?.amount || !details?.currency || !details?.issue_reason) {
            return res.status(400).json({ message: "invoice_id, amount, currency, and issue_reason are required for Billing Issue" });
        }
    }

    try {
        const complaint = await Complaint.create({
            user_id: userId,
            complaint_type,
            details,
            status: ComplaintStatus.RAISED,
        });

        return res.status(201).json(complaint);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Error creating complaint" });
    }
};

export const updateComplaintStatus = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!id) return res.status(400).json({ message: "ID is required" });

    if (!Object.values(ComplaintStatus).includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
    }

    try {
        const complaint = await Complaint.findByPk(Number(id));
        if (!complaint) {
            return res.status(404).json({ message: "Complaint not found" });
        }

        const oldStatus = complaint.status;

        // Rule: Invalid status transitions
        if (oldStatus === ComplaintStatus.RESOLVED && status === ComplaintStatus.IN_PROGRESS) {
            return res.status(400).json({ message: "Cannot move from Resolved to In Progress" });
        }

        // Rule: Live Demo raised -> in_progress (specific logic mentioned, but standard transition is allowed)

        if (oldStatus !== status) {
            complaint.status = status;
            complaint.status_updated_at = new Date();
            await complaint.save();

            // Notifications
            if (status === ComplaintStatus.IN_PROGRESS || status === ComplaintStatus.RESOLVED) {
                await sendNotification(complaint.user_id, status, complaint.id); // complaint.id might need explicit Number() if TS complains
            }
        }

        return res.json(complaint);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Error updating status" });
    }
};

export const getComplaintMetrics = async (req: Request, res: Response) => {
    const { id } = req.params;

    if (!id) return res.status(400).json({ message: "ID is required" });

    try {
        const complaint = await Complaint.findByPk(Number(id));
        if (!complaint) {
            return res.status(404).json({ message: "Complaint not found" });
        }

        const now = new Date();
        const createdAt = new Date(complaint.createdAt); // Sequelize specific
        // If status_updated_at is null (initial), use created_at.
        const statusUpdatedAt = new Date(complaint.status_updated_at || complaint.createdAt);

        const totalTimeMinutes = Math.floor((now.getTime() - createdAt.getTime()) / 60000);
        const timeInStatusMinutes = Math.floor((now.getTime() - statusUpdatedAt.getTime()) / 60000);

        return res.json({
            complaint_id: complaint.id,
            current_status: complaint.status,
            time_in_current_status_minutes: timeInStatusMinutes,
            total_time_minutes: totalTimeMinutes,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Error fetching metrics" });
    }
};
