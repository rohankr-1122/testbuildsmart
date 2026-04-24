import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { restoreSessionFromStorage } from "./store/authSlice";
import AppRouter from "./router/AppRouter";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(restoreSessionFromStorage());
  }, [dispatch]);

  return <AppRouter />;
}

export default App;

