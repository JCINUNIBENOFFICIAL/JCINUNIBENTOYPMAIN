import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const config = window.APP_CONFIG;
const supabase = createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});
const $ = (id) => document.getElementById(id);
const status = (message, type = "") => {
  const el = $("login-status");
  el.textContent = message;
  el.className = "status" + (type ? " " + type : "");
  el.hidden = false;
};

$("show-reset").addEventListener("click", () => {
  $("login-form").hidden = true;
  $("show-reset").hidden = true;
  $("reset-form").hidden = false;
  $("reset-email").value = $("login-email").value;
  $("login-status").hidden = true;
});
$("hide-reset").addEventListener("click", () => {
  $("reset-form").hidden = true;
  $("login-form").hidden = false;
  $("show-reset").hidden = false;
  $("login-status").hidden = true;
});

$("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("login-submit");
  button.disabled = true;
  button.textContent = "Signing in…";
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: $("login-email").value.trim(),
      password: $("login-password").value,
    });
    if (error) throw error;
    window.location.replace("nominee-profile.html");
  } catch (error) {
    status(error.message || "Unable to sign in. Check your email and password.", "error");
    button.disabled = false;
    button.textContent = "Log In";
  }
});

$("reset-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("reset-submit");
  button.disabled = true;
  button.textContent = "Sending…";
  try {
    const email = $("reset-email").value.trim();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: new URL("nominee-profile.html", window.location.href).href,
    });
    if (error) throw error;
    status("If this email belongs to a finalist account, a password reset link has been sent. Check your inbox.", "success");
    button.textContent = "Email sent";
  } catch (error) {
    status(error.message || "Unable to send the password reset email. Please try again.", "error");
    button.disabled = false;
    button.textContent = "Send password reset link";
  }
});
