import cron from "node-cron";
import { User } from "../models/User";

const sendEmail = (email: string, subject: string, body: string) => {
    console.log(`[EMAIL] To: ${email} | Subject: ${subject} | Body: ${body}`);
};

const reminderRules = {
    0: [
        { delayHours: 24, id: "24h", subject: "Welcome to ZocialOne!", template: "It's been 24 hours. Complete your profile setup!" },
        { delayHours: 72, id: "3d", subject: "Don't miss out", template: "3 days have passed. Start your first campaign." },
        { delayHours: 120, id: "5d", subject: "Need help?", template: "5 days in stage 0. Let us know if you're stuck." },
    ],
    1: [
        { delayHours: 12, id: "12h", subject: "Quick tip", template: "12 hours since you started Stage 1. Keep going!" },
        { delayHours: 24, id: "24h", subject: "Stage 1 pending", template: "It's been a day. Finish Stage 1 to unlock features." },
    ],
    2: [
        { delayHours: 24, id: "24h", subject: "Almost there", template: "24 hours in Stage 2. You're so close!" },
        { delayHours: 72, id: "3d", subject: "3 Days in Stage 2", template: "Don't give up now, you are 3 days into Stage 2." },
        { delayHours: 120, id: "5d", subject: "Final reminder", template: "5 days in Stage 2. Complete onboarding today!" },
    ],
};

export const checkReminders = async () => {
    console.log("Running onboarding reminder check...");
    const now = new Date();

    const users = await User.findAll({
        where: {
            onboarding_complete: false,
        },
    });

    for (const user of users) {
        if (!user.current_stage_entered_at) continue;

        const stage = user.onboarding_stage as 0 | 1 | 2;
        // @ts-ignore
        const rules = reminderRules[stage];
        if (!rules) continue;

        const timeInStageMs = now.getTime() - new Date(user.current_stage_entered_at).getTime();
        const timeInStageHours = timeInStageMs / (1000 * 60 * 60);

        const sentReminders = user.reminders_sent || [];
        let updated = false;

        for (const rule of rules) {
            const reminderId = `stage${stage}_${rule.id}`;

            if (timeInStageHours >= rule.delayHours && !sentReminders.includes(reminderId)) {
                sendEmail(
                    user.email,
                    rule.subject,
                    `Hey ${user.name}, ${rule.template}`
                );

                sentReminders.push(reminderId); // Arrays in Sequelize with JSONB work as normal arrays
                updated = true;
            }
        }

        if (updated) {
            // Sequelize detects changes for JSON/Arrays differently sometimes, but reassignment usually triggers 'changed'
            user.reminders_sent = [...sentReminders]; // spread to ensure change detection
            await user.save();
        }
    }
};

// Run every 5 minutes
export const startCron = () => {
    cron.schedule("*/5 * * * *", checkReminders);
    console.log("Cron job started: Onboarding reminders every 5 minutes.");
};
