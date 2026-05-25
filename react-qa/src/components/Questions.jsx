import { Col, Row } from "react-bootstrap";
import { Link } from "react-router";
import { useContext } from "react";
import modeContext from "./ModeContext";

function Questions(props) {
    return (
        <>
        <Row>
            <Col>
                <h1>Welcome to HeapOverrun!</h1>
                <p className="lead">We have <span className="question-num">{props.questions.length}</span> questions available.</p>
            </Col>
        </Row>
        <Row>
            <dl>
                {
                    props.questions.map((q) => <QuestionItem question={q} key={q.id} />)
                }
            </dl>
        </Row>
        {props.user && <QuestionAdd />}
        </>
    );
}

function QuestionItem(props) {
    return (
        <>
            <dt>Question #{props.question.id}: <Link to={`/questions/${props.question.id}`}>{props.question.text}</Link></dt>
            <dd>Asked by <span className="author-email">{props.question.author.email}</span> on {props.question.date.format('YYYY-MM-DD')}</dd>
        </>
    );
}

function QuestionAdd(props) {
    const darkMode = useContext(modeContext);

    return (
        <Row>
            <Col md={4}>
                <Link className={darkMode.darkMode ? "btn btn-outline-primary" : "btn btn-primary"} to="/questions/new">Add New Question</Link>
            </Col>
        </Row>
    );
}

export default Questions;