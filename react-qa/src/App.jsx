import "bootstrap/dist/css/bootstrap.min.css";
import { useState, useEffect } from 'react';
import { Question, Answer } from "./models/QAModels";
import QuestionDescription from './components/QuestionDescription.jsx';
import Answers from './components/Answers.jsx';
import { Routes, Route, Navigate, useLocation } from "react-router";
import DefaultLayout from "./components/DefaultLayout.jsx";
import { QaForm, EditQaForm } from "./components/QaForm.jsx";
import Questions from "./components/Questions.jsx";
import NotFound from "./components/NotFound.jsx";
import modeContext from "./components/ModeContext.jsx";
import API from "./API/API.mjs";
import { LoginForm } from "./components/AuthComponents.jsx";

/* DA CANCELLARE - FAKE Q&A
const myQuestion = new Question(1, "Is JavaScript better than Python?", "luigi.derussis@polito.it", 1, "2026-03-30");

myQuestion.answers = [
  new Answer(1, "Yes, it is!", "luca.scibetta@polito.it", 2, "2026-03-30", 5),
  new Answer(2, "No, it isn't", "mario.rossi@mail.it", 3, "2026-03-30", -2),
  new Answer(3, "It depends on the use case", "claudia.bianchi@mail.it", 4, "2026-03-30", 0)
];
*/

{/* ROUTES:
  - index: / (tutte le domande)
  - domanda "id" con le sue risposte: /questions/:qid
  - nuova risposta: /questions/:id/answers/new
  - modificare risposta: /questions/:qid/answers/:aid/edit
  - not found: *

  OPZIONE 2:
  - nuova risposta: /answers/new
  - modificare risposta: /answers/:aid/edit
  */}

function App() {
  const [questions, setQuestions] = useState([]); // useState([myQuestion]);
  // const [answers, setAnswers] = useState([]); // useState(myQuestion.answers);
  const [loggedIn, setLoggedIn] = useState(false);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(undefined);

  const location = useLocation();

  const getQuestions = async () => {
    const questions = await API.getQuestions();
    setQuestions(questions);
  }

  useEffect(() => {
    getQuestions();
  }, [location.state]);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await API.getUserInfo();
        setLoggedIn(true);
        setUser(user);
      } catch(error) {
        console.warn(error);
      }
    };
    checkAuth();
  }, []);

  const handleLogin = async (credentials) => {
    try {
      const user = await API.logIn(credentials);
      setLoggedIn(true);
      setMessage({msg: `Welcome, ${user.name}!`, type: "success"});
      setUser(user);
    }
    catch(err) {
      setMessage({msg: err, type: "danger"});
    }
  }

  const handleLogout = async () => {
    await API.logOut();
    setLoggedIn(false);
    setMessage("");
    setUser(undefined);
  }

  const [darkMode, setDarkMode] = useState(false);

  function toggleDarkMode() {
    setDarkMode(oldMode => !oldMode);
  }

  useEffect(() => {
    if(darkMode)
      document.documentElement.setAttribute("data-bs-theme", "dark");
    else
      document.documentElement.removeAttribute("data-bs-theme");
    }, [darkMode]);


  return (
    <modeContext.Provider value={ { darkMode, toggleDarkMode} }>
    <Routes>
      <Route element={<DefaultLayout loggedIn={loggedIn} handleLogout={handleLogout} message={message} setMessage={setMessage} />}>
        <Route path="/" element={<Questions questions={questions} user={user} />} />
        <Route path="/questions/new" element={loggedIn ? <QaForm addQuestion={true} user={user} getQuestions={getQuestions} /> : <Navigate replace to="/" />}></Route>
        <Route path="/questions/:questionId" element={<QuestionDescription questions={questions} user={user} setMessage={setMessage} />}>
          <Route path="edit" element={loggedIn ? <EditQaForm editQuestion={true} user={user} getQuestions={getQuestions} /> : <Navigate replate to="/" />}></Route>
          <Route index element={<Answers user={user} />}></Route>
          <Route path="answers/new" element={loggedIn ? <QaForm addAnswer={true} user={user} /> : <Navigate replace to="/" />}></Route>
          {/* <Route path="answers/:answerId/edit" element={<EditAnswerForm answers={answers} editAnswer={updateAnswer} />}></Route> */}
          <Route path="answers/:answerId/edit" element={loggedIn ? <EditQaForm editAnswer={true} user={user} /> : <Navigate replace to="/" />}></Route>
        </Route>
        <Route path="/login" element={loggedIn ? <Navigate replace to ="/" /> : <LoginForm handleLogin={handleLogin}/>} />
        <Route path="*" element={ <NotFound /> } />
      </Route>
    </Routes>
    </modeContext.Provider>
  )
}

export default App