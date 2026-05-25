import { useState, useContext } from "react";
import { Form, Button, Row, Col, Alert } from "react-bootstrap";
import { Link } from "react-router";
import modeContext from "./ModeContext";

export function LoginForm(props) {
    const darkMode = useContext(modeContext);

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        const credentials = { username, password };
        await props.handleLogin(credentials);
    }

    return(
        <Row>
            <Col md={6}>
                <Form onSubmit={handleSubmit}>
                    <Form.Group controlId="email" className="mb-3">
                        <Form.Label>email</Form.Label>
                        <Form.Control type="email" name="username" required={true} value={username} onChange={(ev) => setUsername(ev.target.value)} />
                    </Form.Group>
                    <Form.Group controlId="password" className="mb-3">
                        <Form.Label>Password</Form.Label>
                        <Form.Control type="password" name="password" required={true} value={password} onChange={(ev) => setPassword(ev.target.value)} />
                    </Form.Group>
                    <Button variant={darkMode.darkMode ? "outline-primary" : "primary"} type="submit">Login</Button>
                    <Link className={darkMode.darkMode ? "btn btn-outline-danger mx-2 my-2" : "btn btn-danger mx-2 my-2"} to={"/"}>Cancel</Link>
                </Form>
            </Col>
        </Row>
    );
}

export function LogoutButton(props) {
    return <Button variant="outline-light" onClick={props.logout}>Logout</Button>;
}