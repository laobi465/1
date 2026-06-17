<?php
/**
 * 管理员账号修改
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
if (!Auth::check() || !Auth::isAdmin()) { header('Location: login.php'); exit; }
$db = Database::getInstance();
$msg = ''; $msgType = '';

$user = $db->fetchOne('SELECT * FROM '.$db->table('users').' WHERE id=?', [Auth::id()]);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    if ($action === 'profile') {
        $nickname = trim($_POST['nickname'] ?? '');
        $username = trim($_POST['username'] ?? '');
        $existing = $db->fetchOne('SELECT id FROM '.$db->table('users').' WHERE username=? AND id<>?', [$username, Auth::id()]);
        if ($existing) { $msg='用户名已被占用'; $msgType='error'; }
        else {
            $db->update('users',['nickname'=>$nickname,'username'=>$username],'id=?',[Auth::id()]);
            $_SESSION['nickname'] = $nickname;
            $msg = '资料更新成功'; $msgType='success';
            $user = $db->fetchOne('SELECT * FROM '.$db->table('users').' WHERE id=?', [Auth::id()]);
        }
    } elseif ($action === 'password') {
        $old = $_POST['old_password'] ?? '';
        $new = $_POST['new_password'] ?? '';
        $new2 = $_POST['new_password2'] ?? '';
        if (!password_verify($old, $user['password'])) { $msg='原密码错误'; $msgType='error'; }
        elseif ($new !== $new2) { $msg='两次密码不一致'; $msgType='error'; }
        elseif (strlen($new) < 6) { $msg='新密码长度至少6位'; $msgType='error'; }
        else {
            $db->update('users',['password'=>password_hash($new, PASSWORD_DEFAULT)],'id=?',[Auth::id()]);
            $msg='密码修改成功'; $msgType='success';
        }
    }
}
?>
<?php include __DIR__ . '/_layout.php'; ?>
  <div class="admin-content">
    <h1 style="font-size:22px;margin-bottom:20px">管理员资料</h1>
    <?php if ($msg): ?><div class="alert alert-<?php echo $msgType; ?>"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>
    <div class="panel">
      <h2>基本资料</h2>
      <form method="post">
        <input type="hidden" name="action" value="profile">
        <div class="form-row">
          <div class="form-group"><label>用户名 (登录用)</label><input type="text" name="username" value="<?php echo htmlspecialchars($user['username']); ?>"></div>
          <div class="form-group"><label>昵称</label><input type="text" name="nickname" value="<?php echo htmlspecialchars($user['nickname']); ?>"></div>
        </div>
        <button type="submit" class="btn btn-success">保存资料</button>
      </form>
    </div>
    <div class="panel">
      <h2>修改密码</h2>
      <form method="post">
        <input type="hidden" name="action" value="password">
        <div class="form-group"><label>当前密码</label><input type="password" name="old_password" required></div>
        <div class="form-row">
          <div class="form-group"><label>新密码</label><input type="password" name="new_password" required minlength="6"></div>
          <div class="form-group"><label>确认新密码</label><input type="password" name="new_password2" required minlength="6"></div>
        </div>
        <button type="submit" class="btn btn-success">修改密码</button>
      </form>
    </div>
  </div>
</div>
</body>
</html>
