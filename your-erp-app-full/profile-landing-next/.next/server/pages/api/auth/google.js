"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
(() => {
var exports = {};
exports.id = "pages/api/auth/google";
exports.ids = ["pages/api/auth/google"];
exports.modules = {

/***/ "(api)/./pages/api/auth/google.js":
/*!**********************************!*\
  !*** ./pages/api/auth/google.js ***!
  \**********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (/* binding */ handler)\n/* harmony export */ });\nfunction handler(req, res) {\n    const clientId = process.env.GOOGLE_CLIENT_ID || \"\";\n    const redirect = process.env.GOOGLE_REDIRECT_URI || \"\";\n    if (!clientId || !redirect) {\n        return res.status(400).json({\n            message: \"Google OAuth not configured. Set GOOGLE_CLIENT_ID and GOOGLE_REDIRECT_URI in environment.\"\n        });\n    }\n    const scope = encodeURIComponent(\"openid email profile\");\n    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirect)}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;\n    res.status(200).json({\n        url\n    });\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGFwaSkvLi9wYWdlcy9hcGkvYXV0aC9nb29nbGUuanMiLCJtYXBwaW5ncyI6Ijs7OztBQUFlLFNBQVNBLFFBQVFDLEdBQUcsRUFBQ0MsR0FBRztJQUNyQyxNQUFNQyxXQUFXQyxRQUFRQyxHQUFHLENBQUNDLGdCQUFnQixJQUFJO0lBQ2pELE1BQU1DLFdBQVdILFFBQVFDLEdBQUcsQ0FBQ0csbUJBQW1CLElBQUk7SUFDcEQsSUFBRyxDQUFDTCxZQUFZLENBQUNJLFVBQVM7UUFDeEIsT0FBT0wsSUFBSU8sTUFBTSxDQUFDLEtBQUtDLElBQUksQ0FBQztZQUFDQyxTQUFRO1FBQTJGO0lBQ2xJO0lBQ0EsTUFBTUMsUUFBUUMsbUJBQW1CO0lBQ2pDLE1BQU1DLE1BQU0sQ0FBQyx1REFBdUQsRUFBRVgsU0FBUyxjQUFjLEVBQUVVLG1CQUFtQk4sVUFBVSwwQkFBMEIsRUFBRUssTUFBTSxtQ0FBbUMsQ0FBQztJQUNsTVYsSUFBSU8sTUFBTSxDQUFDLEtBQUtDLElBQUksQ0FBQztRQUFDSTtJQUFHO0FBQzNCIiwic291cmNlcyI6WyJ3ZWJwYWNrOi8vZXR5emVlbi1wcm9maWxlLWxhbmRpbmcvLi9wYWdlcy9hcGkvYXV0aC9nb29nbGUuanM/YWUyYiJdLCJzb3VyY2VzQ29udGVudCI6WyJleHBvcnQgZGVmYXVsdCBmdW5jdGlvbiBoYW5kbGVyKHJlcSxyZXMpe1xyXG4gIGNvbnN0IGNsaWVudElkID0gcHJvY2Vzcy5lbnYuR09PR0xFX0NMSUVOVF9JRCB8fCAnJ1xyXG4gIGNvbnN0IHJlZGlyZWN0ID0gcHJvY2Vzcy5lbnYuR09PR0xFX1JFRElSRUNUX1VSSSB8fCAnJ1xyXG4gIGlmKCFjbGllbnRJZCB8fCAhcmVkaXJlY3Qpe1xyXG4gICAgcmV0dXJuIHJlcy5zdGF0dXMoNDAwKS5qc29uKHttZXNzYWdlOidHb29nbGUgT0F1dGggbm90IGNvbmZpZ3VyZWQuIFNldCBHT09HTEVfQ0xJRU5UX0lEIGFuZCBHT09HTEVfUkVESVJFQ1RfVVJJIGluIGVudmlyb25tZW50Lid9KVxyXG4gIH1cclxuICBjb25zdCBzY29wZSA9IGVuY29kZVVSSUNvbXBvbmVudCgnb3BlbmlkIGVtYWlsIHByb2ZpbGUnKVxyXG4gIGNvbnN0IHVybCA9IGBodHRwczovL2FjY291bnRzLmdvb2dsZS5jb20vby9vYXV0aDIvdjIvYXV0aD9jbGllbnRfaWQ9JHtjbGllbnRJZH0mcmVkaXJlY3RfdXJpPSR7ZW5jb2RlVVJJQ29tcG9uZW50KHJlZGlyZWN0KX0mcmVzcG9uc2VfdHlwZT1jb2RlJnNjb3BlPSR7c2NvcGV9JmFjY2Vzc190eXBlPW9mZmxpbmUmcHJvbXB0PWNvbnNlbnRgXHJcbiAgcmVzLnN0YXR1cygyMDApLmpzb24oe3VybH0pXHJcbn1cclxuIl0sIm5hbWVzIjpbImhhbmRsZXIiLCJyZXEiLCJyZXMiLCJjbGllbnRJZCIsInByb2Nlc3MiLCJlbnYiLCJHT09HTEVfQ0xJRU5UX0lEIiwicmVkaXJlY3QiLCJHT09HTEVfUkVESVJFQ1RfVVJJIiwic3RhdHVzIiwianNvbiIsIm1lc3NhZ2UiLCJzY29wZSIsImVuY29kZVVSSUNvbXBvbmVudCIsInVybCJdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///(api)/./pages/api/auth/google.js\n");

/***/ })

};
;

// load runtime
var __webpack_require__ = require("../../../webpack-api-runtime.js");
__webpack_require__.C(exports);
var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
var __webpack_exports__ = (__webpack_exec__("(api)/./pages/api/auth/google.js"));
module.exports = __webpack_exports__;

})();