const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../../config/db");

async function adminLogin(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const [rows] = await pool.query(
      "SELECT * FROM admins WHERE email = ? AND status = 'Active'",
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const ok = await bcrypt.compare(password, rows[0].password);
    if (!ok) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: rows[0].id,
        email: rows[0].email,
        role: rows[0].access_role,
        tenant_id: rows[0].tenant_id,
        employee_id: rows[0].employee_id
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    return res.status(200).json({
      success: true,
      token,
      role: rows[0].access_role,
      admin: {
        id: rows[0].id,
        name: rows[0].full_name,
        email: rows[0].email,
        role: rows[0].access_role,
        tenant_id: rows[0].tenant_id
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function adminProfile(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT a.id, a.full_name AS name, a.email, a.access_role AS role, a.tenant_id, a.employee_id, t.company_name FROM admins a LEFT JOIN tenants t ON t.id= a.tenant_id WHERE a.id = ?",
      [req.admin.id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: "Admin not found" });
    }

    return res.status(200).json({ success: true, profile: rows[0] });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function createTenant(req, res) {
  try {
    const { company_name } = req.body;
    if (!company_name) {
      return res.status(400).json({ success: false, message: "Company name required" });
    }

    await pool.query("INSERT INTO tenants (company_name) VALUES (?)", [company_name]);

    return res.status(201).json({ success: true, message: "Company created" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function fetchTenants(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT id, company_name, status, created_at FROM tenants WHERE id=? ORDER BY id DESC",[req.admin.tenant_id]
    );
    return res.status(200).json({ success: true, tenants: rows });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function createAdmin(req, res) {
  try {
    const { full_name, email, password} = req.body;
    const tenant_id= req.admin.tenant_id;

    if (!tenant_id || !full_name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email and password are required",
      });
    }

   
    // if (Number(req.admin.tenant_id) !== Number(tenant_id)) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "You can create admins only for your own company",
    //   });
    // }

    const [tenant] = await pool.query("SELECT id FROM tenants WHERE id = ? AND status= 'Active'", [tenant_id]);
    if (!tenant.length) {
      return res.status(404).json({ success: false, message: "Company not found" });
    }

     const [existing] = await pool.query(
      "SELECT id FROM admins WHERE email = ?",
      [email]
    );
    if (existing.length) {
      return res.status(409).json({ success: false, message: "Email already exists" });
    }

    const hash = await bcrypt.hash(password, 12);

        await pool.query(
        `INSERT INTO admins (tenant_id, employee_id, full_name, email, password, access_role, status, created_by)
        VALUES (?, NULL, ?, ?, ?, 'ADMIN', 'Active', ?)`,
        [tenant_id, full_name, email, hash, req.admin.id]
        );

    return res.status(201).json({ success: true, message: "Admin created" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

async function fetchAdmins(req, res) {
  try {
    const [rows] = await pool.query(`
      SELECT a.id, a.full_name, a.email, a.access_role AS role, a.status, a.tenant_id,
             t.company_name
      FROM admins a
      LEFT JOIN tenants t ON a.tenant_id = t.id
      WHERE a.tenant_id= ?
      ORDER BY a.id DESC
    `, [req.admin.tenant_id]);

    return res.status(200).json({ success: true, admins: rows });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  adminLogin,
  adminProfile,
  createTenant,
  fetchTenants,
  createAdmin,
  fetchAdmins,
};