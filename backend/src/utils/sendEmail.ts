import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

interface EmailOptions {
    to: string;
    subject: string;
    text: string;
}

const sendEmail = async ({ to, subject, text }: EmailOptions) => {
    await transporter.sendMail({
        from: `"LinkNest" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
    });
};

console.log("EMAIL_HOST:", process.env.EMAIL_HOST);
console.log("EMAIL_PORT:", process.env.EMAIL_PORT);

export default sendEmail;
