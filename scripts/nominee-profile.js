import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const config = window.APP_CONFIG;
const $ = (id) => document.getElementById(id);
const supabase = createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY, {
  auth: { detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
});
let nominee = null;
// This page is reached from a one-time finalist invite/recovery link.
// Require the finalist to set or confirm a password even if Supabase has
// already consumed the URL fragment while establishing the session.
let passwordRequired = true;

function status(message, type = "") {
  const el = $("portal-status");
  el.textContent = message;
  el.className = "portal-status" + (type ? " " + type : "");
}
function fail(message) {
  $("portal-loading").hidden = true;
  $("portal-content").hidden = true;
  $("portal-error").hidden = false;
  $("portal-error-message").textContent = message;
}
function setProfileFields(record) {
  $("nominee-name").textContent = record.nominee_name || "Finalist";
  $("portal-email").value = record.nominee_email || record.primary_email || "";
  $("portal-category").value = record.category || "";
  $("portal-phone").value = record.nominee_phone || "";
  $("portal-whatsapp").value = record.whatsapp_contact || "";
  $("portal-faculty").value = record.faculty || "";
  $("portal-department").value = record.department || "";
  $("portal-bio").value = record.nominee_bio || "";
  $("portal-social").value = record.social_media_handle || "";
}
async function invokePortal(action, extra = {}) {
  const { data, error } = await supabase.functions.invoke("nominee-portal", {
    body: { action, ...extra },
  });
  if (error) throw error;
  if (!data?.success) throw new Error(data?.error || "Unable to load your finalist profile.");
  return data;
}
async function initialize() {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!session?.user) {
      fail("This invitation link could not establish a secure session. Please open the newest invitation email in the same browser, or request a new link.");
      return;
    }
    // Do not infer password setup from the URL hash here. Supabase may consume
    // and clear the auth fragment during getSession(), which previously caused
    // the password fields to disappear even on a valid invite/recovery link.
    $("password-section").hidden = false;
    $("new-password").required = passwordRequired;
    $("confirm-password").required = passwordRequired;

    const result = await invokePortal("get");
    nominee = result.nominee;
    setProfileFields(nominee);
    $("portal-loading").hidden = true;
    $("portal-content").hidden = false;
    status("Invitation verified. " + (passwordRequired ? "Create your password, then complete your profile." : "Review and save your profile."));
  } catch (error) {
    console.error("Nominee portal initialization failed:", error);
    fail(error.message || "Unable to verify your finalist invitation. Please contact the TOYP team.");
  }
}

$("portal-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("portal-submit");
  button.disabled = true;
  button.textContent = "Saving securely…";
  try {
    if (passwordRequired) {
      const password = $("new-password").value;
      if (password.length < 8) throw new Error("Your password must contain at least 8 characters.");
      if (password !== $("confirm-password").value) throw new Error("The passwords do not match.");
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
    }

    const completed = await invokePortal("complete");
    nominee = completed.nominee || nominee;
    await invokePortal("save_profile", {
      nominee_phone: $("portal-phone").value,
      whatsapp_contact: $("portal-whatsapp").value,
      faculty: $("portal-faculty").value,
      department: $("portal-department").value,
      nominee_bio: $("portal-bio").value,
      social_media_handle: $("portal-social").value,
    });
    passwordRequired = false;
    $("password-section").hidden = true;
    $("new-password").required = false;
    $("confirm-password").required = false;
    status("Your finalist account is active and your profile has been saved successfully.", "success");
    button.textContent = "Profile saved";
  } catch (error) {
    console.error("Nominee profile save failed:", error);
    status(error.message || "We could not save your profile. Please try again.", "error");
    button.disabled = false;
    button.textContent = "Complete account and save profile";
  }
});

initialize();
