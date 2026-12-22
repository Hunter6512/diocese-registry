/* login.html */
const STORAGE_KEY = 'diocese_registry_remember';

function showMsg(text) {
  setNotice('msg', t(text), 'error');
}
function setLoginDisabled(disabled) {
  const btn = document.getElementById('loginBtn');
  btn.disabled = disabled;
  btn.textContent = t(disabled ? 'Logging in…' : 'Log in');
}

function goToDashboard(profile) {
  window.location.href = homeFor(profile);
}

async function login() {
  const u = document.getElementById('u').value.trim();
  const p = document.getElementById('p').value;
  if (!u || !p) { showMsg('Enter your username and password.'); return; }
  if (!USERNAME_RE.test(u)) { showMsg('That username or password is not right.'); return; }

  if (!sb) { try { requireConfig(); } catch (e) { showMsg(errorText(e)); } return; }

  showMsg('');
  toggleLoader(true);
  setLoginDisabled(true);

  try {
    const { error } = await sb.auth.signInWithPassword({ email: usernameToEmail(u), password: p });
    if (error) {
      showMsg(error.status === 400 ? 'That username or password is not right.' : error.message);
      return;
    }

    const profile = await getCurrentProfile();
    if (!profile || profile.status !== 'approved') {
      await sb.auth.signOut();
      if (profile && profile.status === 'rejected') {
        showMsg('Your account request was declined. Contact an administrator if you think this is a mistake.');
      } else {
        setNotice('msg', t('Your account is waiting for an administrator to approve it. Try again later.'), 'info');
      }
      return;
    }

    if (document.getElementById('rememberMe').checked) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ username: u }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    goToDashboard(profile);
  } catch (e) {
    console.error('[Login Error]', e);
    showMsg(errorText(e));
  } finally {
    toggleLoader(false);
    setLoginDisabled(false);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && saved.username) {
      document.getElementById('u').value = saved.username;
      document.getElementById('rememberMe').checked = true;
      document.getElementById('p').focus();
    } else {
      document.getElementById('u').focus();
    }
  } catch (_) {}

  // ล็อกอินค้างอยู่แล้ว → ไปหน้าหลักเลย
  try {
    const profile = await getCurrentProfile();
    if (profile && profile.status === 'approved') goToDashboard(profile);
  } catch (_) {}
});
