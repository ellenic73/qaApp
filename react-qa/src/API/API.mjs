import { Question, Answer } from "../models/QAModels.js"

const SERVER_URL = "http://localhost:3001";

// tutte le domande
// GET /api/questions
const getQuestions = async () => {
    const response = await fetch(`${SERVER_URL}/api/questions`);

    if(response.ok) {
        const questionsJson = await response.json();
        return questionsJson.map(q => new Question(q.id, q.text, q.author.email, q.author.id, q.date));
    }
    else {
        throw new Error("Internal Server Error");
    }
}

// aggiungi una nuova domanda
// POST /api/questions/new
const addQuestion = async (question) => {
    const response = await fetch(`${SERVER_URL}/api/questions/new`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({text: question.text, author: question.author, date: question.date}),
        credentials: "include"
    });

    // TODO: migliorare gestione errori
    if(!response.ok){
        let errMessage = await response.json();
        if(response.status === 422)
            errMessage = `${errMessage.errors[0].msg} for ${errMessage.errors[0].path }`
        else
            errMessage = errMessage.error;
        throw errMessage;
    }
    else {
        const id = await response.headers.get('Location'); //.split('/').pop(); 
        return JSON.parse(id);
    }
}

// modifica una domanda esistente
// PUT /api/questions/<id>
const updateQuestion = async (question) => {
    const response = await fetch(`${SERVER_URL}/api/questions/${question.id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({text: question.text, author: question.author, date: question.date}),
        credentials: "include"
    });

    // TODO: migliorare gestione errori
    if(!response.ok) {
        let errMessage = await response.json();
        if(response.status === 422)
            errMessage = `${errMessage.errors[0].msg} for ${errMessage.errors[0].path }`
        else
            errMessage = errMessage.error;
        throw errMessage;
    }
    else return null;
}

// cancella una domanda esistente (se non ha risposte)
// DELETE /api/questions/<id>
const deleteQuestion = async (questionId) => {
    const response = await fetch(`${SERVER_URL}/api/questions/${questionId}`, {
        method: "DELETE",
        credentials: "include",
    });

    if(!response.ok) {
        const errMessage = await response.json();
        throw errMessage;
    }

    return true;
}

// tutte le risposte
// GET /api/questions/<id>/answers
const getAnswers = async (questionId) => {
    const response = await fetch(`${SERVER_URL}/api/questions/${questionId}/answers`);

    if(response.ok) {
        const answersJson = await response.json();
        return answersJson.map(a => new Answer(a.id, a.text, a.author.email, a.author.id, a.date, a.score));
    }
    else {
        throw new Error("Ops, there is an error on the server.");
    }
}

// vota una certa risposta
// POST /api/answers/<id>/vote
const voteUp = async (answerId) => {
    const response = await fetch(`${SERVER_URL}/api/answers/${answerId}/vote`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            },
        body: JSON.stringify({vote: "up"}),
        credentials: "include"
    });

    // TODO: migliorare gestione errori
    if(!response.ok) {
        const errMessage = await response.json();
        throw errMessage;
    }
    else return null;
}

// aggiungi una nuova risposta
// POST /api/questions/<id>/answers
const addAnswer = async (answer, questionId) => {
    const response = await fetch(`${SERVER_URL}/api/questions/${questionId}/answers`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({text: answer.text, author: answer.author, score: 0, date: answer.date}),
        credentials: "include"
    });

    // TODO: migliorare gestione errori
    if(!response.ok){
        let errMessage = await response.json();
        if(response.status === 422)
            errMessage = `${errMessage.errors[0].msg} for ${errMessage.errors[0].path }`
        else
            errMessage = errMessage.error;
        throw errMessage;
    }
    else return null;
}


// modifica una risposta esistente
// PUT /api/answers/<id>
const updateAnswer = async (answer) => {
    const response = await fetch(`${SERVER_URL}/api/answers/${answer.id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({text: answer.text, author: answer.author, score: answer.score, date: answer.date}),
        credentials: "include"
    });

    // TODO: migliorare gestione errori
    if(!response.ok) {
        let errMessage = await response.json();
        if(response.status === 422)
            errMessage = `${errMessage.errors[0].msg} for ${errMessage.errors[0].path }`
        else
            errMessage = errMessage.error;
        throw errMessage;
    }
    else return null;
}

// cancella una risposta esistente
// DELETE /api/answers/<id>
const deleteAnswer = async (answerId) => {
    const response = await fetch(`${SERVER_URL}/api/answers/${answerId}`, {
        method: "DELETE",
        credentials: "include",
    });

    if(!response.ok) {
        const errMessage = await response.json();
        throw errMessage;
    }
}

// effettua il login
const logIn = async (credentials) => {
    const response = await fetch(SERVER_URL + "/api/sessions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(credentials),
    });

    if(response.ok) {
        const user = await response.json();
        return user;
    }
    else {
        const errDetails = response.headers.get("WWW-Authenticate");
        throw errDetails;
    }
}

// recupera le info utente dopo il login
const getUserInfo = async () => {
    const response = await fetch(SERVER_URL + "/api/sessions/current", {
        credentials: "include",
    });

    const user = await response.json();
    if (response.ok){
        return user;
    } else {
        throw user.error;
    }
}

// effettua il logout
const logOut = async () => {
    const response = await fetch(SERVER_URL + "/api/sessions/current", {
        method: "DELETE",
        credentials: "include"
    });
    if(response.ok)
        return null;
}

const API = { getQuestions, addQuestion, updateQuestion, deleteQuestion, getAnswers, addAnswer, updateAnswer, voteUp, deleteAnswer, logIn, logOut, getUserInfo };

export default API;