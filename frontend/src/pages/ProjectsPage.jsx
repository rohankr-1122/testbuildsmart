import { useMemo, useState } from "react";
import { Button, Card, Col, Form, Modal, Row } from "react-bootstrap";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { projectsApi } from "../api/projectsApi";
import { TEMPLATE_IDS } from "../constants/options";
import LoadingState from "../components/LoadingState";
import StatusBadge from "../components/StatusBadge";
import { mapApiError } from "../utils/error";
import { useDispatch } from "react-redux";
import { addToast } from "../store/uiSlice";

const initialForm = {
  templateId: "TEMPBS01",
  projectName: "",
  description: "",
  startDate: "",
  endDate: "",
  budget: ""
};

function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const projectsQuery = useQuery({ queryKey: ["projects"], queryFn: projectsApi.getAll });

  const createMutation = useMutation({
    mutationFn: projectsApi.create,
    onSuccess: () => {
      setShowCreate(false);
      setForm(initialForm);
      setFieldErrors({});
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      dispatch(addToast({ variant: "success", title: "Project created", message: "Project has been created successfully." }));
    },
    onError: (error) => {
      const parsed = mapApiError(error);
      setFieldErrors(parsed.fields || {});
      dispatch(addToast({ variant: "danger", title: parsed.message, message: parsed.details || "Please review the form." }));
    }
  });

  const filteredProjects = useMemo(() => {
    const value = search.toLowerCase();
    return (projectsQuery.data || []).filter(
      (project) =>
        project.projectName?.toLowerCase().includes(value) ||
        project.projectId?.toLowerCase().includes(value) ||
        project.templateId?.toLowerCase().includes(value)
    );
  }, [projectsQuery.data, search]);

  if (projectsQuery.isLoading) {
    return <LoadingState text="Loading projects..." />;
  }

  return (
    <>
      <Card className="border-0 shadow-soft mb-4">
        <Card.Body>
          <Row className="g-3 align-items-center">
            <Col md={5}>
              <h5 className="mb-0">Project List</h5>
              <small className="text-muted">Create and track active projects</small>
            </Col>
            <Col md={4}>
              <Form.Control placeholder="Search by id, name or template" value={search} onChange={(e) => setSearch(e.target.value)} />
            </Col>
            <Col md={3} className="text-md-end">
              <Button className="btn-orange" onClick={() => setShowCreate(true)}>
                <i className="bi bi-plus-lg me-2" />Create Project
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-soft">
        <Card.Body>
          <div className="table-responsive">
            <table className="table table-clean align-middle">
              <thead>
                <tr>
                  <th>Project ID</th>
                  <th>Name</th>
                  <th>Template</th>
                  <th>Status</th>
                  <th>Tasks</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project.projectId}>
                    <td>{project.projectId}</td>
                    <td>{project.projectName}</td>
                    <td>{project.templateName || project.templateId}</td>
                    <td>
                      <StatusBadge status={project.status} />
                    </td>
                    <td>
                      {project.completedTasks || 0}/{project.totalTasks || 0}
                    </td>
                    <td className="text-end">
                      <Button size="sm" variant="light" className="border" onClick={() => navigate(`/projects/${project.projectId}`)}>
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showCreate} onHide={() => setShowCreate(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create Project</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col md={6}>
              <Form.Label>Template ID</Form.Label>
              <Form.Select value={form.templateId} onChange={(e) => setForm((f) => ({ ...f, templateId: e.target.value }))}>
                {TEMPLATE_IDS.map((id) => (
                  <option key={id}>{id}</option>
                ))}
              </Form.Select>
            </Col>
            <Col md={6}>
              <Form.Label>Project Name</Form.Label>
              <Form.Control
                value={form.projectName}
                onChange={(e) => setForm((f) => ({ ...f, projectName: e.target.value }))}
                isInvalid={!!fieldErrors.projectName}
              />
              <Form.Control.Feedback type="invalid">{fieldErrors.projectName}</Form.Control.Feedback>
            </Col>
            <Col md={12}>
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </Col>
            <Col md={4}>
              <Form.Label>Start Date</Form.Label>
              <Form.Control type="date" value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
            </Col>
            <Col md={4}>
              <Form.Label>End Date</Form.Label>
              <Form.Control type="date" value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} />
            </Col>
            <Col md={4}>
              <Form.Label>Budget</Form.Label>
              <Form.Control type="number" value={form.budget} onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))} />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" className="border" onClick={() => setShowCreate(false)}>
            Cancel
          </Button>
          <Button className="btn-orange" onClick={() => createMutation.mutate({ ...form, budget: Number(form.budget) })} disabled={createMutation.isPending}>
            {createMutation.isPending ? "Creating..." : "Create"}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default ProjectsPage;

