const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');

// Fix SSL certificate issue
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

// Load environment variables
dotenv.config();

// Debug: Confirm API key is loaded
console.log("Brevo Key Loaded:", process.env.BREVO_API_KEY ? "YES" : "NO");
console.log("Sender Email:", process.env.SENDER_EMAIL || "kmjestin25@gmail.com");

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5000', 'http://localhost:5002', 'http://localhost:5003', 'http://localhost:5004'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Email server is running',
    brevoConfigured: !!process.env.BREVO_API_KEY
  });
});

// Enhanced send approval email endpoint
app.post('/send-approval-email', async (req, res) => {
  console.log(`🚀 === EMAIL SEND ATTEMPT ===`);
  console.log(`📧 Recipient: ${req.body.email}`);
  console.log(`👤 Student Name: ${req.body.studentName}`);
  console.log(`✅ Approved By: ${req.body.approvedBy}`);
  console.log(`🔗 Login URL: ${req.body.loginUrl}`);
  console.log(`🔑 Brevo API Key: ${process.env.BREVO_API_KEY ? '✅ Configured' : '❌ Missing'}`);
  console.log(`⏰ Timestamp: ${new Date().toISOString()}`);
  console.log(`================================\n`);

  const { email, studentName, approvedBy, loginUrl } = req.body;

  // Validate required fields
  if (!email || !studentName || !approvedBy || !loginUrl) {
    console.log(`❌ === VALIDATION FAILED ===`);
    console.log(`📧 Email: ${email || 'Missing'}`);
    console.log(`👤 Student Name: ${studentName || 'Missing'}`);
    console.log(`✅ Approved By: ${approvedBy || 'Missing'}`);
    console.log(`🔗 Login URL: ${loginUrl || 'Missing'}`);
    console.log(`================================\n`);
    
    return res.status(400).json({
      success: false,
      error: 'Missing required fields: email, studentName, approvedBy, loginUrl',
      method: 'brevo-sdk',
      timestamp: new Date().toISOString()
    });
  }

  try {
    console.log(`📤 Attempting to send via Brevo API...`);
    
    // Create professional email template
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Approved ✅ - LearningSaga</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f8f9fa;
            margin: 0;
            padding: 20px;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 20px rgba(0,0,0,0.08);
          }
          .header {
            background: linear-gradient(135deg, #458500 0%, #5ba000 100%);
            color: white;
            padding: 30px 20px;
            text-align: center;
            position: relative;
          }
          .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="0.5"/></pattern></defs><rect width="100" height="100" fill="url(%23grid)"/></svg>');
            opacity: 0.3;
          }
          .header-content {
            position: relative;
            z-index: 1;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 700;
            text-shadow: 0 2px 4px rgba(0,0,0,0.2);
          }
          .header .subtitle {
            margin: 8px 0 0 0;
            font-size: 16px;
            opacity: 0.9;
            font-weight: 400;
          }
          .content {
            padding: 40px 30px;
          }
          .content h2 {
            color: #2c5f2d;
            margin-top: 0;
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 20px;
          }
          .content p {
            margin-bottom: 20px;
            font-size: 16px;
            line-height: 1.7;
            color: #4a5568;
          }
          .content strong {
            color: #2c5f2d;
            font-weight: 600;
          }
          .button-container {
            text-align: center;
            margin: 35px 0;
          }
          .button {
            display: inline-block;
            background: linear-gradient(135deg, #458500 0%, #5ba000 100%);
            color: white;
            padding: 16px 40px;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            box-shadow: 0 4px 15px rgba(69, 133, 0, 0.3);
            transition: all 0.3s ease;
            border: none;
            cursor: pointer;
          }
          .button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(69, 133, 0, 0.4);
          }
          .account-details {
            background: #f7fafc;
            border-left: 4px solid #458500;
            padding: 20px;
            margin: 30px 0;
            border-radius: 0 8px 8px 0;
          }
          .account-details h3 {
            margin: 0 0 15px 0;
            color: #2c5f2d;
            font-size: 18px;
            font-weight: 600;
          }
          .account-details ul {
            margin: 0;
            padding: 0;
            list-style: none;
          }
          .account-details li {
            padding: 8px 0;
            border-bottom: 1px solid #e2e8f0;
            display: flex;
            justify-content: space-between;
          }
          .account-details li:last-child {
            border-bottom: none;
          }
          .account-details .label {
            font-weight: 500;
            color: #718096;
          }
          .account-details .value {
            font-weight: 600;
            color: #2d3748;
          }
          .footer {
            background: #2d3748;
            color: #a0aec0;
            padding: 30px 20px;
            text-align: center;
          }
          .footer p {
            margin: 0 0 10px 0;
            font-size: 14px;
          }
          .footer .brand {
            font-size: 16px;
            font-weight: 600;
            color: #ffffff;
            margin-bottom: 15px;
          }
          .social-links {
            margin: 20px 0;
          }
          .social-links a {
            display: inline-block;
            width: 36px;
            height: 36px;
            background: #4a5568;
            color: white;
            text-align: center;
            line-height: 36px;
            border-radius: 50%;
            margin: 0 5px;
            text-decoration: none;
            transition: background 0.3s ease;
          }
          .social-links a:hover {
            background: #458500;
          }
          @media (max-width: 600px) {
            .container {
              margin: 10px;
              border-radius: 8px;
            }
            .header {
              padding: 25px 15px;
            }
            .header h1 {
              font-size: 24px;
            }
            .content {
              padding: 30px 20px;
            }
            .button {
              padding: 14px 30px;
              font-size: 15px;
            }
            .account-details li {
              flex-direction: column;
              align-items: flex-start;
            }
            .account-details .value {
              margin-top: 5px;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="header-content">
              <h1>🎉 Account Approved!</h1>
              <div class="subtitle">Welcome to LearningSaga</div>
            </div>
          </div>
          <div class="content">
            <h2>Your Journey Begins Here</h2>
            <p>Dear <strong>${studentName}</strong>,</p>
            <p>Congratulations! Your student account has been successfully verified and approved. You're now ready to embark on your learning adventure with LearningSaga.</p>
            <p>We're excited to have you join our community of learners. Your account is now active and ready to use.</p>
            
            <div class="button-container">
              <a href="${loginUrl}" class="button">
                🚀 Login to Your Account
              </a>
            </div>
            
            <div class="account-details">
              <h3>📋 Account Information</h3>
              <ul>
                <li>
                  <span class="label">Student Name:</span>
                  <span class="value">${studentName}</span>
                </li>
                <li>
                  <span class="label">Email Address:</span>
                  <span class="value">${email}</span>
                </li>
                <li>
                  <span class="label">Account Status:</span>
                  <span class="value" style="color: #458500;">✅ Active</span>
                </li>
                <li>
                  <span class="label">Approved By:</span>
                  <span class="value">${approvedBy}</span>
                </li>
                <li>
                  <span class="label">Approval Date:</span>
                  <span class="value">${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </li>
              </ul>
            </div>
            
            <p><strong>What's Next?</strong></p>
            <p>1. <strong>Login</strong> to your account using the button above<br>
            2. <strong>Explore</strong> your dashboard and available courses<br>
            3. <strong>Start Learning</strong> - Your educational journey begins!</p>
            
            <p>If you have any questions or need assistance, our support team is here to help you every step of the way.</p>
          </div>
          <div class="footer">
            <div class="brand">📚 LearningSaga</div>
            <p>&copy; 2026 LearningSaga. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
            <div class="social-links">
              <a href="#" title="Facebook">f</a>
              <a href="#" title="Twitter">t</a>
              <a href="#" title="LinkedIn">in</a>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const emailData = {
      sender: {
        name: 'LearningSaga',
        email: process.env.SENDER_EMAIL || 'kmjestin25@gmail.com'
      },
      to: [{ email: email }],
      subject: 'Account Approved ✅ - LearningSaga',
      htmlContent: htmlContent,
      textContent: `Your student account has been approved. Login URL: ${loginUrl}`
    };

    console.log(`📨 Sending email data to Brevo...`);

    // Send email via Brevo API with timeout and SSL configuration
    const response = await axios.post('https://api.brevo.com/v3/smtp/email', emailData, {
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 10000, // 10 second timeout
      httpsAgent: new (require('https')).Agent({
        rejectUnauthorized: false // Ignore self-signed certificates
      })
    });
    
    console.log(`✅ === EMAIL SENT SUCCESSFULLY ===`);
    console.log(`📧 Status: Delivered via Brevo`);
    console.log(`🆔 Message ID: ${response.data.messageId}`);
    console.log(`📊 Response:`, response.data);
    console.log(`⏰ Sent at: ${new Date().toISOString()}`);
    console.log(`================================\n`);

    res.json({
      success: true,
      status: 'delivered',
      emailId: response.data.messageId,
      method: 'brevo-api',
      timestamp: new Date().toISOString(),
      note: 'Email sent successfully via Brevo API'
    });

  } catch (brevoError) {
    console.log(`❌ === BREVO API FAILED ===`);
    console.log(`🚨 Error Type: ${brevoError.constructor.name}`);
    console.log(`📝 Error Message: ${brevoError.message}`);
    console.log(`📊 Status Code: ${brevoError.response?.status || 'N/A'}`);
    console.log(`🔗 API URL: ${brevoError.config?.url || 'N/A'}`);
    console.log(`⏰ Failed at: ${new Date().toISOString()}`);
    
    // Identify specific issues
    let issue = 'Unknown error';
    if (brevoError.response?.status === 401) {
      issue = 'Invalid API key';
    } else if (brevoError.response?.status === 403) {
      issue = 'IP not authorized or blocked';
    } else if (brevoError.response?.status === 429) {
      issue = 'Rate limit exceeded';
    } else if (brevoError.response?.status === 400) {
      issue = 'Invalid request parameters';
    }
    
    console.log(`🚫 Issue: ${issue}`);
    console.log(`================================\n`);

    // Fallback: Log email details for manual sending
    console.log(`📧 Fallback: Email details for manual sending:`);
    console.log(`To: ${email}`);
    console.log(`Subject: Account Approved ✅ - LearningSaga`);
    console.log(`Message: Your student account has been approved. Login URL: ${loginUrl}`);
    console.log(`================================\n`);

    res.json({
      success: false,
      status: 'failed',
      error: brevoError.message,
      method: 'brevo-api',
      timestamp: new Date().toISOString(),
      note: `Brevo API failed: ${issue}. Email logged for manual sending.`
    });
  }
});

// Create email campaign endpoint
app.post('/create-campaign', async (req, res) => {
  console.log(`🚀 === CAMPAIGN CREATION ATTEMPT ===`);
  console.log(`⏰ Timestamp: ${new Date().toISOString()}`);
  console.log(`================================\n`);

  try {
    const { name, subject, sender, htmlContent, listIds, scheduledAt } = req.body;

    // Validate required fields
    if (!name || !subject || !sender || !htmlContent) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: name, subject, sender, htmlContent',
        method: 'brevo-sdk'
      });
    }

    // Instantiate the email campaigns API
    const campaignApiInstance = new SibApiV3Sdk.EmailCampaignsApi();
    
    // Create email campaign object
    const emailCampaigns = new SibApiV3Sdk.CreateEmailCampaign();
    emailCampaigns.name = name;
    emailCampaigns.subject = subject;
    emailCampaigns.sender = sender;
    emailCampaigns.type = 'classic';
    emailCampaigns.htmlContent = htmlContent;
    
    if (listIds && listIds.length > 0) {
      emailCampaigns.recipients = { listIds: listIds };
    }
    
    if (scheduledAt) {
      emailCampaigns.scheduledAt = scheduledAt;
    }

    console.log(`📨 Creating campaign via Brevo SDK...`);

    // Create campaign using Brevo SDK
    const data = await campaignApiInstance.createEmailCampaign(emailCampaigns);
    
    console.log(`✅ === CAMPAIGN CREATED SUCCESSFULLY ===`);
    console.log(`🆔 Campaign ID: ${data.id}`);
    console.log(`📊 Response:`, data);
    console.log(`⏰ Created at: ${new Date().toISOString()}`);
    console.log(`================================\n`);

    res.json({
      success: true,
      campaignId: data.id,
      method: 'brevo-sdk',
      timestamp: new Date().toISOString(),
      note: 'Campaign created successfully via Brevo SDK'
    });

  } catch (brevoError) {
    console.log(`❌ === CAMPAIGN CREATION FAILED ===`);
    console.log(`🚨 Error Type: ${brevoError.constructor.name}`);
    console.log(`📝 Error Message: ${brevoError.message}`);
    console.log(`📊 Status Code: ${brevoError.response?.status || 'N/A'}`);
    console.log(`⏰ Failed at: ${new Date().toISOString()}`);
    console.log(`================================\n`);

    res.json({
      success: false,
      error: brevoError.message,
      method: 'brevo-sdk',
      timestamp: new Date().toISOString(),
      note: 'Campaign creation failed via Brevo SDK'
    });
  }
});

