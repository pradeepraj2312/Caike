const express = require("express");
const { listCakes, getCakeById } = require("../controllers/cakeController");

const router = express.Router();

router.get("/", listCakes);
router.get("/:cakeId", getCakeById);

module.exports = router;
