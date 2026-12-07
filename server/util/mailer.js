import nodemailer from "nodemailer";

const testAccount = await nodemailer.createTestAccount();

const transporter = nodemailer.createTransport({
  host: "smtp.ethereal.email",
  port: 587,
  auth: { user: testAccount.user, pass: testAccount.pass },
});

export async function sendWelcomeEmail(email, username) {
  const info = await transporter.sendMail({
    from: '"DrawAndGuessInc" <DrawAndGuessInc@example.com>',
    to: email,
    subject: "Welcome to Draw and Guess",
    text: `Welcome ${username}, to our super cool awesome draw and guess website.`,
  });
  return info;
}
