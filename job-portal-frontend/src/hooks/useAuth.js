// Re-exports the auth hook from AuthContext so code can import it from
// "hooks/useAuth" as well as directly from the context module. Both paths
// resolve to the exact same context — there is only one AuthProvider.
export { useAuth as default, useAuth } from "../context/AuthContext.jsx";