// Error handling middleware

// Send rejection email
app.post("/send-rejection-email", async (req, res) => {
  const { email, studentName, reason } = req.body;

  try {
    console.log(`📧 Sending rejection email to: ${email}`);
    
    const emailData = {
      sender: {
        name: "Justin",
        email: "kmjestin25@gmail.com",
      },
      to: [{ email }],
      subject: "Account Application Status ❌",
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #dc3545; color: white; padding: 16px; text-align: center; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0; font-size: 24px;">Application Status Update</h2>
          </div>
          
          <div style="background-color: #f5f5f5; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #ddd;">
            <h3 style="color: #333; margin-top: 0;">Dear ${studentName || 'Student'},</h3>
            
            <p style="color: #666; line-height: 1.6;">
              We regret to inform you that your school account application has been reviewed and could not be approved at this time.
            </p>
            
            <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <strong style="color: #856404;">Reason:</strong>
              <p style="color: #856404; margin: 5px 0;">${reason || 'Application did not meet our requirements.'}</p>
            </div>
            
            <p style="color: #666; line-height: 1.6;">
              If you have any questions or would like to discuss this further, please don't hesitate to contact our administration team.
            </p>
            
            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
            
            <p style="color: #999; font-size: 14px; margin-bottom: 0;">
              This email was sent to ${email}<br>
              Justin Administration Team
            </p>
          </div>
        </div>
      `,
    };

    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      emailData,
      {
        headers: {
          "api-key": process.env.BREVO_API_KEY, // 
          "Content-Type": "application/json",
        },
      }
    );

    console.log("✅ Rejection email sent successfully:", response.data);
    res.status(200).json({ 
      message: "Rejection email sent successfully ✅",
      emailId: response.data.messageId
    });

  } catch (err) {
    console.error('❌ Failed to send rejection email:', err.response?.data || err.message);
    console.error('📋 Full error details:', {
      status: err.response?.status,
      statusText: err.response?.statusText,
      data: err.response?.data,
      config: {
        url: err.config?.url,
        method: err.config?.method,
        headers: err.config?.headers
      }
    });
    res.status(500).json({ 
      error: "Failed to send rejection email ❌",
      details: err.response?.data || err.message 
    });
  }
});

// Send welcome email (for new registrations)
app.post("/send-welcome-email", async (req, res) => {
  const { email, studentName, grade, section, rollNumber } = req.body;

  try {
    console.log(`📧 Sending welcome email to: ${email}`);
    
    const emailData = { 
      sender: {
        name: "Justin",
        email: "kmjestin25@gmail.com",
      },
      to: [{ email }],
      subject: "Welcome to Justin! 🎓",
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #007bff; color: white; padding: 16px; text-align: center; border-radius: 8px 8px 0 0;">
            <h2 style="margin: 0; font-size: 24px;">Welcome to Justin! 🎓</h2>
          </div>
          
          <div style="background-color: #f5f5f5; padding: 30px; border-radius: 0 0 8px 8px; border: 1px solid #ddd;">
            <h3 style="color: #333; margin-top: 0;">Dear ${studentName || 'Student'},</h3>
            
            <p style="color: #666; line-height: 1.6;">
              Welcome to Justin! We're excited to have you join our learning community.
            </p>
            
            ${grade && section && rollNumber ? `
            <div style="background-color: #d4edda; border: 1px solid #c3e6cb; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <strong style="color: #155724;">Your Details:</strong><br>
              <span style="color: #155724;">Grade: ${grade}</span><br>
              <span style="color: #155724;">Section: ${section}</span><br>
              <span style="color: #155724;">Roll Number: ${rollNumber}</span>
            </div>
            ` : ''}
            
            <p style="color: #666; line-height: 1.6;">
              Your registration has been received and is currently under review. You will receive another email once your account has been approved by our administration team.
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <p style="color: #007bff; font-weight: bold;">Next Steps:</p>
              <ol style="text-align: left; display: inline-block; color: #666;">
                <li>Wait for admin approval (usually 24-48 hours)</li>
                <li>Check your email for approval notification</li>
                <li>Log in with your credentials</li>
                <li>Access your student dashboard</li>
              </ol>
            </div>
            
            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
            
            <p style="color: #999; font-size: 14px; margin-bottom: 0;">
              This email was sent to ${email}<br>
              Justin Administration Team
            </p>
          </div>
        </div>
      `,
    };

    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      emailData,
      {
        headers: {
          "api-key": process.env.BREVO_API_KEY, // 🔐 SAFE - from environment variable
          "Content-Type": "application/json",
        },
      }
    );

    console.log("✅ Welcome email sent successfully:", response.data);
    res.status(200).json({ 
      message: "Welcome email sent successfully ✅",
      emailId: response.data.messageId
    });

  } catch (err) {
    console.error("❌ Failed to send welcome email:", err.response?.data || err.message);
    res.status(500).json({ 
      error: "Failed to send welcome email ❌",
      details: err.response?.data || err.message 
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Email server running on port ${PORT}`);
  console.log(`📧 Brevo API Key: ${process.env.BREVO_API_KEY ? 'Configured ✅' : 'Not configured ❌'}`);
  console.log(`🌐 CORS enabled for multiple origins: 3000, 5000, 5002, 5003, 5004`);
  console.log(`📊 Using Brevo SDK for email operations`);
  console.log(`📊 Campaign creation API available at /create-campaign`);
});
