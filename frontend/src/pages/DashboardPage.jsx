import { useMemo } from "react";
import { Card, Col, Row } from "react-bootstrap";
import { useQuery } from "@tanstack/react-query";
import { projectsApi } from "../api/projectsApi";
import { notificationsApi } from "../api/notificationsApi";
import { approvalsApi } from "../api/approvalsApi";
import KpiCard from "../components/KpiCard";
import LoadingState from "../components/LoadingState";
import StatusBadge from "../components/StatusBadge";
import { formatDate } from "../utils/format";

function DashboardPage() {
  const projectsQuery = useQuery({ queryKey: ["projects"], queryFn: projectsApi.getAll });
  const notificationsQuery = useQuery({ queryKey: ["notifications"], queryFn: notificationsApi.getAll });
  const approvalsQuery = useQuery({ queryKey: ["approvalStats"], queryFn: approvalsApi.getStats });

  const kpis = useMemo(() => {
    const projects = projectsQuery.data || [];
    const notifications = notificationsQuery.data || [];
    const stats = approvalsQuery.data || {};
    return [
      { title: "Projects", value: projects.length, icon: "bi-kanban" },
      { title: "Unread Alerts", value: notifications.filter((n) => !n.isRead).length, icon: "bi-bell" },
      { title: "Pending Approvals", value: stats.pending || 0, icon: "bi-check2-square" },
      { title: "Completed Tasks", value: projects.reduce((sum, p) => sum + (p.completedTasks || 0), 0), icon: "bi-check-circle" }
    ];
  }, [projectsQuery.data, notificationsQuery.data, approvalsQuery.data]);

  if (projectsQuery.isLoading || notificationsQuery.isLoading || approvalsQuery.isLoading) {
    return <LoadingState text="Loading dashboard..." />;
  }

  const recentProjects = [...(projectsQuery.data || [])].slice(0, 5);

  return (
    <div>
      <Row className="g-3 mb-4">
        {kpis.map((item) => (
          <Col md={6} xl={3} key={item.title}>
            <KpiCard title={item.title} value={item.value} icon={item.icon} />
          </Col>
        ))}
      </Row>

      <Card className="shadow-soft border-0">
        <Card.Body>
          <h5 className="fw-semibold mb-3">Recent Projects</h5>
          <div className="table-responsive">
            <table className="table align-middle table-clean">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Template</th>
                  <th>Duration</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentProjects.map((project) => (
                  <tr key={project.projectId}>
                    <td>
                      <div className="fw-semibold">{project.projectName}</div>
                      <small className="text-muted">{project.projectId}</small>
                    </td>
                    <td>{project.templateName || project.templateId}</td>
                    <td>
                      {formatDate(project.startDate)} - {formatDate(project.endDate)}
                    </td>
                    <td>
                      <StatusBadge status={project.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export default DashboardPage;

