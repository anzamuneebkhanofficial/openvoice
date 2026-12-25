import ProtectedAppGuard from "@/components/layout/ProtectedAppGuard";

export const instant = false;

export default function ProtectedAppLayout({ children }) {
  return <ProtectedAppGuard>{children}</ProtectedAppGuard>;
}
