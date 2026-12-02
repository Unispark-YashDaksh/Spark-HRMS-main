const express= require('express');
const router= express.Router();

const {employeeRegister, employeeLogin, getEmployeeProfile}= require("../../controllers/auth/employeeAuth.controller");

router.post("/employeeRegister", employeeRegister);
router.post("/employeeLogin", employeeLogin);
router.get("/employeeProfile/:employeeId", getEmployeeProfile)

module.exports=router;