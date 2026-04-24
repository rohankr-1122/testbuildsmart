import { useMemo, useState } from "react";
import { Button, Card, Col, Form, Modal, Row } from "react-bootstrap";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { approvalsApi } from "../api/approvalsApi";
import { projectsApi } from "../api/projectsApi";
import { APPROVAL_TYPE_OPTIONS } from "../constants/options";
import StatusBadge from "../components/StatusBadge";
import LoadingState from "../components/LoadingState";
import { formatCurrency, formatDateTime } from "../utils/format";
import { useDispatch } from "react-redux";
import { addToast } from "../store/uiSlice";
import { mapApiError } from "../utils/error";

const initialForm = {
  projectId: "",
  taskId: "",
  approvalType: "BUDGET",
  description: "",
  amount: 0,
  requestedBy: "",
  requestedByDepartment: ""
};

function ApprovalsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectModal, setRejectModal] = useState({ show: false, approvalId: null });
  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [onlyPending, setOnlyPending] = useState(false);
  const queryClient = useQueryClient();
  const dispatch = useDispatch();

  const approvalsQuery = useQuery({ queryKey: ["approvals"], queryFn: approvalsApi.getAll });
  const projectsQuery = useQuery({ queryKey: ["projects"], queryFn: projectsApi.getAll });

  const createMutation = useMutation({
    mutationFn: approvalsApi.create,
    onSuccess: () => {
      setShowCreate(false);
      setForm(initialForm);
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
      dispatch(addToast({ variant: "success", title: "Approval submitted", message: "Approval request has been submitted." }));
    },
    onError: (error) => {
      const parsed = mapApiError(error);
      dispatch(addToast({ variant: "danger", title: parsed.message, message: parsed.details || "Check payload and retry." }));
    }
  });

  const approveMutation = useMutation({
    mutationFn: approvalsApi.approve,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["approvals"] })
  });

  const rejectMutation = useMutation({
    mutationFn: ({ approvalId, reason }) => approvalsApi.reject(approvalId, reason),
    onSuccess: () => {
      setRejectModal({ show: false, approvalId: null });
      setRejectionReason("");
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
    },
    onError: (error) => {
      const parsed = mapApiError(error);
      dispatch(addToast({ variant: "danger", title: parsed.message, message: parsed.details || "Reason is required." }));
    }
  });

  const rows = useMemo(() => {
    const value = search.toLowerCase();
    return (approvalsQuery.data || []).filter((item) => {
      if (onlyPending && item.status !== "PENDING") return false;
      return (
        item.projectName?.toLowerCase().includes(value) ||
        item.approvalType?.toLowerCase().includes(value) ||
        item.description?.toLowerCase().includes(value)
      );
    });
  }, [approvalsQuery.data, onlyPending, search]);

  if (approvalsQuery.isLoading || projectsQuery.isLoading) {
    return <LoadingState text="Loading approvals..." />;
  }

  return (
    <>
      <Card className="border-0 shadow-soft mb-4">
        <Card.Body>
          <Row className="g-3 align-items-center">
            <Col md={4}>
              <h5 className="mb-0">Approval Requests</h5>
              <small className="text-muted">Approve, reject, and submit requests</small>
            </Col>
            <Col md={4}>
              <Form.Control placeholder="Search approvals" value={search} onChange={(e) => setSearch(e.target.value)} />
            </Col>
            <Col md={2}>
              <Form.Check label="Only pending" checked={onlyPending} onChange={(e) => setOnlyPending(e.target.checked)} />
            </Col>
            <Col md={2} className="text-md-end">
              <Button className="btn-orange" onClick={() => setShowCreate(true)}>
                <i className="bi bi-plus-lg me-2" />Submit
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
                  <th>Project</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Requested At</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((approval) => (
                  <tr key={approval.approvalId}>
                    <td>
                      <div>{approval.projectName || approval.projectId}</div>
                      <small className="text-muted">{approval.description}</small>
                    </td>
                    <td>{approval.approvalType}</td>
                    <td>{formatCurrency(approval.amount)}</td>
                    <td>{formatDateTime(approval.requestedAt)}</td>
                    <td>
                      <StatusBadge status={approval.status} />
                    </td>
                    <td className="text-end d-flex justify-content-end gap-2">
                      <Button
                        size="sm"
                        variant="success"
                        disabled={approval.status !== "PENDING" || approveMutation.isPending}
                        onClick={() => approveMutation.mutate(approval.approvalId)}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline-danger"
                        disabled={approval.status !== "PENDING"}
                        onClick={() => setRejectModal({ show: true, approvalId: approval.approvalId })}
                      >
                        Reject
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card.Body>
      </Card>

      <Modal show={showCreate} onHide={() => setShowCreate(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Submit Approval</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col md={12}>
              <Form.Label>Project</Form.Label>
              <Form.Select value={form.projectId} onChange={(e) => setForm((f) => ({ ...f, projectId: e.target.value }))}>
                <option value="">Select project</option>
                {(projectsQuery.data || []).map((project) => (
                  <option key={project.projectId} value={project.projectId}>
                    {project.projectName}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col md={12}>
              <Form.Label>Task ID</Form.Label>
              <Form.Control value={form.taskId} onChange={(e) => setForm((f) => ({ ...f, taskId: e.target.value }))} />
            </Col>
            <Col md={6}>
              <Form.Label>Type</Form.Label>
              <Form.Select value={form.approvalType} onChange={(e) => setForm((f) => ({ ...f, approvalType: e.target.value }))}>
                {APPROVAL_TYPE_OPTIONS.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </Form.Select>
            </Col>
            <Col md={6}>
              <Form.Label>Amount</Form.Label>
              <Form.Control type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))} />
            </Col>
            <Col md={12}>
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" className="border" onClick={() => setShowCreate(false)}>
            Cancel
          </Button>
          <Button className="btn-orange" onClick={() => createMutation.mutate(form)}>
            Submit
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal show={rejectModal.show} onHide={() => setRejectModal({ show: false, approvalId: null })}>
        <Modal.Header closeButton>
          <Modal.Title>Reject Approval</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Label>Rejection reason (required)</Form.Label>
          <Form.Control as="textarea" rows={3} value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" className="border" onClick={() => setRejectModal({ show: false, approvalId: null })}>
            Cancel
          </Button>
          <Button
            variant="danger"
            disabled={!rejectionReason.trim() || rejectMutation.isPending}
            onClick={() => rejectMutation.mutate({ approvalId: rejectModal.approvalId, reason: rejectionReason.trim() })}
          >
            Reject
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default ApprovalsPage;

