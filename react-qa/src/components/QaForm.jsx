import dayjs from "dayjs";
import { useActionState, useContext } from "react";
import { Alert, Button, Col, Form, Row } from "react-bootstrap";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import modeContext from "./ModeContext";
import API from "../API/API.mjs";

export function EditQaForm(props) {
    /*
    // 1. metodo con useParams
    const params = useParams();
    const aId = params.answerId;

    const answer = props.answers.filter(ans => ans.id == aId)[0];
    */

    // 2. metodo con useLocation
    const location = useLocation();
    const item = location.state;
    // ricostruiamo l'oggetto dayjs dalla stringa
    item.date = dayjs(item.date);

    return(
        <>
        {item ?
            <QaForm item={item} user={props.user} 
                editAnswer={props.editAnswer !== undefined ? props.editAnswer : undefined} 
                editQuestion={props.editQuestion !== undefined ? props.editQuestion : undefined} 
                getQuestions={props.getQuestions !== undefined ? props.getQuestions : undefined} 
            /> :
            <Row>
                <Col as="p" className="lead">Impossible to edit a non-existent question/answer.</Col>
            </Row>
        }
        </>
    );
}

export function QaForm(props) {
    const navigate = useNavigate();
    const { questionId } = useParams();
    
    let destination = "";

    const initialState = {
        text: props.item?.text,
        email: props.item?.author.email ?? props.user.username,
        date: props.item?.date.format("YYYY-MM-DD") ?? dayjs().format("YYYY-MM-DD")
    };

    const handleSubmit = async (prevState, formData) => {
        // creare un oggetto dal formData
        const item = Object.fromEntries(formData.entries());

        // esempio di validazione
        if(item.text.trim() === "") {
            item.error = "The question/answer can't be empty. Please fix it.";
            item.date = dayjs(item.date);
            return item;
        }

        if(props.addAnswer) {
            // props.addAnswer(answer);

            // aggiungo la risposta
            try {
                await API.addAnswer({...item, author: {email: props.user.username, id: props.user.id}}, questionId);
            } 
            catch(serverError) {
                item.error = serverError;
                console.error(serverError);
                return item;
            }

            destination = `/questions/${questionId}`;
        }
        else if(props.editAnswer) {
            //props.editAnswer({id: props.answer.id, ...answer});
            try {
                await API.updateAnswer({id: props.item.id, ...item, author: props.item.author, score: props.item.score});
            }
            catch(serverError) {
                item.error = serverError;
                return item;
            }

            destination = `/questions/${questionId}`;
        }
        else if(props.addQuestion) { 
            try {
                const id = await API.addQuestion({...item, author: {email: props.user.username, id: props.user.id}});

                props.getQuestions();
            } 
            catch(serverError) {
                item.error = serverError;
                console.error(serverError);
                return item;
            }
            
            destination = `/`;
        }
        else if(props.editQuestion){
            try {
                await API.updateQuestion({id: props.item.id, ...item, author: props.item.author});

                props.getQuestions();
            }
            catch(serverError) {
                item.error = serverError;
                return item;
            }

            destination = `/questions/${questionId}`;
        }

        navigate(destination);
    }

    const [state, formAction] = useActionState(handleSubmit, initialState);

    const darkMode = useContext(modeContext);

    return(
        <>
            {state.error && <Alert variant="secondary">{state.error}</Alert>}
            <Form action={formAction}>
                <Form.Group>
                    <Form.Label>Text</Form.Label>
                    <Form.Control name="text" type="text" required={true} minLength={2} defaultValue={state.text}></Form.Control>
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>email</Form.Label>
                    <Form.Control name="email" type="email" required={true} defaultValue={state.email} disabled></Form.Control>
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Date</Form.Label>
                    <Form.Control name="date" type="date" required={true} minLength={2} defaultValue={state.date}></Form.Control>
                </Form.Group>
                {props.addAnswer && <Button variant={darkMode.darkMode ? "outline-primary" : "primary"} type="submit">Add Answer</Button>}
                {props.editAnswer && <Button variant={darkMode.darkMode ? "outline-success" : "success"} type="submit">Edit Answer</Button>}
                {props.addQuestion && <Button variant={darkMode.darkMode ? "outline-primary" : "primary"} type="submit">Add Question</Button>}
                {props.editQuestion && <Button variant={darkMode.darkMode ? "outline-success" : "success"} type="submit">Edit Question</Button>}
                {" "}
               <Link className={darkMode.darkMode ? "btn btn-outline-danger" : "btn btn-danger"} to={`${questionId ? "/questions/" + questionId : "/"}`}>Cancel</Link>
            </Form>
        </>
    );
}