const nodemailer = require('nodemailer');

let transporter;

// Create Ethereal test account
async function createTestTransporter() {
    if (!transporter) {
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass
            }
        });
        console.log('✅ Ethereal test account created:', testAccount.user);
    }
    return transporter;
}

async function sendPasswordResetEmail(email, resetCode) {
    try {
        const transporter = await createTestTransporter();
        
        const info = await transporter.sendMail({
            from: '"User Management System" <noreply@system.com>',
            to: email,
            subject: 'Password Reset Code',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; background: #f4f4f4;">
                    <div style="max-width: 500px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                        <h2 style="color: #667eea; margin-bottom: 20px;">🔐 Password Reset Request</h2>
                        <p style="color: #333; font-size: 16px; line-height: 1.6;">
                            Hello,<br><br>
                            You requested to reset your password. Use the code below to proceed:
                        </p>
                        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 25px; text-align: center; font-size: 36px; font-weight: bold; letter-spacing: 8px; border-radius: 8px; margin: 30px 0;">
                            ${resetCode}
                        </div>
                        <p style="color: #666; font-size: 14px; line-height: 1.6;">
                            ⏰ This code will <strong>expire in 15 minutes</strong>.<br><br>
                            If you didn't request this password reset, please ignore this email or contact support if you have concerns.
                        </p>
                        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                        <p style="color: #999; font-size: 12px; text-align: center;">
                            User Management System © 2025
                        </p>
                    </div>
                </div>
            `,
            text: `Your password reset code is: ${resetCode}. This code will expire in 15 minutes.`
        });

        const previewUrl = nodemailer.getTestMessageUrl(info);
        console.log('📧 Password reset email sent to:', email);
        console.log('🔗 Preview URL:', previewUrl);
        
        return {
            success: true,
            messageId: info.messageId,
            previewUrl: previewUrl
        };
    } catch (error) {
        console.error('❌ Error sending email:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

module.exports = { sendPasswordResetEmail };
