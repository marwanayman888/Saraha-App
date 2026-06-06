export function generateEmailTemplate(
  name,
  title,
  message,
  footer,
  activationLink
) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
                background-color: #f4f4f4;
                color: #333;
            }
            .container {
                max-width: 600px;
                margin: 20px auto;
                background: #ffffff;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
            }
            .header {
                background-color: #4CAF50;
                color: white;
                text-align: center;
                padding: 20px;
            }
            .content {
                padding: 20px;
                text-align: center;
            }
            .button {
                display: inline-block;
                margin: 20px 0;
                padding: 10px 20px;
                color: white;
                background-color: #4CAF50;
                text-decoration: none;
                font-size: 16px;
                border-radius: 5px;
            }
            .footer {
                background-color: #f4f4f4;
                text-align: center;
                padding: 10px;
                font-size: 14px;
                color: #888;
            }
            a {
                color: #4CAF50;
                text-decoration: none;
            }
            a:hover {
                text-decoration: underline;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>${title}</h1>
            </div>
            <div class="content">
            <h2>Hello ${name},</h2>
                <p>${message}</p>
                <a href="${activationLink}" class="button">Activate My Account</a>
            </div>
            <div class="footer">
                <p>${footer}</p>
            </div>
        </div>
    </body>
    </html>`;
}

export function signUp(name, activationLink) {
  return generateEmailTemplate(
    name,
    "Welcome to Our App!",
    "Thank you for signing up. Please activate your account to get started.",
    "If you did not sign up, please ignore this email.",
    activationLink
  );
}
