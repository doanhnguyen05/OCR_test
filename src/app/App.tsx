import { RouterProvider } from "react-router";
import { router } from "./routes";
import { RoleProvider } from "./context/RoleContext";
import { DocumentProvider } from "./context/DocumentContext";
import { Analytics } from "@vercel/analytics/react";

export default function App() {
  return (
    <RoleProvider>
      <DocumentProvider>
        <RouterProvider router={router} />
        <Analytics />
      </DocumentProvider>
    </RoleProvider>
  );
}
