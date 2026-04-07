// Email Service for sending notifications through Brevo API
// Perfect email integration with Brevo (Sendinblue) API

class EmailService {
  constructor() {
    // Brevo API Configuration
    this.brevoApiKey = process.env.REACT_APP_BREVO_API_KEY || 'xkeysib-your-brevo-api-key';
    this.brevoApiUrl = 'https://api.brevo.com/v3/smtp/email';
    this.adminEmail = 'admin@school.com';
    this.defaultAdminPassword = 'Admin@123';
    this.senderEmail = process.env.REACT_APP_SENDER_EMAIL || 'noreply@school.com';
    this.senderName = process.env.REACT_APP_SENDER_NAME || 'School Management System';
  }

  // Send email through Brevo API
  async sendEmailViaBrevo(to, subject, htmlContent, textContent = null) {
    try {
      console.log(`📧 Sending email via Brevo API to: ${to}`);
      
      const emailData = {
        sender: {
          name: this.senderName,
          email: this.senderEmail
        },
        to: [{
          email: to
        }],
        subject: subject,
        htmlContent: htmlContent,
        textContent: textContent || htmlContent.replace(/<[^>]*>/g, '') // Strip HTML for text version
      };

      const response = await fetch(this.brevoApiUrl, {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'content-type': 'application/json',
          'api-key': this.brevoApiKey
        },
        body: JSON.stringify(emailData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Brevo API Error: ${errorData.message || response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Email sent successfully via Brevo:', result);
      
      return {
        success: true,
        messageId: result.messageId,
        message: 'Email sent successfully via Brevo API'
      };
    } catch (error) {
      console.error('❌ Brevo API Error:', error);
      throw new Error(`Failed to send email via Brevo: ${error.message}`);
    }
  }

  // Send approval email to student
  async sendStudentApprovalEmail(studentEmail, studentName, approvedBy) {
    try {
      console.log(`📧 Sending student approval email to: ${studentEmail}`);
      
      const subject = '🎉 Your Account Has Been Approved!';
      const htmlContent = this.generateStudentApprovalTemplate(studentName, approvedBy, studentEmail);
      const textContent = `Dear ${studentName}, your school account has been approved by ${approvedBy}. You can now log in to your account at: ${window.location.origin}. If you have any questions, please contact us at ${this.adminEmail}.`;

      const result = await this.sendEmailViaBrevo(studentEmail, subject, htmlContent, textContent);
      
      return {
        success: true,
        message: 'Student approval email sent successfully',
        result: result
      };
    } catch (error) {
      throw new Error(`Failed to send student approval email: ${error.message}`);
    }
  }

  // Send rejection email to student
  async sendStudentRejectionEmail(studentEmail, studentName, reason) {
    try {
      console.log(`📧 Sending student rejection email to: ${studentEmail}`);
      
      const subject = 'Regarding Your School Account Application';
      const htmlContent = this.generateStudentRejectionTemplate(studentName, reason);
      const textContent = `Dear ${studentName}, we regret to inform you that your school account application has been rejected. Reason: ${reason}. If you have any questions, please contact us at ${this.adminEmail}.`;

      await this.sendEmailViaBrevo(studentEmail, subject, htmlContent, textContent);
      
      return {
        success: true,
        message: 'Student rejection email sent successfully'
      };
    } catch (error) {
      throw new Error(`Failed to send student rejection email: ${error.message}`);
    }
  }

  // Send approval email to teacher
  async sendTeacherApprovalEmail(teacherEmail, teacherName, approvedBy) {
    try {
      console.log(`📧 Sending teacher approval email to: ${teacherEmail}`);
      
      const subject = '🎉 Your Teacher Account Has Been Approved!';
      const htmlContent = this.generateTeacherApprovalTemplate(teacherName, approvedBy);
      const textContent = `Dear ${teacherName}, your teacher account has been approved by ${approvedBy}. You can now log in to your account at: ${window.location.origin}. If you have any questions, please contact us at ${this.adminEmail}.`;

      const result = await this.sendEmailViaBrevo(teacherEmail, subject, htmlContent, textContent);
      
      return {
        success: true,
        message: 'Teacher approval email sent successfully',
        result: result
      };
    } catch (error) {
      throw new Error(`Failed to send teacher approval email: ${error.message}`);
    }
  }

  // Send rejection email to teacher
  async sendTeacherRejectionEmail(teacherEmail, teacherName, reason) {
    try {
      console.log(`📧 Sending teacher rejection email to: ${teacherEmail}`);
      
      const subject = 'Regarding Your Teacher Account Application';
      const htmlContent = this.generateTeacherRejectionTemplate(teacherName, reason);
      const textContent = `Dear ${teacherName}, we regret to inform you that your teacher account application has been rejected. Reason: ${reason}. If you have any questions, please contact us at ${this.adminEmail}.`;

      await this.sendEmailViaBrevo(teacherEmail, subject, htmlContent, textContent);
      
      return {
        success: true,
        message: 'Teacher rejection email sent successfully'
      };
    } catch (error) {
      throw new Error(`Failed to send teacher rejection email: ${error.message}`);
    }
  }

  // Send notification to admin about new signup request
  async sendAdminNotification(requestType, requestData) {
    try {
      console.log(`📧 Sending admin notification about new ${requestType} request`);
      
      const subject = `🔔 New ${requestType} Approval Request`;
      const htmlContent = this.generateAdminNotificationTemplate(requestType, requestData);
      const textContent = `New ${requestType} approval request from ${requestData.displayName} (${requestData.email}). Please review and approve/reject in the admin dashboard.`;

      await this.sendEmailViaBrevo(this.adminEmail, subject, htmlContent, textContent);
      
      return {
        success: true,
        message: 'Admin notification sent successfully'
      };
    } catch (error) {
      throw new Error(`Failed to send admin notification: ${error.message}`);
    }
  }

  // Generate HTML templates for different email types
  generateStudentApprovalTemplate(studentName, approvedBy, studentEmail) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Account Approved</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Account Approved!</h1>
            <p>Welcome to School Management System</p>
          </div>
          <div class="content">
            <h2>Dear ${studentName},</h2>
            <p>Congratulations! Your school account has been successfully approved by <strong>${approvedBy}</strong>.</p>
            <p>You can now access your account and start using all the features of our school management system.</p>
            <div style="text-align: center;">
              <a href="${window.location.origin}" class="button">Login to Your Account</a>
            </div>
            <p><strong>Login Details:</strong></p>
            <ul>
              <li>Email: ${studentEmail}</li>
              <li>Password: The password you created during signup</li>
            </ul>
            <p>If you have any questions or need assistance, please don't hesitate to contact us.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 School Management System. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generateStudentRejectionTemplate(studentName, reason) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Application Status</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Application Status Update</h1>
            <p>School Management System</p>
          </div>
          <div class="content">
            <h2>Dear ${studentName},</h2>
            <p>We regret to inform you that your school account application has been reviewed and could not be approved at this time.</p>
            <p><strong>Reason for rejection:</strong></p>
            <p style="background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 15px 0;">
              ${reason}
            </p>
            <p>If you believe this is an error or would like to discuss this further, please contact our administration team.</p>
            <p><strong>Contact Information:</strong></p>
            <ul>
              <li>Email: ${this.adminEmail}</li>
              <li>Support: Available during school hours</li>
            </ul>
          </div>
          <div class="footer">
            <p>&copy; 2024 School Management System. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generateTeacherApprovalTemplate(teacherName, approvedBy) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Teacher Account Approved</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎓 Teacher Account Approved!</h1>
            <p>Welcome to School Management System</p>
          </div>
          <div class="content">
            <h2>Dear ${teacherName},</h2>
            <p>Congratulations! Your teacher account has been successfully approved by <strong>${approvedBy}</strong>.</p>
            <p>You can now access your teacher dashboard and start managing your classes, students, and academic activities.</p>
            <div style="text-align: center;">
              <a href="${window.location.origin}" class="button">Access Teacher Dashboard</a>
            </div>
            <p><strong>What you can do:</strong></p>
            <ul>
              <li>Manage your classes and subjects</li>
              <li>Track student progress</li>
              <li>Create assignments and assessments</li>
              <li>Communicate with students and parents</li>
            </ul>
            <p>If you need any assistance or training, please don't hesitate to contact us.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 School Management System. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generateTeacherRejectionTemplate(teacherName, reason) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Teacher Application Status</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Application Status Update</h1>
            <p>School Management System</p>
          </div>
          <div class="content">
            <h2>Dear ${teacherName},</h2>
            <p>We regret to inform you that your teacher account application has been reviewed and could not be approved at this time.</p>
            <p><strong>Reason for rejection:</strong></p>
            <p style="background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 15px 0;">
              ${reason}
            </p>
            <p>If you believe this is an error or would like to discuss this further, please contact our administration team.</p>
            <p><strong>Contact Information:</strong></p>
            <ul>
              <li>Email: ${this.adminEmail}</li>
              <li>HR Department: Available during school hours</li>
            </ul>
          </div>
          <div class="footer">
            <p>&copy; 2024 School Management System. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generateAdminNotificationTemplate(requestType, requestData) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Approval Request</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .info-box { background: #e3f2fd; padding: 15px; border-left: 4px solid #2196f3; margin: 15px 0; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔔 New Approval Request</h1>
            <p>School Management System</p>
          </div>
          <div class="content">
            <h2>New ${requestType} Approval Request</h2>
            <p>A new ${requestType} has submitted an account approval request and requires your attention.</p>
            
            <div class="info-box">
              <h3>Request Details:</h3>
              <ul>
                <li><strong>Name:</strong> ${requestData.displayName}</li>
                <li><strong>Email:</strong> ${requestData.email}</li>
                <li><strong>Role:</strong> ${requestData.role}</li>
                <li><strong>Submitted:</strong> ${new Date(requestData.requestedAt).toLocaleString()}</li>
                ${requestData.grade ? `<li><strong>Grade:</strong> ${requestData.grade}</li>` : ''}
                ${requestData.section ? `<li><strong>Section:</strong> ${requestData.section}</li>` : ''}
                ${requestData.department ? `<li><strong>Department:</strong> ${requestData.department}</li>` : ''}
                ${requestData.position ? `<li><strong>Position:</strong> ${requestData.position}</li>` : ''}
              </ul>
            </div>
            
            <div style="text-align: center;">
              <a href="${window.location.origin}/admin-dashboard" class="button">Review Request</a>
            </div>
            
            <p>Please review this request at your earliest convenience and approve or reject it accordingly.</p>
          </div>
          <div class="footer">
            <p>&copy; 2024 School Management System. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  // Fallback method for development/testing
  async mockSendEmail(emailData) {
    console.log('📧 [MOCK] Email would be sent:', emailData);
    return {
      success: true,
      messageId: 'mock-' + Date.now(),
      message: 'Email sent successfully (mock mode)'
    };
  }
}

const emailService = new EmailService();
export default emailService;
