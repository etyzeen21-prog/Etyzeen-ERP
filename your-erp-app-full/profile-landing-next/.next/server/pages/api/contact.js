"use strict";
(() => {
var exports = {};
exports.id = 91;
exports.ids = [91];
exports.modules = {

/***/ 1720:
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ handler)
/* harmony export */ });
function handler(req, res) {
    if (req.method !== "POST") return res.status(405).json({
        message: "Method not allowed"
    });
    const { name, email, message } = req.body || {};
    console.log("Contact received (mock):", {
        name,
        email,
        message
    });
    // In real app, save to DB or forward to email provider
    return res.status(200).json({
        message: "Pesan berhasil dikirim (mock)."
    });
}


/***/ })

};
;

// load runtime
var __webpack_require__ = require("../../webpack-api-runtime.js");
__webpack_require__.C(exports);
var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
var __webpack_exports__ = (__webpack_exec__(1720));
module.exports = __webpack_exports__;

})();