<?php
/**
 * 登录页
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/bootstrap.php';
if (Auth::check()) { header('Location: index.php'); exit; }
$msg = '';
if ($_SERVER['REQUEST_METHOD']==='POST') {
    $username = trim($_POST['username'] ?? '');
    $password = trim($_POST['password'] ?? '');
    if (!$username || !$password) $msg = '请输入用户名和密码';
    else {
        $result = Auth::login($username, $password);
        if ($result['ok']) { header('Location: index.php'); exit; }
        $msg = $result['msg'];
    }
}
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>登录 - <?php echo htmlspecialchars(Config::get('site_name')); ?></title>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body style="background:linear-gradient(135deg,#07c160 0%,#1aad19 100%);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px">
<div style="background:#fff;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.3);max-width:420px;width:100%;padding:40px">
  <div style="text-align:center;margin-bottom:30px">
    <div style="font-size:56px;margin-bottom:10px">💬</div>
    <h1 style="color:#333;margin-bottom:8px">欢迎回来</h1>
    <p style="color:#999">登录后开始聊天</p>
  </div>
  <?php if ($msg): ?><div style="background:#fef2f2;border:1px solid #fee2e2;color:#dc2626;padding:12px;border-radius:8px;margin-bottom:20px;font-size:14px;text-align:center"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>
  <form method="post">
    <div class="form-group"><label>用户名</label><input type="text" name="username" required placeholder="请输入用户名" style="width:100%;padding:12px 16px;border:1px solid #ddd;border-radius:8px;font-size:14px"></div>
    <div class="form-group" style="position:relative">
        <label>密码</label>
        <input type="password" id="pwdInput" name="password" required placeholder="请输入密码" style="width:100%;padding:12px 16px;border:1px solid #ddd;border-radius:8px;font-size:14px;padding-right:48px">
        <button type="button" onclick="togglePwd()" style="position:absolute;right:12px;bottom:12px;background:none;border:none;cursor:pointer;font-size:18px">👁️</button>
    </div>
    <button type="submit" class="btn btn-green" style="width:100%;padding:14px;font-size:16px;border:none;background:#07c160;color:#fff;border-radius:8px;cursor:pointer;font-weight:600;margin-top:10px">登录</button>
  </form>
  <div style="text-align:center;margin-top:20px;color:#666;font-size:14px">
    还没有账号？<a href="register.php" style="color:#07c160;text-decoration:none;font-weight:600">立即注册</a>
  </div>
</div>
<script>
function togglePwd(){var i=document.getElementById('pwdInput');i.type=i.type==='password'?'text':'password';}
</script>
</body>
</html>
