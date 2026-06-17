<?php
/**
 * 管理员登录
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
$msg = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = trim($_POST['password'] ?? '');
    $db = Database::getInstance();
    $user = $db->fetchOne('SELECT * FROM ' . $db->table('users') . ' WHERE username = ? AND is_admin = 1', [$username]);
    if (!$user) $msg = '管理员账号不存在';
    elseif (!password_verify($password, $user['password'])) $msg = '密码错误';
    elseif ($user['status'] != 1) $msg = '账号已禁用';
    else {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        $_SESSION['nickname'] = $user['nickname'];
        $_SESSION['is_admin'] = 1;
        header('Location: index.php'); exit;
    }
}
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>管理员登录 - 聊天系统后台</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.wrap{background:#fff;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.3);max-width:420px;width:100%;padding:40px}
.title{text-align:center;font-size:22px;font-weight:600;margin-bottom:8px;color:#333}
.sub{text-align:center;color:#999;font-size:13px;margin-bottom:30px}
.form-group{margin-bottom:18px}
.form-group label{display:block;margin-bottom:8px;font-size:14px;color:#555}
.form-group input{width:100%;padding:12px 16px;border:1px solid #ddd;border-radius:8px;font-size:14px;outline:none;transition:all .2s}
.form-group input:focus{border-color:#667eea;box-shadow:0 0 0 3px rgba(102,126,234,0.15)}
.btn{width:100%;padding:14px;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:#fff;border:none;border-radius:8px;font-size:16px;cursor:pointer;font-weight:600;margin-top:10px}
.error{background:#fef2f2;border:1px solid #fee2e2;color:#dc2626;padding:12px;border-radius:8px;margin-bottom:20px;font-size:13px;text-align:center}
.emoji{font-size:48px;text-align:center;margin-bottom:16px}
</style>
</head>
<body>
<div class="wrap">
  <div class="emoji">🔐</div>
  <div class="title">后台管理系统</div>
  <div class="sub">请使用管理员账号登录</div>
  <?php if ($msg): ?><div class="error"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>
  <form method="post">
    <div class="form-group"><label>管理员账号</label><input type="text" name="username" required autofocus></div>
    <div class="form-group"><label>管理员密码</label><input type="password" name="password" required></div>
    <button type="submit" class="btn">登 录</button>
  </form>
  <div style="margin-top:20px;text-align:center;font-size:12px;color:#999">
    <a href="../index.php" style="color:#999;text-decoration:none">← 返回首页</a>
  </div>
</div>
</body>
</html>
