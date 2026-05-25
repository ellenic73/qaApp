import { Outlet } from "react-router";
import NavHeader from "./NavHeader";
import { Container, Row, Col, Alert } from 'react-bootstrap';
import Footer from "./Footer";
import { useEffect, useState } from "react";

function DefaultLayout(props) {
    return(
        <>
        <NavHeader loggedIn={props.loggedIn}  handleLogout={props.handleLogout} />
        <Container fluid className="flex-grow-1 mt-3">
            {props.message && <AlertMessage message={props.message} setMessage={props.setMessage} />}
            <Outlet />
        </Container>
        <Footer className="mt-auto" />
        </>
    );
}

function AlertMessage(props) {
    const [show, setShow] = useState(true);

    const handleClose = () => {
        props.setMessage("");
        setShow(false);
    };

    useEffect(() => {
        if(show) {
            const timer = setTimeout(() => {
                props.setMessage("");
                setShow(false);
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, [show]);

    return(
        <Row>
            <Col md={12}>
                <Alert show={show} variant={props.message.type} onClose={handleClose} dismissible>{props.message.msg}</Alert>
            </Col>
        </Row>
    );
}

export default DefaultLayout;