import { Container, Nav, Navbar } from "react-bootstrap";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";

const menu = [
  { to: "/dashboard", label: "Dashboard", icon: "bi-speedometer2" },
  { to: "/projects", label: "Projects", icon: "bi-kanban" },
  { to: "/approvals", label: "Approvals", icon: "bi-check2-square" },
  { to: "/notifications", label: "Notifications", icon: "bi-bell" },
  { to: "/templates", label: "Templates", icon: "bi-grid" },
  { to: "/profile", label: "Profile", icon: "bi-person" }
];

function AppLayout() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div>
          <h5 className="fw-bold text-white mb-4">BuildSmart PM</h5>
          <Nav className="flex-column gap-1">
            {menu.map((item) => (
              <NavLink key={item.to} to={item.to} className="sidebar-link">
                <i className={`bi ${item.icon} me-2`} /> {item.label}
              </NavLink>
            ))}
          </Nav>
        </div>
        <button type="button" className="btn btn-light btn-sm mt-4" onClick={handleLogout}>
          Logout
        </button>
      </aside>
      <main className="app-main">
        <Navbar bg="white" className="shadow-soft rounded-3 px-3 mb-4">
          <Container fluid className="px-0">
            <div>
              <p className="mb-0 fw-semibold">Welcome, {user?.name || "User"}</p>
              <small className="text-muted">{user?.role || "Role unavailable"}</small>
            </div>
          </Container>
        </Navbar>
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;

