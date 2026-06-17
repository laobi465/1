<?php
/**
 * 后台公共布局
 * 标识: [CHAT_SYSTEM_V1]
 */
if (!isset($db)) $db = Database::getInstance();
$current_page = basename($_SERVER['PHP_SELF']);
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>后台管理系统 - <?php echo htmlspecialchars(Config::get('site_name')); ?></title>
<link rel="stylesheet" href="../assets/css/style.css">
<style>
.admin-body{background:#f5f7fa}
.admin-layout{display:flex;min-height:100vh}
.admin-sidebar{width:220px;background:#2e3238;color:#fff}
.admin-sidebar-header{padding:20px 16px;border-bottom:1px solid rgba(255,255,255,0.08);font-size:16px;font-weight:600}
.admin-nav{padding:8px 0}
.admin-nav a{display:flex;align-items:center;padding:12px 20px;color:rgba(255,255,255,0.7);text-decoration:none;transition:all .2s;font-size:14px}
.admin-nav a:hover{background:rgba(255,255,255,0.05);color:#fff}
.admin-nav a.active{background:#667eea;color:#fff}
.admin-nav a .icon{margin-right:10px;font-size:16px}
.admin-main{flex:1;display:flex;flex-direction:column}
.admin-topbar{background:#fff;padding:14px 24px;display:flex;justify-content:space-between;align-items:center;box-shadow:0 1px 4px rgba(0,0,0,0.05)}
.admin-topbar h1{font-size:18px}
.admin-topbar .user-area{display:flex;align-items:center;gap:12px}
.admin-content{flex:1;padding:24px}
.stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px;margin-bottom:24px}
.stat-card{background:linear-gradient(135deg,#667eea,#764ba2);color:#fff;padding:24px;border-radius:12px;position:relative;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,0.1)}
.stat-label{font-size:14px;opacity:.9;margin-bottom:8px}
.stat-value{font-size:36px;font-weight:700}
.stat-icon{position:absolute;right:16px;bottom:16px;font-size:48px;opacity:.3}
.panel{background:#fff;padding:24px;border-radius:12px;margin-bottom:20px;box-shadow:0 1px 4px rgba(0,0,0,0.05)}
.panel h2{font-size:16px;margin-bottom:16px;padding-bottom:12px;border-bottom:2px solid #667eea;display:inline-block}
.info-table{width:100%;border-collapse:collapse}
.info-table td{padding:10px 12px;border-bottom:1px solid #eee;font-size:14px}
.info-table td:first-child{color:#666;width:150px}
.data-table{width:100%;border-collapse:collapse}
.data-table th,.data-table td{padding:12px;text-align:left;border-bottom:1px solid #eee;font-size:14px}
.data-table th{background:#fafafa;font-weight:600;color:#555}
.data-table tr:hover{background:#fafafa}
.btn{padding:6px 14px;border:none;border-radius:6px;cursor:pointer;font-size:13px;transition:all .2s;display:inline-block;text-decoration:none}
.btn-primary{background:#667eea;color:#fff}
.btn-primary:hover{background:#5a6fd8}
.btn-danger{background:#ff4d4f;color:#fff}
.btn-danger:hover{background:#e83e3f}
.btn-success{background:#07c160;color:#fff}
.btn-warning{background:#ff9800;color:#fff}
.btn-gray{background:#f0f0f0;color:#333}
.quick-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}
.quick-link{padding:16px;background:#f7f7f7;border-radius:8px;text-decoration:none;color:#333;text-align:center;transition:all .2s;font-size:14px}
.quick-link:hover{background:#667eea;color:#fff;transform:translateY(-2px)}
.form-row{display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap}
.form-group{flex:1;min-width:200px}
.form-group label{display:block;margin-bottom:6px;font-size:13px;color:#555}
.form-group input,.form-group select,.form-group textarea{width:100%;padding:10px 12px;border:1px solid #ddd;border-radius:6px;font-size:14px;outline:none;transition:all .2s}
.form-group input:focus,.form-group select:focus,.form-group textarea:focus{border-color:#667eea}
.alert{padding:12px 16px;border-radius:8px;margin-bottom:16px;font-size:14px}
.alert-success{background:#f0fdf4;border:1px solid #bbf7d0;color:#15803d}
.alert-error{background:#fef2f2;border:1px solid #fee2e2;color:#dc2626}
.alert-info{background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8}
.badge{padding:2px 8px;border-radius:12px;font-size:12px;display:inline-block}
.badge-success{background:#dcfce7;color:#15803d}
.badge-danger{background:#fee2e2;color:#dc2626}
.badge-warning{background:#fef3c7;color:#92400e}
.pagination{margin-top:20px;display:flex;gap:8px;justify-content:center}
.pagination a,.pagination span{padding:8px 14px;background:#fff;border:1px solid #ddd;border-radius:6px;text-decoration:none;color:#555;font-size:13px}
.pagination .current{background:#667eea;color:#fff;border-color:#667eea}
</style>
</head>
<body class="admin-body">
<div class="admin-layout">
  <div class="admin-sidebar">
    <div class="admin-sidebar-header">💬 聊天系统管理</div>
    <nav class="admin-nav">
      <a href="index.php" class="<?php echo $current_page==='index.php'?'active':'' ?>"><span class="icon">📊</span>仪表盘</a>
      <a href="users.php" class="<?php echo $current_page==='users.php'?'active':'' ?>"><span class="icon">👥</span>用户管理</a>
      <a href="rooms.php" class="<?php echo $current_page==='rooms.php'?'active':'' ?>"><span class="icon">💬</span>群聊管理</a>
      <a href="messages.php" class="<?php echo $current_page==='messages.php'?'active':'' ?>"><span class="icon">✉️</span>消息管理</a>
      <a href="settings.php" class="<?php echo $current_page==='settings.php'?'active':'' ?>"><span class="icon">⚙️</span>系统设置</a>
      <a href="admin_account.php" class="<?php echo $current_page==='admin_account.php'?'active':'' ?>"><span class="icon">🔐</span>管理员资料</a>
      <a href="database.php" class="<?php echo $current_page==='database.php'?'active':'' ?>"><span class="icon">🗄️</span>数据库管理</a>
      <a href="upgrade.php" class="<?php echo $current_page==='upgrade.php'?'active':'' ?>"><span class="icon">🔄</span>系统升级</a>
      <a href="../index.php"><span class="icon">🏠</span>返回前台</a>
      <a href="logout.php" style="color:#ff4d4f"><span class="icon">🚪</span>退出登录</a>
    </nav>
  </div>
  <div class="admin-main">
    <div class="admin-topbar">
      <h1>后台管理系统</h1>
      <div class="user-area">
        <span>👤 <?php echo htmlspecialchars(Auth::user()['nickname'] ?? Auth::user()['username']); ?></span>
        <span style="color:#999;font-size:12px">版本 v<?php echo htmlspecialchars(Config::get('system_version','1.0.0')); ?></span>
      </div>
    </div>
