require('dotenv').config({fetch: true});
var express = require('express');
var app = express();
const path = require('path');
const port = process.env.PORT || 3000;
const cors = require("cors");
const BackendPort=process.env.BACKEND_PORT;
app.use(cors({
    origin: "localhost:5000"
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));

const nodemailer = require("nodemailer");
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

app.get('/', function (req, res) {
  res.render('index');
});

// this page help to add question in my protfolio 


// this page help to show all solve dsa quetion 
app.get("/dsa", async (req, res) => {
    try {
        const response = await fetch(
            `${BackendPort}/dsa`
        );
        if (!response.ok) {
            throw new Error("Failed to fetch DSA questions");
        }
        const questions = await response.json();

        const total = questions.length;

        const easy = questions.filter(
            question => question.difficulty === "Easy"
        ).length;

        const medium = questions.filter(
            question => question.difficulty === "Medium"
        ).length;

        const hard = questions.filter(
            question => question.difficulty === "Hard"
        ).length;

        res.render("dsa", {
            questions,
            total,
            easy,
            medium,
            hard
        });

    } catch (error) {
        console.error("Error fetching DSA questions:", error);
        res.status(500).send("Unable to load DSA questions");
    }
});


app.get("/dsa/:id", async (req, res) => {
    try {
        const id = req.params.id;

        const response = await fetch(
            `${BackendPort}/dsa/${id}`
        );

        if (!response.ok) {
            if (response.status === 404) {
                return res.status(404).send("DSA question not found");
            }

            throw new Error("Failed to fetch DSA question");
        }

        const question = await response.json();

        res.render("ShowDSA.ejs", {
            question
        });

    } catch (error) {
        console.error("Error fetching DSA question:", error);

        res.status(500).send("Server Error");
    }
});

app.get('/show', (req, res) => {
  res.json(contactQueries);
});

app.post('/contact', async (req, res) => {
    try {
        const { name, email, message } = req.body;

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.TO_USER,
            replyTo: email,
            subject: `New Portfolio Contact Message from ${name}`,

            text: `
                You received a new message from your portfolio.

                Name: ${name}
                Email: ${email}

                Message:
                ${message}
            `,

            html: `
                <h2>New Portfolio Contact Message</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Message:</strong></p>
                <p>${message}</p>
            `
        };

        await transporter.sendMail(mailOptions);

        res.status(200).send("Message sent successfully!");

    } catch (error) {
        console.error("Email Error:", error);
        res.status(500).send("Unable to send message. Please try again.");
    }
});


app.listen(port, () => {
  console.log("app running...");
});