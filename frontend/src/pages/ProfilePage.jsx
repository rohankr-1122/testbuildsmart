import { useState } from "react";
import { Button, Card, Col, Form, Row } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { updateProfileLocally } from "../store/authSlice";
import { addToast } from "../store/uiSlice";

function ProfilePage() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    departmentCode: user?.departmentCode || ""
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    dispatch(updateProfileLocally(form));
    dispatch(addToast({ variant: "success", title: "Profile saved", message: "Profile updated locally." }));
  };

  return (
    <Card className="border-0 shadow-soft">
      <Card.Body>
        <div className="mb-3">
          <h5 className="mb-1">User Profile</h5>
          <small className="text-muted">Backend profile update endpoint not exposed in current controllers.</small>
        </div>

        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col md={6}>
              <Form.Label>Name</Form.Label>
              <Form.Control value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </Col>
            <Col md={6}>
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </Col>
            <Col md={6}>
              <Form.Label>Role</Form.Label>
              <Form.Control value={user?.role || "N/A"} disabled />
            </Col>
            <Col md={6}>
              <Form.Label>Department</Form.Label>
              <Form.Control
                value={form.departmentCode}
                onChange={(e) => setForm((f) => ({ ...f, departmentCode: e.target.value }))}
              />
            </Col>
            <Col xs={12}>
              <Button type="submit" className="btn-orange">
                Save Profile
              </Button>
            </Col>
          </Row>
        </Form>
      </Card.Body>
    </Card>
  );
}

export default ProfilePage;

