<?php
/**
 * 后台首页 / 仪表盘
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
if (!Auth::check() || !Auth::isAdmin()) { header('Location: login.php'); exit; }
$db = Database::getInstance();
$user_count = $db->fetchOne('SELECT COUNT(*) as c FROM ' . $db->table('users'))['c'];
$room_count = $db->fetchOne('SELECT COUNT(*) as c FROM ' . $db->table('rooms'))['c'];
$msg_count = $db->fetchOne('SELECT COUNT(*) as c FROM ' . $db->table('messages'))['c'];
$today_msg = $db->fetchOne('SELECT COUNT(*) as c FROM ' . $db->table('messages') . ' WHERE DATE(created_at) = CURDATE()')['c'];
$version = Config::get('system_version', 'v1.0.0');
?>
<?php include __DIR__ . '/_layout.php'; ?>
  <div class="admin-content">
    <h1 style="font-size:22px;margin-bottom:20px">仪表盘</h1>
    <div class="stat-grid">
      <div class="stat-card" style="background:linear-gradient(135deg,#667eea,#764ba2)">
        <div class="stat-label">用户总数</div>
        <div class="stat-value"><?php echo $user_count; ?></div>
        <div class="stat-icon">👥</div>
      </div>
      <div class="stat-card" style="background:linear-gradient(135deg,#07c160,#1aad19)">
        <div class="stat-label">群聊总数</div>
        <div class="stat-value"><?php echo $room_count; ?></div>
        <div class="stat-icon">💬</div>
      </div>
      <div class="stat-card" style="background:linear-gradient(135deg,#ff9966,#ff5e62)">
        <div class="stat-label">消息总数</div>
        <div class="stat-value"><?php echo $msg_count; ?></div>
        <div class="stat-icon">✉️</div>
      </div>
      <div class="stat-card" style="background:linear-gradient(135deg,#f093fb,#f5576c)">
        <div class="stat-label">今日消息</div>
        <div class="stat-value"><?php echo $today_msg; ?></div>
        <div class="stat-icon">📈</div>
      </div>
    </div>
    <div class="panel">
      <h2>系统信息</h2>
      <table class="info-table">
        <tr><td>系统版本</td><td><?php echo htmlspecialchars($version); ?></td></tr>
        <tr><td>PHP 版本</td><td><?php echo phpversion(); ?></td></tr>
        <tr><td>服务器时间</td><td><?php echo date('Y-m-d H:i:s'); ?></td></tr>
        <tr><td>服务器软件</td><td><?php echo $_SERVER['SERVER_SOFTWARE'] ?? 'Unknown'; ?></td></tr>
        <tr><td>数据库前缀</td><td><?php echo DB_PREFIX; ?></td></tr>
        <tr><td>系统名称</td><td><?php echo htmlspecialchars(Config::get('site_name','聊天系统')); ?></td></tr>
      </table>
    </div>
    <div class="panel">
      <h2>快捷操作</h2>
      <div class="quick-links">
        <a href="users.php" class="quick-link">👥 用户管理</a>
        <a href="rooms.php" class="quick-link">💬 群聊管理</a>
        <a href="settings.php" class="quick-link">⚙️ 系统设置</a>
        <a href="database.php" class="quick-link">🗄️ 数据库管理</a>
        <a href="upgrade.php" class="quick-link">🔄 系统升级</a>
      </div>
    </div>
  </div>
</div>
</body>
</html>
