import "bootstrap-icons/font/bootstrap-icons.css";
import { Row, Col, Table, Button, Modal } from "react-bootstrap";
import { useState, useEffect, useContext } from "react";
import { Link, useParams } from "react-router";
import modeContext from "./ModeContext.jsx";
import API from "../API/API.mjs";
import { Answer } from "../models/QAModels.js";
import ModalAlert from "./ModalAlert.jsx";

function Answers(props) {
    const darkMode = useContext(modeContext);
    const [answers, setAnswers] = useState([]);

    const [modalShow, setModalShow] = useState(false);
    const [modalId, setModalId] = useState("");

    const handleModalClose = () => setModalShow(false);
    
    const handleModalConfirm = () => {
        deleteAnswer(modalId);
        setModalId("");
        setModalShow(false);
    };

    const handleModalShow = (answerId) => {
        setModalId(answerId);
        setModalShow(true);
    }

    const { questionId } = useParams();

    const getAnswers = async () => {
        const answers = await API.getAnswers(questionId);
        setAnswers(answers);
    }

    useEffect(() => {
        getAnswers();
    }, []);

    const voteUp = (answerId) => {
        setAnswers(oldAnswers => {
            return oldAnswers.map(ans => {
                if(ans.id === answerId) {
                    const answer = new Answer(ans.id, ans.text, ans.author.email, ans.author.id, ans.date, ans.score + 1);
                    answer.voted = true;
                    return answer;
                }
                else return ans;
            });
        });

        API.voteUp(answerId)
            .then(() => getAnswers())
            .catch(err => console.log(err));
    };

    const deleteAnswer = (answerId) => {
        setAnswers(oldAnswers => {
            return oldAnswers.filter((answer) => answer.id !== answerId);
        });

        API.deleteAnswer(answerId)
            .then(() => getAnswers())
            .catch(err => console.log(err));
    };

    return(
        <>
        <Row>
            <Col as="h2">Answers:</Col>
        </Row>
        <Row>
            <Col lg={10} className="mx-auto">
                <AnswerTable answers={answers} voteUp={voteUp} deleteAnswer={deleteAnswer} user={props.user} handleModalShow={handleModalShow} />
                {props.user && <Link className={darkMode.darkMode ? "btn btn-outline-primary" : "btn btn-primary"} to="answers/new">Add New Answer</Link>}
                
                <ModalAlert modalShow={modalShow} handleModalClose={handleModalClose} handleModalConfirm={handleModalConfirm} />
            </Col>
        </Row>
        </>
    );
}

function AnswerTable(props) {
    const [sortOrder, setSortOrder] = useState("none");

    const sortByScore = () => {
        setSortOrder(oldOlder => oldOlder === "asc" ? "desc" : "asc");
    }

    const sortedAnswers = [... props.answers];
    if(sortOrder === "asc")
        sortedAnswers.sort((a,b) => a.score - b.score);
    else if(sortOrder === "desc")
        sortedAnswers.sort((a,b) => b.score - a.score);

    return(
        <Table striped>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Text</th>
                    <th>Author</th>
                    <th>Score <Button variant="link" className="text-black" onClick={sortByScore}><i className={sortOrder === "asc" ? "bi bi-sort-numeric-up" : "bi bi-sort-numeric-down"}></i></Button></th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                { sortedAnswers.map((ans) => <AnswerRow key={ans.id} answer={ans} voteUp={props.voteUp} handleEdit={props.handleEdit} deleteAnswer={props.deleteAnswer} user={props.user} handleModalShow={props.handleModalShow} />) }
            </tbody>
        </Table>
    );
}

function AnswerRow(props) {
  return(
    /* <tr><AnswerData answer={props.answer} /><AnswerAction voteUp={props.voteUp} answer={props.answer} /></tr> */
    <tr><AnswerData answer={props.answer} /><AnswerAction {...props} /></tr>
  );
}

function AnswerData(props) {
    return(
        <>
            <td>{props.answer.date.format("YYYY-MM-DD")}</td>
            <td>{props.answer.text}</td>
            <td>{props.answer.author.email}</td>
            <td>{props.answer.score}</td>
        </>
    );
}

function AnswerAction(props) {
    const darkMode = useContext(modeContext);

    return(
        <td>
            <Button variant={darkMode.darkMode ? "outline-warning" : "warning"} onClick={ () => props.voteUp(props.answer.id) } disabled={!props.user || props.user?.username === props.answer.author.email || props.answer.voted}><i className="bi bi-arrow-up" /></Button> 
            {/* <Link className="btn btn-primary mx-1" to={`answers/${props.answer.id}/edit`}><i className="bi bi-pencil-square" /></Link> */}
            {props.user?.username === props.answer.author.email && <>
                <Link className={darkMode.darkMode ? "btn btn-outline-primary mx-1" : "btn btn-primary mx-1"} to={`answers/${props.answer.id}/edit`} state={props.answer.serialize()}><i className="bi bi-pencil-square" /></Link>
                {/* <Button variant={darkMode.darkMode ? "outline-danger" : "danger"} onClick={ () => props.deleteAnswer(props.answer.id) }><i className="bi bi-trash" /></Button> */}
                <Button variant={darkMode.darkMode ? "outline-danger" : "danger"} onClick={ () => props.handleModalShow(props.answer.id) }><i className="bi bi-trash" /></Button>
            </> }
        </td>
    );
}

export default Answers;