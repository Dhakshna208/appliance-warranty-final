const Appliance = require('../models/Appliance');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

const checkWarranties = async () => {
    const today = new Date();
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(today.getDate() + 7);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    try {
        // Find appliances expiring in exactly 7 days or 30 days (simplified logic for range)
        // A better approach is usually expiring <= target AND not notified yet, but for MVP:
        // We will look for appliances expiring between start of day and end of day of target dates

        // For simplicity in this demo, let's just find anything expiring in the next 30 days that hasn't been flagged 'expired'
        // But user wants specific 7/30 days check. 

        // Let's query broadly for anything where warrantyExpiry is >= today and <= 30 days
        const expAppliances = await Appliance.find({
            warrantyExpiry: {
                $gte: today,
                $lte: thirtyDaysFromNow
            },
            status: 'active'
        }).populate('userId');

        for (const app of expAppliances) {
            const timeDiff = app.warrantyExpiry.getTime() - today.getTime();
            const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));

            if (daysLeft === 7 || daysLeft === 30 || daysLeft <= 3) {
                const message = `
                    <h1>Warranty Expiry Alert</h1>
                    <p>Your appliance <strong>${app.name}</strong> is expiring soon!</p>
                    <p>Expiry Date: ${new Date(app.warrantyExpiry).toDateString()}</p>
                    <p>Days remaining: ${daysLeft}</p>
                    <p>Scan your QR code or login to manage: <a href="${process.env.FRONTEND_URL}/appliance/${app.uniqueId}">View Appliance</a></p>
                `;

                try {
                    await sendEmail({
                        email: app.userId.email,
                        subject: `Action Required: ${app.name} Warranty Expiring`,
                        message
                    });
                    console.log(`Email sent to ${app.userId.email} for ${app.name}`);
                } catch (emailError) {
                    console.error(`Failed to email ${app.userId.email}`, emailError);
                }
            }
        }
    } catch (error) {
        console.error('Error in cron job:', error);
    }
};

module.exports = checkWarranties;
