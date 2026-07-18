const nodemailer = require('nodemailer');

const sendAdminOrderNotification = async (order, items) => {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || 'admin@ecommerce.com';
  
  const itemsHtml = items.map(item => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.product.name}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">$${item.price.toFixed(2)}</td>
      <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">$${(item.quantity * item.price).toFixed(2)}</td>
    </tr>
  `).join('');

  const emailSubject = `🛒 New Order Placed - Order #${order.id}`;
  const emailContentHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
      <h2 style="color: #2c3e50; text-align: center; border-bottom: 2px solid #3498db; padding-bottom: 10px;">New Customer Order</h2>
      <p>Hello Admin,</p>
      <p>A new order has been successfully placed on the store. Below are the details:</p>
      
      <h3 style="color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 5px;">Customer Details</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="width: 30%; font-weight: bold; padding: 5px 0;">Name:</td>
          <td>${order.customerName}</td>
        </tr>
        <tr>
          <td style="font-weight: bold; padding: 5px 0;">Phone:</td>
          <td>${order.phone}</td>
        </tr>
        <tr>
          <td style="font-weight: bold; padding: 5px 0;">Shipping Address:</td>
          <td>${order.address}, ${order.city}, ${order.state} - ${order.pincode}</td>
        </tr>
      </table>

      <h3 style="color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 20px;">Order Items</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background-color: #f8f9fa;">
            <th style="padding: 8px; text-align: left; border-bottom: 2px solid #ddd;">Product</th>
            <th style="padding: 8px; text-align: center; border-bottom: 2px solid #ddd;">Qty</th>
            <th style="padding: 8px; text-align: right; border-bottom: 2px solid #ddd;">Price</th>
            <th style="padding: 8px; text-align: right; border-bottom: 2px solid #ddd;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3" style="text-align: right; padding: 10px 8px; font-weight: bold; font-size: 16px;">Grand Total:</td>
            <td style="text-align: right; padding: 10px 8px; font-weight: bold; font-size: 16px; color: #e74c3c;">$${order.total.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
      
      <p style="margin-top: 30px; font-size: 12px; color: #7f8c8d; text-align: center;">
        This is an automated notification from your E-Commerce Store Backend.
      </p>
    </div>
  `;

  // Check if SMTP details exist
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('\n==================================================');
    console.log(`[SMTP NOT CONFIGURED] Email Notification to ${adminEmail}`);
    console.log(`Subject: ${emailSubject}`);
    console.log(`Customer: ${order.customerName} (${order.phone})`);
    console.log(`Total: $${order.total}`);
    console.log('Items ordered:');
    items.forEach(i => console.log(`  - ${i.product.name} x${i.quantity} @ $${i.price}`));
    console.log('==================================================\n');
    return;
  }

  try {
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = parseInt(process.env.SMTP_PORT, 10) || 587;
    const smtpSecure = process.env.SMTP_SECURE === 'true' || process.env.SMTP_SECURE === '1';

    const transporterConfig = {
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false, // Only for local development or self-signed certs
      },
    };

    const transporter = nodemailer.createTransport(transporterConfig);

    await transporter.sendMail({
      from: `"E-Commerce System" <${process.env.SMTP_USER}>`,
      to: adminEmail,
      subject: emailSubject,
      html: emailContentHtml
    });
    
    console.log(`Order notification email sent successfully to ${adminEmail}`);
  } catch (error) {
    console.error('Failed to send order notification email:', error);
  }
};

module.exports = {
  sendAdminOrderNotification
};
