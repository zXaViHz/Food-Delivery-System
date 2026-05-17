import { useRoutes } from "react-router-dom";
import { routes } from "./app/routes.jsx";

export default function App() {
  return useRoutes(routes);
}
