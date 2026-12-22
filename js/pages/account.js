/* account.html — เปลี่ยนรหัสผ่านของตัวเอง (ถูกพามาที่นี่อัตโนมัติหลังแอดมินรีเซ็ตรหัสให้) */
let me = null;

async function changePassword(e) {
  e.preventDefault();
  const now = $('now').value, p = $('p').value, pc = $('pc').value;
  const fail = text => setNotice('msg', t(text));
  if (!now || !p || !pc) return fail('Fill in all three password fields.');
  if (p.length < 6)      return fail('Use a password of at least 6 characters.');
  if (p !== pc)          return fail('The two passwords are different. Type them again.');
  if (p === now)         return fail('Choose a password that is different from the current one.');

  setNotice('msg', '');
  $('btn-save').disabled = true;
  try {
    // ล็อกอินซ้ำเพื่อยืนยันรหัสเดิม — กันคนอื่นที่มาใช้เครื่องที่เปิดค้างไว้
    const { error } = await sb.auth.signInWithPassword({ email: usernameToEmail(me.username), password: now });
    if (error) return error.status === 400 ? fail('The current password is not right.') : setNotice('msg', errorText(error));
    const changed = await sb.auth.updateUser({ password: p });
    if (changed.error) throw changed.error;
    if (me.must_change_password) {
      await run(sb.rpc('password_changed'));
      window.location.href = homeFor(me);
      return;
    }
    $('password-form').reset();
    checkStrength('');
    setNotice('msg', t('Your password was changed.'), 'success');
  } catch (err) {
    console.error(err);
    setNotice('msg', errorText(err));
  } finally {
    $('btn-save').disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    me = await requireAuth({ allowTemporaryPassword: true });
    if (!me) return;
    if (me.must_change_password) {
      setNotice('page-msg', t('An administrator reset your password. Choose a new one to continue; the current password is the temporary one you were given.'), 'info');
    }
    $('password-form').addEventListener('submit', changePassword);
    $('panel').hidden = false;
  } catch (e) {
    console.error(e);
    setNotice('page-msg', errorText(e));
  }
});
