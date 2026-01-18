export interface Notification {
    id: string; // UUID in a real app, mock ID here
    user_id: number;
    title: string;
    body: string;
    created_at: Date;
    is_sent: boolean;
}

export const sendNotification = async (userId: number, status: string, complaintId: number): Promise<void> => {
    // Logic varies by status
    let title = "";
    let body = "";

    if (status === "in_progress") {
        title = "Complaint In Progress";
        body = `Your complaint #${complaintId} is now being worked on by our team.`;
    } else if (status === "resolved") {
        title = "Complaint Resolved";
        body = `Great news! Your complaint #${complaintId} has been resolved.`;
    } else {
        return; // No notification for other statuses
    }

    // specific notification fields as requested
    const notification: Notification = {
        id: `mock_notif_${Date.now()}`,
        user_id: userId,
        title,
        body,
        created_at: new Date(),
        is_sent: true
    };

    // Mock sending (Console output)
    console.log("---------------------------------------------------");
    console.log("[MOCK EMAIL/NOTIFICATION SENT]");
    console.log(JSON.stringify(notification, null, 2));
    console.log("---------------------------------------------------");
};
