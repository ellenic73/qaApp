import { useState, useContext } from "react";
import { Button, Col, Row } from "react-bootstrap";
import { useNavigate, Outlet, useParams } from "react-router";
import modeContext from "./ModeContext";
import ModalAlert from "./ModalAlert";
import API from "../API/API.mjs";

function QuestionDescription(props) {
    const darkMode = useContext(modeContext);
    const navigate = useNavigate();

    const [modalShow, setModalShow] = useState(false);
    const [modalId, setModalId] = useState("");
    
    const handleModalClose = () => setModalShow(false);
        
    const handleModalConfirm = () => {
        deleteQuestion(modalId);
        setModalId("");
        setModalShow(false);
    };

    const handleModalShow = (questionId) => {
        setModalId(questionId);
        setModalShow(true);
    }

    //const params = useParams(); -> params.questionId
    const { questionId } = useParams();
    //const question = props.questions[questionId - 1];
    const question = props.questions.filter((question) => question.id == questionId)[0];

    const deleteQuestion = (questionId) => {
        // setQuestions(oldquestions => {
        //    return oldQuestions.filter((question) => question.id !== questionId);
        // });

        API.deleteQuestion(questionId)
            .then(() => {
                navigate("/", { state: { refresh: true } })
            })
            .catch((err) => {
                props.setMessage({msg: err.error, type: "danger"});
                navigate(`/questions/${questionId}`, { state: { refresh: true } })
            }); // .catch(err => console.log(err.error));
    };

    return(
        <>
        { question ?
        <>
            <Row>
                <Col md={6} as="p">
                    Question #{question.id}:
                </Col>
                <Col md={6} as="p" className="text-end">
                    Asked by <span className="badge rounded-pill text-bg-secondary">{question.author.email}</span>
                </Col>
            </Row>
            <Row>
                <Col md={6} as="p" className="lead">{question.text}</Col>
                <Col md={6}>
                    {props.user?.username === question.author.email && <>
                        <Button variant={darkMode.darkMode ? "outline-primary" : "primary"} className="mx-1"><i className="bi bi-pencil-square" onClick={() => navigate(`/questions/${questionId}/edit`, {state: question.serialize()})} /></Button>
                        <Button variant={darkMode.darkMode ? "outline-danger" : "danger"} onClick={ () => handleModalShow(questionId) }><i className="bi bi-trash" /></Button>
                    </> }
                </Col>
            </Row>

            <ModalAlert modalShow={modalShow} handleModalClose={handleModalClose} handleModalConfirm={handleModalConfirm} />
            
            <Outlet />
        </> :
        <Row>
            <Col as="p" className="lead">The selected question is not available!</Col>
        </Row> }
    </>
    );
}

export default QuestionDescription;