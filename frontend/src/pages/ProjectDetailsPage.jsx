import { useMemo, useState } from "react";
import { Button, Card, Col, Form, Modal, Row } from "react-bootstrap";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { projectsApi } from "../api/projectsApi";
import LoadingState from "../components/LoadingState";
import StatusBadge from "../components/StatusBadge";
import { MILESTONE_STATUS_OPTIONS, TASK_STATUS_OPTIONS } from "../constants/options";
import { formatDate } from "../utils/format";
import { addToast } from "../store/uiSlice";
import { useDispatch } from "react-redux";
import { mapApiError } from "../utils/error";

const initialTask = {
  description: "",
  assignedDepartment: "SE",
  assignedTo: "",
  plannedStart: "",
  plannedEnd: ""
};

function ProjectDetailsPage() {
  const { projectId } = useParams();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const [taskForm, setTaskForm] = useState(initialTask);
  const [showTaskModal, setShowTaskModal] = useState(false);

  const projectQuery = useQuery({ queryKey: ["project", projectId], queryFn: () => projectsApi.getById(projectId) });
  const milestonesQuery = useQuery({ queryKey: ["milestones", projectId], queryFn: () => projectsApi.getMilestones(projectId) });
  const tasksQuery = useQuery({ queryKey: ["tasks", projectId], queryFn: () => projectsApi.getTasks(projectId) });

  const milestoneMutation = useMutation({
    mutationFn: ({ milestoneId, status }) => projectsApi.updateMilestoneStatus(milestoneId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["milestones", projectId] })
  });

  const taskStatusMutation = useMutation({
    mutationFn: ({ taskId, status }) => projectsApi.updateTaskStatus(taskId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks", projectId] })
  });

  const createTaskMutation = useMutation({
    mutationFn: (payload) => projectsApi.createTask(projectId, payload),
    onSuccess: () => {
      setShowTaskModal(false);
      setTaskForm(initialTask);
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
      dispatch(addToast({ variant: "success", title: "Task created", message: "Task was added to the project." }));
    },
    onError: (error) => {
      const parsed = mapApiError(error);
      dispatch(addToast({ variant: "danger", title: parsed.message, message: parsed.details || "Please review fields." }));
    }
  });

  const isLoading = projectQuery.isLoading || milestonesQuery.isLoading || tasksQuery.isLoading;

  const completionRate = useMemo(() => {
    const total = projectQuery.data?.totalTasks || 0;
    const done = projectQuery.data?.completedTasks || 0;
    if (!total) return 0;
    return Math.round((done / total) * 100);
  }, [projectQuery.data]);

  if (isLoading) {
    return <LoadingState text="Loading project details..." />;
  }

  return (
    <div className="d-flex flex-column gap-4">
      <Card className="border-0 shadow-soft">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
            <div>
              <h4 className="mb-1">{projectQuery.data.projectName}</h4>
              <p className="text-muted mb-0">{projectQuery.data.description || "No description provided."}</p>
            </div>
            <div>
              <StatusBadge status={projectQuery.data.status} />
              <div className="mt-2 text-muted small">Completion: {completionRate}%</div>
            </div>
          </div>
        </Card.Body>
      </Card>

      <Row className="g-4">
        <Col xl={6}>
          <Card className="border-0 shadow-soft h-100">
            <Card.Body>
              <h5 className="mb-3">Milestones</h5>
              <div className="table-responsive">
                <table className="table table-clean align-middle">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Dates</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(milestonesQuery.data || []).map((ms) => (
                      <tr key={ms.milestoneId}>
                        <td>{ms.name}</td>
                        <td>
                          {formatDate(ms.plannedStartDate)} - {formatDate(ms.plannedEndDate)}
                        </td>
                        <td>
                          <Form.Select
                            size="sm"
                            defaultValue={ms.status}
                            onChange={(e) => milestoneMutation.mutate({ milestoneId: ms.milestoneId, status: e.target.value })}
                          >
                            {MILESTONE_STATUS_OPTIONS.map((status) => (
                              <option key={status}>{status}</option>
                            ))}
                          </Form.Select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xl={6}>
          <Card className="border-0 shadow-soft h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="mb-0">Tasks</h5>
                <Button size="sm" className="btn-orange" onClick={() => setShowTaskModal(true)}>
                  <i className="bi bi-plus-lg me-1" /> Add Task
                </Button>
              </div>
              <div className="table-responsive">
                <table className="table table-clean align-middle">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Assignee</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(tasksQuery.data || []).map((task) => (
                      <tr key={task.taskId}>
                        <td>{task.description}</td>
                        <td>
                          {task.assignedTo || "Unassigned"}
                          <div className="small text-muted">{task.assignedDepartment}</div>
                        </td>
                        <td>
                          <Form.Select
                            size="sm"
                            defaultValue={task.status}
                            onChange={(e) => taskStatusMutation.mutate({ taskId: task.taskId, status: e.target.value })}
                          >
                            {TASK_STATUS_OPTIONS.map((status) => (
                              <option key={status}>{status}</option>
                            ))}
                          </Form.Select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Modal show={showTaskModal} onHide={() => setShowTaskModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create Task</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col md={12}>
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={2} value={taskForm.description} onChange={(e) => setTaskForm((f) => ({ ...f, description: e.target.value }))} />
            </Col>
            <Col md={6}>
              <Form.Label>Assigned Department</Form.Label>
              <Form.Select
                value={taskForm.assignedDepartment}
                onChange={(e) => setTaskForm((f) => ({ ...f, assignedDepartment: e.target.value }))}
              >
                <option value="FIN">FIN</option>
                <option value="VEN">VEN</option>
                <option value="SE">SE</option>
                <option value="SO">SO</option>
              </Form.Select>
            </Col>
            <Col md={6}>
              <Form.Label>Assigned To</Form.Label>
              <Form.Control value={taskForm.assignedTo} onChange={(e) => setTaskForm((f) => ({ ...f, assignedTo: e.target.value }))} />
            </Col>
            <Col md={6}>
              <Form.Label>Planned Start</Form.Label>
              <Form.Control type="date" value={taskForm.plannedStart} onChange={(e) => setTaskForm((f) => ({ ...f, plannedStart: e.target.value }))} />
            </Col>
            <Col md={6}>
              <Form.Label>Planned End</Form.Label>
              <Form.Control type="date" value={taskForm.plannedEnd} onChange={(e) => setTaskForm((f) => ({ ...f, plannedEnd: e.target.value }))} />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" className="border" onClick={() => setShowTaskModal(false)}>
            Cancel
          </Button>
          <Button className="btn-orange" onClick={() => createTaskMutation.mutate(taskForm)} disabled={createTaskMutation.isPending}>
            {createTaskMutation.isPending ? "Saving..." : "Save Task"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ProjectDetailsPage;

