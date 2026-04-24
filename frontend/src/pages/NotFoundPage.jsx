import { Button, Container } from "react-bootstrap";
import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <Container className="py-5 text-center">
      <h1 className="fw-bold">404</h1>
      <p className="text-muted">The page you requested was not found.</p>
      <Button as={Link} to="/dashboard" className="btn-orange">
        Go to Dashboard
      </Button>
    </Container>
  );
}

export default NotFoundPage;

