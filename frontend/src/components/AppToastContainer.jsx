import { Toast, ToastContainer } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { removeToast } from "../store/uiSlice";

function AppToastContainer() {
  const toasts = useSelector((state) => state.ui.toasts);
  const dispatch = useDispatch();

  return (
    <ToastContainer className="p-3" position="top-end" style={{ zIndex: 1100 }}>
      {toasts.map((toast) => (
        <Toast
          bg={toast.variant}
          onClose={() => dispatch(removeToast(toast.id))}
          delay={3500}
          autohide
          key={toast.id}
        >
          <Toast.Header>
            <strong className="me-auto">{toast.title || "Notice"}</strong>
          </Toast.Header>
          <Toast.Body className={toast.variant === "warning" ? "text-dark" : "text-white"}>
            {toast.message}
          </Toast.Body>
        </Toast>
      ))}
    </ToastContainer>
  );
}

export default AppToastContainer;

