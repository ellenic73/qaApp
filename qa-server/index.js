// import
import express from "express";
import morgan from "morgan";
import { getQuestion, listQuestions, addQuestion, updateQuestion, deleteQuestion, getAnswers, voteAnswer, addAnswer, updateAnswer, getUser, deleteAnswer } from "./dao.js";
import { check, validationResult } from "express-validator";

import passport from "passport";
import LocalStrategy from "passport-local";
import session from "express-session";

import cors from "cors";

// init
const app = express();
const port = 3001;

// middlewares
app.use(express.json());
app.use(morgan("dev"));

passport.use(new LocalStrategy(async function verify(username, password, cb) {
    const user = await getUser(username, password);
    if(!user)
        return cb(null, false, "Incorrect username or password."); // error message in the WWW-Authenticated header of the response

    return cb(null, user);
}));

passport.serializeUser(function(user, cb) {
    cb(null, user);
});

passport.deserializeUser(function(user, cb) {
    return cb(null, user);
});

const isLoggedIn = (req, res, next) => {
    if(req.isAuthenticated()) {
        return next();
    }
    return res.status(401).json({error: "Not authorized"});
}

app.use(session({
    secret: "shhhhh... it's a secret!",
    resave: false,
    saveUninitialized: false,
}));
app.use(passport.authenticate("session"));

const corsOptions = {
    origin: "http://localhost:5173",
    optionsSuccessState: 200,
    exposedHeaders: ["WWW-Authenticate", "Location"],
    credentials: true
};

app.use(cors(corsOptions));

/* ROUTES */

// GET /api/questions
app.get("/api/questions", (request, response) => {
    listQuestions()
    .then(questions => response.json(questions))
    .catch(() => response.status(500).end());
});

// GET /api/questions/<id>
app.get("/api/questions/:id", async (req, res) => {
    try {
        const question = await getQuestion(req.params.id);
        if(question.error) {
            res.status(404).json(question);
        }
        else res.json(question);
    }
    catch {
        res.status(500).end();
    }
});

// POST /api/questions/new
app.post("/api/questions/new", isLoggedIn, [
    check("text").notEmpty(),
    check("author.email").isEmail(),
    check("date").isDate({format: "YYYY-MM-DD", strictMode: true})
], async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(422).json({errors: errors.array()});
    }

    const newQuestion = req.body;

    try {
        const id = await addQuestion(newQuestion);
        res.status(201).location(id).end();
    } catch(e) {
        console.error(`ERROR: ${e.message}`);
        res.status(503).json({error: "Impossible to create the question."});
    }
});

// PUT /api/questions/<id>
app.put("/api/questions/:id", isLoggedIn, [
    check("text").notEmpty(),
    check("author.email").isEmail(),
    check("date").isDate({format: "YYYY-MM-DD", strictMode: true})
], async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(422).json({errors: errors.array()});
    }

    const questionToUpdate = req.body;
    questionToUpdate.id = req.params.id;

    try {
        await updateQuestion(questionToUpdate);
        res.status(200).end();
    } catch {
        res.status(503).json({"error": `Impossible to update answer #${req.params.id}.`});
    }
});

// DELETE /api/questions/<id>
app.delete("/api/questions/:id", isLoggedIn, async (req, res) => {
    try {
        const num = await deleteQuestion(req.params.id, req.user.id);
        if(num === 1)
            res.status(200).end();
        else
            throw new Error(`Error deleting question #${req.params.id}. Num: ${num}. ID: ${req.params.id}. U: ${req.user.id}`);
    }
    catch(e) {
        res.status(503).json({error: e.msg});
    }
});

// GET /api/questions/<id>/answers
app.get("/api/questions/:id/answers", async (req, res) => {
    try {
        const answers = await getAnswers(req.params.id);
        res.json(answers);
    } catch {
        res.status(500).end();
    }
});

// POST /api/questions/<id>/answers
app.post("/api/questions/:id/answers", isLoggedIn, [
    check("text").notEmpty(),
    check("author.email").isEmail(),
    check("score").isNumeric(),
    check("date").isDate({format: "YYYY-MM-DD", strictMode: true})
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(422).json({errors: errors.array()});
    }

    const newAnswer = req.body;
    const questionId = req.params.id;

    try {
        const id = await addAnswer(newAnswer, questionId);
        res.status(201).location(id).end();
    } catch(e) {
        console.error(`ERROR: ${e.message}`);
        res.status(503).json({error: "Impossible to create the answer."});
    }
});

// PUT /api/answers/<id>
app.put("/api/answers/:id", isLoggedIn, [
    check("text").notEmpty(),
    check("author.email").isEmail(),
    check("score").isNumeric(),
    check("date").isDate({format: "YYYY-MM-DD", strictMode: true})
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(422).json({errors: errors.array()});
    }

    const answerToUpdate = req.body;
    answerToUpdate.id = req.params.id;

    try {
        await updateAnswer(answerToUpdate);
        res.status(200).end();
    } catch {
        res.status(503).json({"error": `Impossible to update answer #${req.params.id}.`});
    }
});

// POST /api/answers/<id>/vote
app.post("/api/answers/:id/vote", isLoggedIn, [
    check("vote").notEmpty()
], async (req, res) => {
    const errors = validationResult(req);
    if(!errors.isEmpty) {
        res.status(422).json({errors: errors.array()});
    }
    
    const answerId = req.params.id;
    try{
        const num = await voteAnswer(answerId, req.body.vote);
        if(num === 1)
            res.status(204).end();
        else
            throw new Error(`Error in casting a vote for answer #${req.params.id}`);
    }
    catch(e) {
        res.status(503).json({error: e.message});
    }
});

// DELETE /api/answers/<id>
app.delete("/api/answers/:id", isLoggedIn, async (req, res) => {
    try {
        const num = await deleteAnswer(req.params.id, req.user.id);
        if(num === 1)
            res.status(200).end();
        else
            throw new Error(`Error deleting answer #${req.params.id}`);
    }
    catch(e) {
        res.status(503).json({error: e.message});
    }
});

// POST /api/sessions
app.post("/api/sessions", passport.authenticate("local"), function (req, res) {
    return res.status(201).json(req.user);
});

// GET /api/sessions/current
app.get("/api/sessions/current", (req, res) => {
    if(req.isAuthenticated()) {
        res.json(req.user);}
    else
        res.status(401).json({error: "Not authenticated"});
});

// DELETE /api/sessions/current
app.delete("/api/sessions/current", (req, res) => {
    req.logout(() => {
        res.end();
    });
});

// start the server
app.listen(port, () => {console.log(`API Server started at http://localhost:${port}`)});