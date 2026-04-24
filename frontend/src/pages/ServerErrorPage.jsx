import { Button, Container } from "react-bootstrap";
import { Link } from "react-router-dom";

function ServerErrorPage() {
  return (
    <Container className="py-5 text-center">
      <h1 className="fw-bold">500</h1>
      <p className="text-muted">Something went wrong while processing your request.</p>
      <Button as={Link} to="/dashboard" className="btn-orange">
        Retry from Dashboard
      </Button>
    </Container>
  );
}

export default ServerErrorPage;

