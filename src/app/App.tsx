import { RouterProvider } from "react-router";
import { router } from "./routes";
import { RoleProvider } from "./context/RoleContext";
import { DocumentProvider } from "./context/DocumentContext";

export default function App() {
  return (
    <RoleProvider>
      <DocumentProvider>
        <RouterProvider router={router} />
      </DocumentProvider>
    </RoleProvider>
  );
}
