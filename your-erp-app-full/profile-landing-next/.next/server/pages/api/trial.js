"use strict";
(() => {
var exports = {};
exports.id = 956;
exports.ids = [956];
exports.modules = {

/***/ 1542:
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ handler)
/* harmony export */ });
function handler(req, res) {
    if (req.method !== "POST") return res.status(405).json({
        message: "Method not allowed"
    });
    const { company, email, employees } = req.body || {};
    console.log("Trial started (mock):", {
        company,
        email,
        employees
    });
    // In real app create tenant record, send email, etc.
    return res.status(200).json({
        message: "Trial dimulai (mock). Cek email untuk instruksi."
    });
}


/***/ })

};
;

// load runtime
var __webpack_require__ = require("../../webpack-api-runtime.js");
__webpack_require__.C(exports);
var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
var __webpack_exports__ = (__webpack_exec__(1542));
module.exports = __webpack_exports__;

})();