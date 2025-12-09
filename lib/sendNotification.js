import db from '@/lib/db'; // ඔයාගේ firebase db එක මෙතනට import කරගන්න

export async function sendOrderNotification(orderData) {
    try {
        // 1. Database එකෙන් WhatsApp settings ලබා ගැනීම
        const settingsSnapshot = await db.ref('notification/whatsapp').once('value');
        const settings = settingsSnapshot.val();

        // Settings නැත්නම් හෝ 'on' කරලා නැත්නම් හෝ නම්බර් එකක් නැත්නම් නවතින්න
        if (!settings || settings.on !== true || !settings.nb) {
            console.log("WhatsApp notifications are disabled or not configured.");
            return;
        }

        const adminNumber = settings.nb; // Database එකේ ඇති නම්බර් එක

        // 2. යැවිය යුතු පණිවිඩය සකස් කිරීම
        const messageBody = {
            nb: adminNumber, // DB එකෙන් ගත් නම්බර් එක
            ...orderData
        };

        const response = await fetch('https://alerts-api-production.up.railway.app/send/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(messageBody),
        });

        const result = await response.text();
        console.log("WhatsApp Notification Sent:", result);

    } catch (error) {
        console.error("Failed to send WhatsApp notification:", error);
        // මෙතන error ආවත් order එකේ process එකට බාධාවක් නොවෙයි.
    }
}