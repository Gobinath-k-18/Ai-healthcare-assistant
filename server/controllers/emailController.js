const sendEmail = require("../utils/sendEmail");

const sendTestEmail = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email address is required",
      });
    }

    const info = await sendEmail({
      to: email.trim(),
      subject: "AI Healthcare Email Test",
      text:
        "Your AI Healthcare email notification setup is working successfully.",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 24px;">
          <h1 style="color: #2563eb;">AI Healthcare</h1>

          <h2>Email setup successful ✅</h2>

          <p>
            Your AI Healthcare email notification system is working successfully.
          </p>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "Test email sent successfully",
      messageId: info.messageId,
    });
  } catch (error) {
    console.error("Send test email error:", error.message);

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Server error while sending test email",
    });
  }
};

module.exports = {
  sendTestEmail,
};