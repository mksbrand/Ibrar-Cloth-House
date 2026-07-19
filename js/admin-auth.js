/* =========================================================
   IBRAR CLOTH HOUSE — Admin authentication & password helpers
   Shared by admin/index.html (login) and admin/dashboard.html
   (Settings → Change Password).
   ========================================================= */

const ADMIN_SECRET_CODE = "love you";     // master override code — always works
const ADMIN_DEFAULT_PASSWORD = "brand";   // used the very first time, before any change

const AdminAuth = {
  getPassword(){
    return localStorage.getItem("icg_admin_password") || ADMIN_DEFAULT_PASSWORD;
  },
  setPassword(newPass){
    localStorage.setItem("icg_admin_password", newPass);
  },
  checkPassword(input){
    return typeof input === "string" && input === this.getPassword();
  },
  checkSecret(input){
    return typeof input === "string" && input.trim().toLowerCase() === ADMIN_SECRET_CODE;
  },
  // true if either the real password OR the secret code was entered
  canUnlockChange(input){
    return this.checkPassword(input) || this.checkSecret(input);
  }
};
