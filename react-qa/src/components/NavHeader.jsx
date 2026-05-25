import { useState, useEffect, useContext } from "react";
import { Button, Container, Navbar } from "react-bootstrap";
import { Link } from "react-router";
import modeContext from "./ModeContext";
import { LogoutButton } from "./AuthComponents";

function NavHeader(props) {
    /*
    const [darkMode, setDarkMode] = useState(false);

    useEffect(() => {
        if(darkMode)
            document.documentElement.setAttribute("data-bs-theme", "dark");
        else
            document.documentElement.removeAttribute("data-bs-theme");
    }, [darkMode]);
    */

    const darkMode = useContext(modeContext);

    return(
        <Navbar className="sticky-top" bg="primary" data-bs-theme="dark">
            <Container fluid>
                { /* <Navbar.Brand>HeapOverrun</Navbar.Brand> */ }
                <Link to="/" className="navbar-brand">HeapOverrun</Link>

                <div className="d-flex ms-auto gap-2">
                    {props.loggedIn ?
                        <LogoutButton logout={props.handleLogout} /> :
                        <Link to="/login" className="btn btn-outline-light">Login</Link>
                    }
                    { /* <Button onClick={() => setDarkMode(oldMode => !oldMode)}>{darkMode ? <i className="bi bi-sun-fill" /> : <i className="bi bi-moon-fill" />}</Button> */}
                    <Button onClick={darkMode.toggleDarkMode}>{darkMode.darkMode ? <i className="bi bi-sun-fill" /> : <i className="bi bi-moon-fill" />}</Button>
                </div>
            </Container>
        </Navbar>
    );
}

export default NavHeader;