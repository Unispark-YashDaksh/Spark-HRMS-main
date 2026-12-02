import { useEffect, useState } from "react";
import axios from "axios";
import LoadingSpinner from "./LoadingSpinner";
import "../css/designation.css";
import "../css/AdminManagement.css";

const apiUrl = import.meta.env.VITE_API;

const headers = () => ({
  Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
});

const emptyForm = {
  full_name: "",
  email: "",
  password: "",
};

export default function AdminManagement() {
    const [companyName, setCompanyName] = useState("");
  const [admins, setAdmins] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    setMsg("");

    try {
      const [profileResponse ,adminResponse] = await Promise.all([
        axios.get(`${apiUrl}/adminProfile`, { headers: headers() }),
        axios.get(`${apiUrl}/fetchAdmins`, { headers: headers() }),
      ]);
       setCompanyName(profileResponse.data.profile?.company_name || "");
      setAdmins(adminResponse.data.admins || []);
    } catch (error) {
      setMsg(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createAdminUser = async (event) => {
    event.preventDefault();

    if (
      !form.full_name.trim() ||
      !form.email.trim() ||
      !form.password
    ) {
      setMsg("Please fill all fields.");
      return;
    }

    setCreating(true);
    setMsg("");

    try {
      await axios.post(`${apiUrl}/createAdmin`, form, {
        headers: headers(),
      });

      setForm((prev) => ({
        ...prev,
        full_name: "",
        email: "",
        password: "",
      }));

      setMsg("Admin created successfully.");
      await load();
    } catch (error) {
      setMsg(error.response?.data?.message || error.message);
    } finally {
      setCreating(false);
    }
  };

  const owners = admins.filter((admin) => admin.role === "OWNER").length;
  const activeAdmins = admins.filter(
    (admin) => admin.status === "Active",
  ).length;

  const getRoleLabel = (role) => {
    if (role === "OWNER") return "Owner";
    if (role === "ADMIN") return "Admin";
    return role || "Admin";
  };

  return (
    <>
      {loading && <LoadingSpinner message="Loading admins..." />}

      <div className="designation-page admin-management-page">
        <main className="designation-main">
          <div className="designation-header">
            <div>
              <h2 className="designation-title">Company Admins</h2>
              <p className="designation-subtitle">
                Create and manage admin accounts for your company.
              </p>
            </div>

            <button
              type="button"
              className="admin-secondary-btn"
              onClick={load}
              disabled={loading}
            >
              <span className="material-symbols-outlined">refresh</span>
              Refresh
            </button>
          </div>

          <section className="designation-summary-grid">
            <article className="summary-card">
              <div className="summary-card-top">
                <div className="summary-icon summary-icon-primary">
                  <span className="material-symbols-outlined">group</span>
                </div>
                <span className="summary-label">Total Admins</span>
              </div>
              <p className="summary-value">{admins.length}</p>
              <div className="summary-note">In your company</div>
            </article>

            <article className="summary-card">
              <div className="summary-card-top">
                <div className="summary-icon summary-icon-secondary">
                  <span className="material-symbols-outlined">
                    admin_panel_settings
                  </span>
                </div>
                <span className="summary-label">Owners</span>
              </div>
              <p className="summary-value">{owners}</p>
              <div className="summary-note">Company owner accounts</div>
            </article>

            <article className="summary-card">
              <div className="summary-card-top">
                <div className="summary-icon summary-icon-tertiary">
                  <span className="material-symbols-outlined">verified</span>
                </div>
                <span className="summary-label">Active</span>
              </div>
              <p className="summary-value">{activeAdmins}</p>
              <div className="summary-note summary-note-success">
                <span className="material-symbols-outlined">check_circle</span>
                <span>Ready to login</span>
              </div>
            </article>

            <article className="summary-card">
              <div className="summary-card-top">
                <div className="summary-icon summary-icon-dark">
                  <span className="material-symbols-outlined">domain</span>
                </div>
                <span className="summary-label">Companies</span>
              </div>
              <p className="summary-value">{companyName || "-"}</p>
              <div className="summary-note">Your workspace</div>
            </article>
          </section>

          <section className="admin-form-card">
            <div className="admin-form-header">
              <div>
                <h3>Create Admin</h3>
                <p>New admin will belong to the selected company.</p>
              </div>

              <span className="admin-count">{admins.length} Admins</span>
            </div>

            <form className="admin-form" onSubmit={createAdminUser}>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Company</span>
                  <div className="admin-company-readonly">
                    <span className="material-symbols-outlined">domain</span>
                    {companyName || "Your Company"}
                  </div>
                </label>

                <label className="admin-field">
                  <span>Full Name</span>
                  <input
                    type="text"
                    placeholder="Enter admin name"
                    value={form.full_name}
                    onChange={(event) =>
                      setForm({ ...form, full_name: event.target.value })
                    }
                    required
                  />
                </label>

                <label className="admin-field">
                  <span>Email</span>
                  <input
                    type="email"
                    placeholder="admin@company.com"
                    value={form.email}
                    onChange={(event) =>
                      setForm({ ...form, email: event.target.value })
                    }
                    required
                  />
                </label>

                <label className="admin-field">
                  <span>Password</span>
                  <input
                    type="password"
                    placeholder="Create password"
                    value={form.password}
                    onChange={(event) =>
                      setForm({ ...form, password: event.target.value })
                    }
                    required
                  />
                </label>
              </div>

              <div className="admin-form-actions">
                <p className="admin-message">
                  {msg ||
                    "Password will be stored as a bcrypt hash in the database."}
                </p>

                <button
                  className="admin-primary-btn"
                  type="submit"
                  disabled={creating}
                >
                  <span className="material-symbols-outlined">person_add</span>
                  {creating ? "Creating..." : "Create Admin"}
                </button>
              </div>
            </form>
          </section>

          <section className="designation-table-card">
            <div className="table-toolbar">
              <div className="table-toolbar-left">
                <h3>Admins</h3>
                <span className="admin-count">{admins.length}</span>
              </div>

              <div className="table-toolbar-actions">
                <button type="button" onClick={load} disabled={loading}>
                  <span className="material-symbols-outlined">refresh</span>
                  Refresh
                </button>
              </div>
            </div>

            <div className="table-scroll">
              <table className="designation-table admin-table">
                <thead>
                  <tr>
                    <th>Admin</th>
                    <th>Role</th>
                    <th>Company</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {admins.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="empty-state">
                        No admins found for this company.
                      </td>
                    </tr>
                  ) : (
                    admins.map((admin) => (
                      <tr className="designation-row" key={admin.id}>
                        <td>
                          <div className="admin-person-cell">
                            <span className="admin-avatar">
                              {admin.full_name?.charAt(0)?.toUpperCase() || "A"}
                            </span>
                            <div>
                              <span className="admin-person-name">
                                {admin.full_name}
                              </span>
                              <p className="admin-person-email">
                                {admin.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`admin-role-badge ${
                              admin.role === "OWNER" ? "owner" : "admin"
                            }`}
                          >
                            {getRoleLabel(admin.role)}
                          </span>
                        </td>

                        <td>{admin.company_name || "-"}</td>

                        <td>
                          <span
                            className={
                              admin.status === "Active"
                                ? "status-active"
                                : "status-inactive"
                            }
                          >
                            {admin.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}