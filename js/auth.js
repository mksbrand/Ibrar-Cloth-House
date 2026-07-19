/* =========================================================
   IBRAR CLOTH HOUSE — Customer account authentication
   Sign up, log in, session, and forgot-password/OTP flow.
   Storage-backed the same way DB.* is (localStorage) — swap
   for real API calls once a backend exists.

   NOTE ON OTP / SMS: this site has no server, so there is no
   real SMS gateway to send a text message through. requestOtp()
   generates the code and returns it directly so the calling
   page can display it on-screen as a "demo SMS". Wire this up
   to a real provider (e.g. Twilio) from a backend when one
   exists — see README.
   ========================================================= */

const Auth = {
  getUsers(){ return DB._read("icg_users", []); },
  saveUsers(list){ DB._write("icg_users", list); },

  findByUsername(u){
    u = (u || "").trim().toLowerCase();
    return this.getUsers().find(x => x.username.toLowerCase() === u);
  },
  findByPhone(p){
    p = (p || "").trim();
    return this.getUsers().find(x => x.phone === p);
  },

  signup({ name, phone, username, password, confirm }){
    name = (name || "").trim();
    phone = (phone || "").trim();
    username = (username || "").trim();
    password = password || "";

    if(!name || !phone || !username || !password){
      return { ok:false, error:"Please fill in all fields." };
    }
    if(!/^[0-9+\-\s]{7,15}$/.test(phone)){
      return { ok:false, error:"Please enter a valid contact number." };
    }
    if(username.length < 3){
      return { ok:false, error:"Username must be at least 3 characters." };
    }
    if(password.length < 4){
      return { ok:false, error:"Password must be at least 4 characters." };
    }
    if(confirm !== undefined && password !== confirm){
      return { ok:false, error:"Passwords do not match." };
    }
    if(this.findByUsername(username)){
      return { ok:false, error:"That username is already taken." };
    }
    if(this.findByPhone(phone)){
      return { ok:false, error:"An account with that contact number already exists." };
    }

    const users = this.getUsers();
    users.push({ username, name, phone, password, createdAt: new Date().toISOString() });
    this.saveUsers(users);
    this.setCurrentUser(username);
    return { ok:true };
  },

  login(username, password){
    const user = this.findByUsername(username);
    if(!user || user.password !== password){
      return { ok:false, error:"Incorrect username or password." };
    }
    this.setCurrentUser(user.username);
    return { ok:true };
  },

  setCurrentUser(username){ localStorage.setItem("icg_current_user", username); },
  getCurrentUser(){
    const u = localStorage.getItem("icg_current_user");
    return u ? this.findByUsername(u) : null;
  },
  isLoggedIn(){ return !!this.getCurrentUser(); },
  logout(){ localStorage.removeItem("icg_current_user"); },

  /* ---------- Forgot password / OTP ---------- */
  requestOtp(phone){
    phone = (phone || "").trim();
    const user = this.findByPhone(phone);
    if(!user){
      return { ok:false, error:"No account found with that contact number." };
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const store = DB._read("icg_otp_requests", {});
    store[phone] = { otp, expires: Date.now() + 5 * 60 * 1000, verified:false };
    DB._write("icg_otp_requests", store);
    // Returned so the page can simulate an SMS — see NOTE above.
    return { ok:true, otp, name:user.name };
  },
  verifyOtp(phone, code){
    phone = (phone || "").trim();
    const store = DB._read("icg_otp_requests", {});
    const rec = store[phone];
    if(!rec) return { ok:false, error:"Please request a new code first." };
    if(Date.now() > rec.expires) return { ok:false, error:"This code has expired. Please request a new one." };
    if(rec.otp !== (code || "").trim()) return { ok:false, error:"Incorrect code. Please try again." };
    rec.verified = true;
    store[phone] = rec;
    DB._write("icg_otp_requests", store);
    return { ok:true };
  },
  resetPassword(phone, newPassword, confirm){
    phone = (phone || "").trim();
    if(!newPassword || newPassword.length < 4){
      return { ok:false, error:"Password must be at least 4 characters." };
    }
    if(confirm !== undefined && newPassword !== confirm){
      return { ok:false, error:"Passwords do not match." };
    }
    const store = DB._read("icg_otp_requests", {});
    const rec = store[phone];
    if(!rec || !rec.verified){
      return { ok:false, error:"Please verify the code sent to your phone first." };
    }
    const users = this.getUsers();
    const i = users.findIndex(u => u.phone === phone);
    if(i === -1) return { ok:false, error:"Account not found." };
    users[i].password = newPassword;
    this.saveUsers(users);
    delete store[phone];
    DB._write("icg_otp_requests", store);
    return { ok:true };
  }
};
