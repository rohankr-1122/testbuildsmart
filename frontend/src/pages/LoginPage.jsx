import { useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginWithToken } from "../store/authSlice";
import { ROLE_OPTIONS } from "../constants/options";

function LoginPage() {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [mockRole, setMockRole] = useState("PROJECT_MANAGER");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    try {
      const tokenToUse = token.trim() || createMockJwt(mockRole);
      dispatch(loginWithToken(tokenToUse));
      navigate("/dashboard");
    } catch {
      setError("Invalid JWT token format.");
    }
  };

  return (
    <div className="auth-wrap d-flex align-items-center">
      <Container>
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <Card className="border-0 shadow-soft rounded-4">
              <Card.Body className="p-4 p-lg-5">
                <h3 className="fw-bold mb-3">Project Manager Login</h3>
                <p className="text-muted mb-4">Paste IAM JWT token. For local UI testing you can generate a mock token.</p>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>JWT Token</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={5}
                      placeholder="Paste bearer token here"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                    />
                  </Form.Group>
                  <div className="small text-muted mb-3">No token? generate a local mock token for design/testing only:</div>
                  <Form.Group className="mb-4">
                    <Form.Select value={mockRole} onChange={(e) => setMockRole(e.target.value)}>
                      {ROLE_OPTIONS.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                  <div className="d-grid">
                    <Button type="submit" className="btn-orange">
                      Continue
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

function createMockJwt(role) {
  const header = btoa(JSON.stringify({ alg: "none", typ: "JWT" }));
  const payload = btoa(
    JSON.stringify({
      sub: "mock.user@buildsmart.com",
      email: "mock.user@buildsmart.com",
      name: "Mock User",
      role,
      userId: "U-MOCK-001",
      departmentCode: "FIN"
    })
  );
  return `${header}.${payload}.`;
}

export default LoginPage;

