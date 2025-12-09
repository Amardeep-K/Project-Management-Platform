import { mailGenerator,transporter } from "../config/mail.js";
import { forgotPasswordMailContent,userVerifyMailContent } from "./mailTemplate.js";

export const sendMail = async (to, subject, template) => {
  const html = mailGenerator.generate(template);
  const text = mailGenerator.generatePlaintext(template);
 try {
  await transporter.sendMail({
    from: process.env.FROM_EMAIL, 
    to,
    subject,
    html,
    text,
  });
}catch(error){
    console.error("Check credential or follow the following error stack",error)
}
};

