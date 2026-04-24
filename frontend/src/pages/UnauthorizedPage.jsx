import { Button, Container } from "react-bootstrap";
import { Link } from "react-router-dom";

function UnauthorizedPage() {
  return (
    <Container className="py-5 text-center">
      <h1 className="fw-bold">403</h1>
      <p className="text-muted">You do not have permission to access this screen.</p>
      <Button as={Link} to="/dashboard" className="btn-orange">
        Back to Dashboard
      </Button>
    </Container>
  );
}

export default UnauthorizedPage;

