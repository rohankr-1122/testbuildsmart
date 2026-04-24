import { useMemo, useState } from "react";
import { Button, Card, Col, Form, Row } from "react-bootstrap";
import { useQuery } from "@tanstack/react-query";
import { templatesApi } from "../api/templatesApi";
import LoadingState from "../components/LoadingState";

function TemplatesPage() {
  const [search, setSearch] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  const templatesQuery = useQuery({ queryKey: ["templates"], queryFn: templatesApi.getAll });
  const templateDetailsQuery = useQuery({
    queryKey: ["template", selectedTemplateId],
    queryFn: () => templatesApi.getById(selectedTemplateId),
    enabled: !!selectedTemplateId
  });

  const templates = useMemo(() => {
    const value = search.toLowerCase();
    return (templatesQuery.data || []).filter(
      (template) =>
        template.templateId?.toLowerCase().includes(value) ||
        template.templateName?.toLowerCase().includes(value) ||
        template.description?.toLowerCase().includes(value)
    );
  }, [search, templatesQuery.data]);

  if (templatesQuery.isLoading) {
    return <LoadingState text="Loading templates..." />;
  }

  return (
    <Row className="g-4">
      <Col xl={5}>
        <Card className="border-0 shadow-soft h-100">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="mb-0">Template Management</h5>
                <small className="text-muted">Read-only from backend endpoints</small>
              </div>
              <Button variant="light" className="border" disabled>
                Create (API pending)
              </Button>
            </div>
            <Form.Control
              className="mb-3"
              placeholder="Search templates"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="d-flex flex-column gap-2">
              {templates.map((template) => (
                <button
                  type="button"
                  key={template.templateId}
                  className={`template-item ${selectedTemplateId === template.templateId ? "active" : ""}`}
                  onClick={() => setSelectedTemplateId(template.templateId)}
                >
                  <div className="fw-semibold">{template.templateName}</div>
                  <small className="text-muted">{template.templateId}</small>
                </button>
              ))}
            </div>
          </Card.Body>
        </Card>
      </Col>

      <Col xl={7}>
        <Card className="border-0 shadow-soft h-100">
          <Card.Body>
            {!selectedTemplateId && <p className="text-muted mb-0">Select a template to view details.</p>}
            {selectedTemplateId && templateDetailsQuery.isLoading && <LoadingState text="Loading template details..." />}
            {selectedTemplateId && templateDetailsQuery.data && (
              <>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h5 className="mb-1">{templateDetailsQuery.data.templateName}</h5>
                    <p className="text-muted mb-0">{templateDetailsQuery.data.description}</p>
                  </div>
                  <div className="d-flex gap-2">
                    <Button size="sm" variant="light" className="border" disabled>
                      Edit (API pending)
                    </Button>
                    <Button size="sm" variant="light" className="border" disabled>
                      Delete (API pending)
                    </Button>
                  </div>
                </div>

                <Row className="g-3 mb-3">
                  <Col md={6}>
                    <div className="soft-panel">
                      <div className="text-muted small">Total Milestones</div>
                      <div className="fw-bold fs-4">{templateDetailsQuery.data.totalMilestones || 0}</div>
                    </div>
                  </Col>
                  <Col md={6}>
                    <div className="soft-panel">
                      <div className="text-muted small">Total Tasks</div>
                      <div className="fw-bold fs-4">{templateDetailsQuery.data.totalTasks || 0}</div>
                    </div>
                  </Col>
                </Row>

                <h6 className="mb-2">Milestones</h6>
                <div className="table-responsive mb-3">
                  <table className="table table-clean align-middle">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Order</th>
                        <th>Duration</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(templateDetailsQuery.data.milestones || []).map((milestone) => (
                        <tr key={milestone.milestoneId}>
                          <td>{milestone.name}</td>
                          <td>{milestone.order}</td>
                          <td>{milestone.estimatedDurationDays} days</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <h6 className="mb-2">Task Structure</h6>
                <div className="table-responsive">
                  <table className="table table-clean align-middle">
                    <thead>
                      <tr>
                        <th>Task</th>
                        <th>Department</th>
                        <th>Dependencies</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(templateDetailsQuery.data.taskStructure || []).map((task) => (
                        <tr key={task.taskTemplateId}>
                          <td>{task.name}</td>
                          <td>{task.assignedDepartment}</td>
                          <td>{task.dependencies?.join(", ") || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
}

export default TemplatesPage;

