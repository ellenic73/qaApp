import { Container, Row, Col } from "react-bootstrap";
import "../App.css";

function Footer() {
    return(
        <Container fluid className="mt-3 footer">
            <Row>
                <Col as="p"className="mt-3">&copy; 2026 Applicazioni Web I</Col>
            </Row>
        </Container>
    );
}

export default Footer;