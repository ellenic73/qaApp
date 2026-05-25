/* Data Access Object (DAO) per accedere alle Q&A; */
/* Versione iniziale dall'esercizio di settimana 03 */

import sqlite from "sqlite3";
import { Question, Answer } from "./QAModels.js";
import crypto from "crypto";

const db = new sqlite.Database("questions.sqlite", (err) => {
    if (err) throw err;
});

/** DOMANDE **/

// Recuperare tutte le Question
export const listQuestions = () => {
    return new Promise((resolve, reject) => {
        const sql = "SELECT question.*, user.email FROM question JOIN user ON question.authorid = user.id";
        db.all(sql, [], (err, rows) => {
            if (err)
                reject(err);
            else {
                const questions = rows.map((q) => new Question(q.id, q.text, q.email, q.authorId, q.date));
                resolve(questions);
            }
        });
    });
}

// Recuperare una Question dato il suo id
export const getQuestion = (id) => {
    return new Promise((resolve, reject) => {
        const sql = "SELECT question.*, user.email FROM question JOIN user ON question.authorid = user.id WHERE question.id = ?";
        db.get(sql, [id], (err, row) => {
            if (err)
                reject(err);
            else if( row !== undefined )
                resolve(new Question(row.id, row.text, row.email, row.authorId, row.date));
            else
                resolve({"error": "Question is not available, check the id."});
        });
    });
}

// aggiungere una nuova Question
export const addQuestion = (question) => {
    return new Promise((resolve, reject) => {
        const sql = "INSERT INTO question(text, authorId, date) VALUES (?, ?, ?)";
        db.run(sql, [question.text, question.author.id, question.date], function(err) {
            if(err) reject(err);
            else resolve(this.lastID);
        });
    });
}

// aggiornare una domanda esistente
export const updateQuestion = (question) => {
    return new Promise((resolve, reject) => {
        let sql = "UPDATE question SET text = ?, authorId = ?, date = ? WHERE id = ?"
        db.run(sql, [question.text, question.author.id, question.date, question.id], function (err) {
            if (err)
                reject(err);
            else
                resolve(this.lastID);
        });
    });
}

// eliminare una domanda esistente
export const deleteQuestion = (questionId, authorId) => {
    return new Promise((resolve, reject) => {
        const checkSql = "SELECT COUNT(*) AS answers FROM answer WHERE questionId = ?";

        db.get(checkSql, [questionId], (err, row) => {
            if(err) return reject(err);

            if(row.answers > 0) 
                return reject({code: 422, msg: "Impossible to delete question. There's almost one answer."});

            const deleteSql = "DELETE FROM question WHERE id = ? AND authorId = ?";
            db.run(deleteSql, [questionId, authorId], function (err) {
                if (err)
                    reject(err);
                else
                    resolve(this.changes);
            });
        });
    });
}


/** RISPOSTE **/

// prendere tutte le risposte da una Question
export const getAnswers = (questionId) => {
    return new Promise((resolve, reject) => {
        const sql = "SELECT answer.*, user.email FROM answer JOIN user ON answer.authorId = user.id WHERE answer.questionId = ?";
        db.all(sql, [questionId], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                const answers = rows.map((ans) => new Answer(ans.id, ans.text, ans.email, ans.authorId, ans.date, ans.score));
                resolve(answers);
            }
        });
    });
}

// aggiungere una nuova risposta di un autore esistente a una Question esistente
export const addAnswer = (answer, questionId) => {
    return new Promise((resolve, reject) => {
        const sql = "INSERT INTO answer(text, authorId, date, score, questionId) VALUES (?, ?, ?, ?, ?)";
        db.run(sql, [answer.text, answer.author.id, answer.date, answer.score, questionId], function(err){
            if (err) 
                reject(err);
            else
                resolve(this.lastID);
        });
    });
}

// aggiornare una risposta esistente
export const updateAnswer = (answer) => {
    return new Promise((resolve, reject) => {
        let sql = "UPDATE answer SET text = ?, authorId = ?, date = ?, score = ? WHERE id = ?"
        db.run(sql, [answer.text, answer.author.id, answer.date, answer.score, answer.id], function (err) {
            if (err)
                reject(err);
            else
                resolve(this.lastID);
        });
    });
}

// metodo per votare una risposta esistente, con up = +1 e down = -1
export const voteAnswer = (answerId, value) => {
    return new Promise((resolve, reject) => {
        const sql = "UPDATE answer SET score = score + ? WHERE id = ?";
        const delta = value === "up" ? 1 : -1;
        db.run(sql, [delta, answerId], function(err){
            if (err) reject(err);
            else resolve(this.changes);
        });
    });
}

// eliminare una risposta esistente
export const deleteAnswer = (answerId, authorId) => {
    return new Promise((resolve, reject) => {
        const sql = "DELETE FROM answer WHERE id = ? AND authorId = ?";
        db.run(sql, [answerId, authorId], function (err) {
            if (err)
                reject(err);
            else
                resolve(this.changes);
        });
    });
}

/* USERS */
export const getUser = (email, password) => {
    return new Promise((resolve, reject) => {
        const sql = "SELECT * FROM user WHERE email = ?";
        db.get(sql, [email], (err, row) => {
            if (err) {
                reject(err);
            }
            else if (row === undefined) {
                resolve(false);
            }
            else {
                const user = {id: row.id, username: row.email, name: row.name};

                crypto.scrypt(password, row.salt, 16, function(err, hashedPassword){
                    if(err) reject(err);
                    if(!crypto.timingSafeEqual(Buffer.from(row.password, "hex"), hashedPassword))
                        resolve(false);
                    else
                        resolve(user);
                });
            }
        });
    });
}