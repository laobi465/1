<?php
/**
 * 注册页
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/bootstrap.php';
if (Auth::check()) { header('Location: index.php'); exit; }
$msg = ''; $msgType = '';
if ($_SERVER['REQUEST_METHOD']==='POST') {
    $username = trim($_POST['username'] ?? '');
    $nickname = trim($_POST['nickname'] ?? '');
    $password = trim($_POST['password'] ?? '');
    $password2 = trim($_POST['password2'] ?? '');
    if ($password !== $password2) { $msg = '两次密码不一致'; $msgType='error'; }
    else {
        $result = Auth::register($username, $password, $nickname);
        if ($result['ok']) { header('Location: index.php'); exit; }
        else { $msg = $result['msg']; $msgType='error'; }
    }
}
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>注册 - <?php echo htmlspecialchars(Config::get('site_name')); ?></title>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body style="background:linear-gradient(135deg,#07c160 0%,#1aad19 100%);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px">
<div style="background:#fff;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.3);max-width:420px;width:100%;padding:40px">
  <div style="text-align:center;margin-bottom:30px">
    <div style="font-size:56px;margin-bottom:10px">🎉</div>
    <h1 style="color:#333;margin-bottom:8px">创建账号</h1>
    <p style="color:#999">加入我们开始聊天</p>
  </div>
  <?php if ($msg): ?><div style="background:#fef2f2;border:1px solid #fee2e2;color:#dc2626;padding:12px;border-radius:8px;margin-bottom:20px;font-size:14px;text-align:center"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>
  <form method="post">
    <div class="form-group"><label>用户名</label><input type="text" name="username" required placeholder="请输入用户名（唯一）" style="width:100%;padding:12px 16px;border:1px solid #ddd;border-radius:8px;font-size:14px"></div>
    <div class="form-group"><label>昵称</label><input type="text" name="nickname" placeholder="请输入昵称（可选）" style="width:100%;padding:12px 16px;border:1px solid #ddd;border-radius:8px;font-size:14px"></div>
    <div class="form-group" style="position:relative">
        <label>密码</label>
        <input type="password" id="pwdInput" name="password" required minlength="6" placeholder="至少6位" style="width:100%;padding:12px 16px;border:1px solid #ddd;border-radius:8px;font-size:14px;padding-right:48px">
        <button type="button" onclick="togglePwd('pwdInput')" style="position:absolute;right:12px;bottom:12px;background:none;border:none;cursor:pointer;font-size:18px">👁️</button>
    </div>
    <div class="form-group" style="position:relative">
        <label>确认密码</label>
        <input type="password" id="pwd2Input" name="password2" required minlength="6" placeholder="再次输入密码" style="width:100%;padding:12px 16px;border:1px solid #ddd;border-radius:8px;font-size:14px;padding-right:48px">
        <button type="button" onclick="togglePwd('pwd2Input')" style="position:absolute;right:12px;bottom:12px;background:none;border:none;cursor:pointer;font-size:18px">👁️</button>
    </div>
    <button type="submit" class="btn btn-green" style="width:100%;padding:14px;font-size:16px;border:none;background:#07c160;color:#fff;border-radius:8px;cursor:pointer;font-weight:600;margin-top:10px">注册</button>
  </form>
  <div style="text-align:center;margin-top:20px;color:#666;font-size:14px">
    已有账号？<a href="login.php" style="color:#07c160;text-decoration:none;font-weight:600">立即登录</a>
  </div>
</div>
<script>function togglePwd(id){var i=document.getElementById(id);i.type=i.type==='password'?'text':'password';}</script>
</body>
</html>
