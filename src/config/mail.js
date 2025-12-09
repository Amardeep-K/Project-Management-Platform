import nodemailer from "nodemailer";
import Mailgen from "mailgen";
import dotenv from "dotenv";
dotenv.config();
export const  mailGenerator = new Mailgen({
    theme: 'default',
    product: {
        // Appears in header & footer of e-mails
        name: 'Mailgen',
        link: 'https://mailgen.js/',
        // Optional product logo
        logo: 'https://mailgen.js/img/logo.png'
    }
});

  console.log(`Base URL : ${process.env.BASE_URL}`);
  console.log(`Environment : ${process.env.SMTP_HOST}`);
  console.log(`${process.env.SMTP_PORT}`);
  console.log(`${process.env.SMTP_USER}`);
  console.log(`${process.env.SMTP_PASS}`);
export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});
