/* register.html */

function showMsg(text) {
  setNotice('msg', t(text), 'error');
}
function setFormDisabled(disabled) {
  const btn = document.getElementById('registerBtn');
  btn.disabled = disabled;
  btn.textContent = t(disabled ? 'Sending…' : 'Send request');
}

async function register(e) {
  e.preventDefault();

  const u       = document.getElementById('u').value.trim();
  const p       = document.getElementById('p').value;
  const pc      = document.getElementById('pc').value;
  const diocese = document.getElementById('diocese').value.trim();
  const discord = document.getElementById('discord').value.trim();
  const agree   = document.getElementById('agree').checked;

  if (!u || !p || !pc)      return showMsg('Fill in your username and both password fields.');
  if (!USERNAME_RE.test(u)) return showMsg('Usernames are 3–20 characters: letters, numbers or underscore.');
  if (p.length < 6)         return showMsg('Use a password of at least 6 characters.');
  if (p !== pc)             return showMsg('The two passwords are different. Type them again.');
  if (!diocese)             return showMsg('Enter the diocese you look after.');
  if (!agree)               return showMsg('Tick the box to confirm you will follow the community rules.');

  showMsg('');
  toggleLoader(true);
  setFormDisabled(true);

  try {
    requireConfig();
    const { data: available, error: rpcErr } = await sb.rpc('username_available', { p_username: u });
    if (rpcErr) throw rpcErr;
    if (!available) return showMsg('That username is already taken. Choose another one.');

    const { error } = await sb.auth.signUp({
      email: usernameToEmail(u),
      password: p,
      options: { data: { username: u, discord: discord, requested_diocese: diocese } }
    });
    if (error) {
      return showMsg(/registered|exists/i.test(error.message)
        ? 'That username is already taken. Choose another one.'
        : error.message);
    }

    // บัญชียังรออนุมัติ — ไม่ต้องค้าง session ไว้
    await sb.auth.signOut();

    document.getElementById('registerForm').hidden = true;
    document.getElementById('successState').hidden = false;
  } catch (err) {
    console.error('[Register Error]', err);
    showMsg(errorText(err));
  } finally {
    toggleLoader(false);
    setFormDisabled(false);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('u').focus();
});
