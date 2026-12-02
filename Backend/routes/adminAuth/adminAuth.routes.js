const express= require("express");
const router= express.Router();

const {verifyToken}= require("../../middleware/verifyToken");
const {requireRole}= require("../../middleware/requireRole");

const {
    adminLogin,
    adminProfile,
    // createTenant,
    fetchTenants,
    createAdmin,
    fetchAdmins
}= require("../../controllers/adminAuth/adminAuth.controller")


router.post("/adminLogin", adminLogin);
router.get("/adminProfile", verifyToken, adminProfile);
// router.post("/createTenant", verifyToken, requireRole("SUPER_ADMIN"), createTenant);
router.get("/fetchTenants", verifyToken, requireRole("OWNER"), fetchTenants);
router.post("/createAdmin", verifyToken, requireRole("OWNER"), createAdmin);
router.get("/fetchAdmins", verifyToken, requireRole("OWNER"), fetchAdmins);


module.exports= router;