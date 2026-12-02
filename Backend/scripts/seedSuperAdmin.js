require("dotenv").config();
const bcrypt= require("bcrypt");
const pool= require("../config/db");


async function seedSuperAdmin() {
    try{
        const [rows]= await pool.query("SELECT id FROM admins WHERE role= 'SUPER_ADMIN' LIMIT 1");

        if(rows.length){
            console.log("Super Admin already exists. Seed skipped");
            process.exit(0);
        }

        const name= process.env.SUPER_ADMIN_NAME;
        const email= process.env.SUPER_ADMIN_EMAIL;
        const password= process.env.SUPER_ADMIN_PASSWORD;

        if(!name || !email || !password){
            throw new Error("SUPER_ADMIN_NAME / EMAIL / PASSWORD missing");
        }

        const hash= await bcrypt.hash(password, 12);

        await pool.query(`INSERT INTO admins(tenant_id, admin_name, email, password, role) VALUES (NULL, ?,?,?, 'SUPER_ADMIN')`, [name, email, hash]);

        console.log("Super Admin created", email)
        process.exit(0);

    }catch(error){
        console.log("Error Creating Super Admin", error.message);
        process.exit(1);
    }

}

seedSuperAdmin()