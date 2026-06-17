<?php
/**
 * 个人中心
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/bootstrap.php';
Auth::requireLogin();
$user = Auth::user();
$msg = ''; $msgType = '';

if ($_SERVER['REQUEST_METHOD']==='POST') {
    $action = $_POST['action'] ?? '';
    $db = Database::getInstance();
    if ($action === 'update_profile') {
        $nickname = trim($_POST['nickname'] ?? '');
        $signature = trim($_POST['signature'] ?? '');
        $db->update('users', ['nickname'=>$nickname, 'signature'=>$signature], 'id = ?', [$user['id']]);
        $msg='资料更新成功'; $msgType='success';
        $user = Auth::user();
    } elseif ($action === 'change_pwd') {
        $old = $_POST['old_password'] ?? '';
        $new = $_POST['new_password'] ?? '';
        $new2 = $_POST['new_password2'] ?? '';
        $u = $db->fetchOne('SELECT password FROM ' . $db->table('users') . ' WHERE id = ?', [$user['id']]);
        if (!password_verify($old, $u['password'])) { $msg='原密码错误'; $msgType='error'; }
        elseif ($new !== $new2) { $msg='两次输入的密码不一致'; $msgType='error'; }
        elseif (strlen($new) < 6) { $msg='新密码长度至少6位'; $msgType='error'; }
        else { $db->update('users', ['password'=>password_hash($new, PASSWORD_DEFAULT)], 'id = ?', [$user['id']]); $msg='密码修改成功'; $msgType='success'; }
    } elseif ($action === 'logout') { Auth::logout(); header('Location: login.php'); exit; }
}
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>个人中心 - <?php echo htmlspecialchars(Config::get('site_name')); ?></title>
<link rel="stylesheet" href="assets/css/style.css">
<style>
.profile-wrap{max-width:640px;margin:40px auto;padding:20px}
.card{background:#fff;border-radius:12px;padding:24px;margin-bottom:20px;box-shadow:0 2px 8px rgba(0,0,0,0.05)}
.card h2{font-size:18px;color:#333;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid #eee}
.form-group{margin-bottom:16px}
.form-group label{display:block;margin-bottom:6px;color:#666;font-size:14px}
.form-group input,.form-group textarea{width:100%;padding:10px 14px;border:1px solid #ddd;border-radius:8px;font-size:14px}
.btn{padding:10px 24px;border:none;border-radius:8px;cursor:pointer;font-size:14px;font-weight:600}
.btn-green{background:#07c160;color:#fff}
.btn-gray{background:#f0f0f0;color:#333}
.btn-danger{background:#ff4d4f;color:#fff}
.avatar-box{display:flex;align-items:center;gap:16px;margin-bottom:20px;padding-bottom:20px;border-bottom:1px solid #eee}
.avatar-box img{width:64px;height:64px;border-radius:50%}
.avatar-box .name{font-size:18px;font-weight:600;color:#333}
.avatar-box .sub{font-size:13px;color:#999;margin-top:4px}
.back-btn{display:inline-block;padding:8px 16px;color:#666;text-decoration:none;margin-bottom:20px}
.back-btn:hover{color:#07c160}
</style>
</head>
<body style="background:#f5f7fa;min-height:100vh">
<div class="profile-wrap">
  <a href="index.php" class="back-btn">← 返回首页</a>
  <?php if ($msg): ?><div style="background:<?php echo $msgType==='success'?'#f0fdf4':'#fef2f2';?>;border:1px solid <?php echo $msgType==='success'?'#bbf7d0':'#fee2e2';?>;color:<?php echo $msgType==='success'?'#15803d':'#dc2626';?>;padding:12px;border-radius:8px;margin-bottom:20px;text-align:center;font-size:14px"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>

  <div class="card">
    <div class="avatar-box">
      <img src="<?php echo htmlspecialchars($user['avatar']); ?>" alt="avatar">
      <div>
        <div class="name"><?php echo htmlspecialchars($user['nickname']); ?></div>
        <div class="sub">用户名: <?php echo htmlspecialchars($user['username']); ?> · 注册于 <?php echo date('Y-m-d', strtotime($user['created_at'])); ?></div>
      </div>
    </div>
    <h2>个人资料</h2>
    <form method="post">
      <input type="hidden" name="action" value="update_profile">
      <div class="form-group"><label>昵称</label><input type="text" name="nickname" value="<?php echo htmlspecialchars($user['nickname']); ?>"></div>
      <div class="form-group"><label>个性签名</label><textarea name="signature" rows="3"><?php echo htmlspecialchars($user['signature']); ?></textarea></div>
      <button type="submit" class="btn btn-green">保存修改</button>
    </form>
  </div>

  <div class="card">
    <h2>修改密码</h2>
    <form method="post">
      <input type="hidden" name="action" value="change_pwd">
      <div class="form-group"><label>原密码</label><input type="password" name="old_password" required></div>
      <div class="form-group"><label>新密码</label><input type="password" name="new_password" required></div>
      <div class="form-group"><label>确认新密码</label><input type="password" name="new_password2" required></div>
      <button type="submit" class="btn btn-green">修改密码</button>
    </form>
  </div>

  <div class="card">
    <h2>账号操作</h2>
    <form method="post" style="display:inline">
      <input type="hidden" name="action" value="logout">
      <button type="submit" class="btn btn-gray">退出登录</button>
    </form>
    <?php if ($user['is_admin']): ?>
      <a href="admin/index.php" class="btn btn-green" style="text-decoration:none;display:inline-block;margin-left:8px">进入后台</a>
    <?php endif; ?>
  </div>
</div>
</body>
</html>
