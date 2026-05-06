export default function AdminLayout({ children }) {
  return (
    <div className="admin-layout">
      {/* Admin has its own Sidebar, skip global Navbar/Footer */}
      {children}
    </div>
  );
}
