import { useContext } from "react";
import modeContext from "./ModeContext";
import { Modal, Button } from "react-bootstrap";

function ModalAlert(props) {
    const darkMode = useContext(modeContext);

    return (
        <Modal show={props.modalShow} onHide={props.handleModalClose}>
            <Modal.Header>
                <Modal.Title>Attention!</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <p>Delete is irreversibile.</p>
                <p>Confirm?</p>
            </Modal.Body>
            <Modal.Footer>
                <Button variant={darkMode.darkMode ? "outline-secondary" : "secondary"} onClick={props.handleModalClose}>
                    Cancel
                </Button>
                <Button variant={darkMode.darkMode ? "outline-primary" : "primary"} onClick={props.handleModalConfirm}>
                    Continue
                </Button>
            </Modal.Footer>
        </Modal>
    );
}

export default ModalAlert;