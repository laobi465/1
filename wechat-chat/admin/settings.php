<?php
/**
 * 系统设置
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
if (!Auth::check() || !Auth::isAdmin()) { header('Location: login.php'); exit; }
$db = Database::getInstance();
$msg = ''; $msgType = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    Config::set('site_name', trim($_POST['site_name'] ?? ''));
    Config::set('site_description', trim($_POST['site_description'] ?? ''));
    Config::set('register_open', intval($_POST['register_open'] ?? 1));
    Config::set('max_file_size', intval($_POST['max_file_size'] ?? 10));
    Config::set('upload_allowed', trim($_POST['upload_allowed'] ?? ''));
    Config::set('chat_poll_interval', intval($_POST['chat_poll_interval'] ?? 2000));
    Config::set('maintenance_mode', intval($_POST['maintenance_mode'] ?? 0));
    $msg = '设置已保存'; $msgType = 'success';
}

$settings = Config::getAll();
?>
<?php include __DIR__ . '/_layout.php'; ?>
  <div class="admin-content">
    <h1 style="font-size:22px;margin-bottom:20px">系统设置</h1>
    <?php if ($msg): ?><div class="alert alert-<?php echo $msgType; ?>"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>
    <div class="panel">
      <form method="post">
        <div class="form-group"><label>系统名称</label><input type="text" name="site_name" value="<?php echo htmlspecialchars($settings['site_name'] ?? ''); ?>"></div>
        <div class="form-group"><label>系统描述</label><textarea name="site_description" rows="3"><?php echo htmlspecialchars($settings['site_description'] ?? ''); ?></textarea></div>
        <div class="form-row">
          <div class="form-group"><label>开放注册</label>
            <select name="register_open"><option value="1" <?php echo ($settings['register_open']??1)==1?'selected':''; ?>>开启</option><option value="0" <?php echo ($settings['register_open']??1)==0?'selected':''; ?>>关闭</option></select>
          </div>
          <div class="form-group"><label>最大文件上传(MB)</label><input type="number" name="max_file_size" value="<?php echo htmlspecialchars($settings['max_file_size'] ?? 10); ?>"></div>
          <div class="form-group"><label>消息轮询间隔(毫秒)</label><input type="number" name="chat_poll_interval" value="<?php echo htmlspecialchars($settings['chat_poll_interval'] ?? 2000); ?>"></div>
          <div class="form-group"><label>维护模式</label>
            <select name="maintenance_mode"><option value="0" <?php echo ($settings['maintenance_mode']??0)==0?'selected':''; ?>>关闭</option><option value="1" <?php echo ($settings['maintenance_mode']??0)==1?'selected':''; ?>>开启</option></select>
          </div>
        </div>
        <div class="form-group"><label>允许上传的文件类型(逗号分隔)</label><input type="text" name="upload_allowed" value="<?php echo htmlspecialchars($settings['upload_allowed'] ?? 'jpg,jpeg,png,gif,mp3,mp4,txt,pdf,doc,docx,xls,xlsx,zip,rar'); ?>"></div>
        <button type="submit" class="btn btn-success">保存设置</button>
      </form>
    </div>
    <div class="panel">
      <h2>系统信息</h2>
      <table class="info-table">
        <tr><td>系统版本</td><td><?php echo htmlspecialchars($settings['system_version'] ?? 'v1.0.0'); ?></td></tr>
        <tr><td>PHP 版本</td><td><?php echo phpversion(); ?></td></tr>
        <tr><td>服务器时间</td><td><?php echo date('Y-m-d H:i:s'); ?></td></tr>
        <tr><td>时区设置</td><td><?php echo date_default_timezone_get(); ?></td></tr>
      </table>
    </div>
  </div>
</div>
</body>
</html>
