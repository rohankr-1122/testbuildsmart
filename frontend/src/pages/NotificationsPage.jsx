import { useMemo, useState } from "react";
import { Button, Card, Form } from "react-bootstrap";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { notificationsApi } from "../api/notificationsApi";
import LoadingState from "../components/LoadingState";
import { formatDateTime } from "../utils/format";

function NotificationsPage() {
  const userId = useSelector((state) => state.auth.user?.userId);
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("all");
  const queryClient = useQueryClient();

  const notificationsQuery = useQuery({
    queryKey: ["notifications", userId],
    queryFn: () => notificationsApi.getByUser(userId),
    enabled: !!userId
  });

  const markReadMutation = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications", userId] })
  });

  const markAllMutation = useMutation({
    mutationFn: () => notificationsApi.markAllRead(userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications", userId] })
  });

  const rows = useMemo(() => {
    const value = search.toLowerCase();
    return (notificationsQuery.data || []).filter((item) => {
      const textMatch = item.title?.toLowerCase().includes(value) || item.message?.toLowerCase().includes(value);
      if (!textMatch) return false;
      if (priority === "all") return true;
      if (priority === "unread") return !item.isRead;
      return item.type === priority;
    });
  }, [notificationsQuery.data, priority, search]);

  if (notificationsQuery.isLoading) {
    return <LoadingState text="Loading notifications..." />;
  }

  return (
    <Card className="border-0 shadow-soft">
      <Card.Body>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h5 className="mb-0">Notification Center</h5>
            <small className="text-muted">Prioritized alerts with colored accent bars</small>
          </div>
          <div className="d-flex gap-2">
            <Form.Control placeholder="Search notifications" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Form.Select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="all">All</option>
              <option value="unread">Unread</option>
              <option value="APPROVAL">Approval</option>
              <option value="TASK">Task</option>
              <option value="MILESTONE">Milestone</option>
            </Form.Select>
            <Button variant="light" className="border" onClick={() => markAllMutation.mutate()}>
              Mark all read
            </Button>
          </div>
        </div>

        <div className="d-flex flex-column gap-2">
          {rows.map((item) => (
            <div key={item.notificationId} className={`notification-card ${item.isRead ? "is-read" : "is-unread"}`}>
              <div className={`priority-bar priority-${(item.type || "TASK").toLowerCase()}`} />
              <div className="p-3 flex-grow-1">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="mb-1">{item.title}</h6>
                    <p className="mb-1 text-muted">{item.message}</p>
                    <small className="text-muted">{formatDateTime(item.createdAt)}</small>
                  </div>
                  {!item.isRead && (
                    <Button size="sm" variant="outline-secondary" onClick={() => markReadMutation.mutate(item.notificationId)}>
                      Mark read
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card.Body>
    </Card>
  );
}

export default NotificationsPage;

