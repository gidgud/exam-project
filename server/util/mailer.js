import nodemailer from "nodemailer";

const testAccount = await nodemailer.createTestAccount();

const transporter = nodemailer.createTransport({
  host: "smtp.ethereal.email",
  port: 587,
  auth: { user: testAccount.user, pass: testAccount.pass },
});

export async function sendWelcomeEmail(email, username) {
  const info = await transporter.sendMail({
    from: '"Idk" <idk@example.com>',
    to: email,
    subject: "Welcome i guess",
    text: `Welcome ${username}, idk what this site is yet but ill let u know when i know.`,
  });
  console.log("Preview:", nodemailer.getTestMessageUrl(info));
}
