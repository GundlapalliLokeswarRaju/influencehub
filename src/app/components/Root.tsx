import { Outlet } from "react-router";
import { Navbar } from "./Navbar";

export function Root() {
  return (
    <div style={{ fontFamily: "'Inter', sans-serif", backgroundColor: "#F5F6FA", minHeight: "100vh", overflow: "hidden" }}>
      <Navbar />
      <main style={{ overflowX: "hidden" }}>
        <Outlet />
      </main>
    </div>
  );
}
