<?php
/**
 * 数据库管理 - 清空/重置/备份/导入
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
if (!Auth::check() || !Auth::isAdmin()) { header('Location: login.php'); exit; }
$db = Database::getInstance();
$msg = ''; $msgType = '';
$backupDir = __DIR__ . '/../backup';
if (!is_dir($backupDir)) @mkdir($backupDir, 0755, true);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'backup') {
        $sql = '';
        $tables = ['users','rooms','room_members','messages','friends','sessions','config'];
        foreach ($tables as $t) {
            $tName = $db->table($t);
            $rows = $db->fetchAll("SELECT * FROM $tName");
            $sql .= "--\n-- 表: $tName\n--\n";
            $sql .= "DELETE FROM $tName;\n";
            foreach ($rows as $row) {
                $cols = array_keys($row);
                $vals = array_values($row);
                $escaped = array_map(function($v) use ($db) {
                    if ($v === null) return 'NULL';
                    return '"'.addslashes($v).'"';
                }, $vals);
                $sql .= "INSERT INTO $tName (".implode(',', $cols).") VALUES (".implode(',', $escaped).");\n";
            }
            $sql .= "\n";
        }
        $filename = 'backup_'.date('Ymd_His').'.sql';
        file_put_contents($backupDir . '/' . $filename, $sql);
        $msg = '备份成功，文件: ' . $filename; $msgType = 'success';
    }
    elseif ($action === 'download') {
        $file = trim($_POST['file'] ?? '');
        $path = $backupDir . '/' . basename($file);
        if (file_exists($path) && strpos($file, '.sql') !== false) {
            header('Content-Type: application/sql');
            header('Content-Disposition: attachment; filename='.$file);
            readfile($path); exit;
        }
    }
    elseif ($action === 'import') {
        if (isset($_FILES['sql_file']) && $_FILES['sql_file']['error'] === UPLOAD_ERR_OK) {
            $content = file_get_contents($_FILES['sql_file']['tmp_name']);
            $statements = array_filter(array_map('trim', explode(";\n", $content)));
            $count = 0;
            try {
                foreach ($statements as $stmt) {
                    if ($stmt && substr($stmt,0,2) !== '--') {
                        $db->exec($stmt);
                        $count++;
                    }
                }
                $msg = "导入成功，执行了 $count 条语句"; $msgType = 'success';
            } catch (Exception $e) {
                $msg = '导入失败: ' . $e->getMessage(); $msgType = 'error';
            }
        }
    }
    elseif ($action === 'reset_msgs') {
        if (empty($_POST['confirm']) || $_POST['confirm'] !== 'YES') { $msg='请输入 YES 确认'; $msgType='error'; }
        else {
            $db->exec('DELETE FROM '.$db->table('messages'));
            $db->exec('ALTER TABLE '.$db->table('messages').' AUTO_INCREMENT=1');
            $msg = '消息表已清空'; $msgType = 'success';
        }
    }
    elseif ($action === 'reset_all') {
        if (empty($_POST['confirm']) || $_POST['confirm'] !== 'YES') { $msg='请输入 YES 确认'; $msgType='error'; }
        else {
            $db->exec('DELETE FROM '.$db->table('messages'));
            $db->exec('DELETE FROM '.$db->table('room_members'));
            $db->exec('DELETE FROM '.$db->table('friends'));
            $db->exec('DELETE FROM '.$db->table('sessions'));
            $db->exec('DELETE FROM '.$db->table('rooms'));
            $db->exec('DELETE FROM '.$db->table('users').' WHERE is_admin=0');
            $msg = '已清空所有用户数据（保留管理员账号）'; $msgType = 'success';
        }
    }
    elseif ($action === 'delete_backup') {
        $file = basename($_POST['file'] ?? '');
        if (file_exists($backupDir . '/' . $file)) {
            unlink($backupDir . '/' . $file);
            $msg = '备份文件已删除'; $msgType = 'success';
        }
    }
}

$tables = [];
$result = $db->fetchAll('SHOW TABLES');
foreach ($result as $r) {
    $t = current($r);
    $count = $db->fetchOne("SELECT COUNT(*) as c FROM $t")['c'];
    $tables[] = ['name' => $t, 'count' => $count];
}

$backups = [];
if (is_dir($backupDir)) {
    $files = glob($backupDir . '/*.sql');
    rsort($files);
    foreach ($files as $f) {
        $backups[] = ['name' => basename($f), 'size' => filesize($f), 'time' => filemtime($f)];
    }
}
?>
<?php include __DIR__ . '/_layout.php'; ?>
  <div class="admin-content">
    <h1 style="font-size:22px;margin-bottom:20px">数据库管理</h1>
    <?php if ($msg): ?><div class="alert alert-<?php echo $msgType; ?>"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>

    <div class="panel">
      <h2>数据库状态</h2>
      <table class="data-table">
        <thead><tr><th>表名</th><th>记录数</th><th>状态</th></tr></thead>
        <tbody>
          <?php foreach ($tables as $t): ?>
          <tr><td><?php echo htmlspecialchars($t['name']); ?></td><td><?php echo $t['count']; ?></td><td><span class="badge badge-success">正常</span></td></tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>

    <div class="panel">
      <h2>数据库备份</h2>
      <p style="color:#666;margin-bottom:16px">备份当前数据库为 SQL 文件，可用于数据迁移或恢复。</p>
      <form method="post" style="margin-bottom:16px;display:inline-block">
        <input type="hidden" name="action" value="backup">
        <button type="submit" class="btn btn-success">💾 立即备份</button>
      </form>
      <form method="post" style="display:inline-block;margin-left:12px" onsubmit="return confirm('请选择 .sql 文件')" enctype="multipart/form-data">
        <input type="hidden" name="action" value="import">
        <input type="file" name="sql_file" accept=".sql" required style="vertical-align:middle">
        <button type="submit" class="btn btn-warning">📤 导入SQL文件</button>
      </form>
      <?php if (!empty($backups)): ?>
      <h3 style="margin-top:20px;margin-bottom:12px;font-size:15px">备份文件列表 (<?php echo count($backups); ?>)</h3>
      <table class="data-table">
        <thead><tr><th>文件名</th><th>大小</th><th>创建时间</th><th>操作</th></tr></thead>
        <tbody>
          <?php foreach ($backups as $b): ?>
          <tr>
            <td><?php echo htmlspecialchars($b['name']); ?></td>
            <td><?php echo round($b['size']/1024, 2); ?> KB</td>
            <td><?php echo date('Y-m-d H:i:s', $b['time']); ?></td>
            <td>
              <form method="post" style="display:inline;margin-right:6px">
                <input type="hidden" name="action" value="download">
                <input type="hidden" name="file" value="<?php echo htmlspecialchars($b['name']); ?>">
                <button class="btn btn-primary">下载</button>
              </form>
              <form method="post" style="display:inline" onsubmit="return confirm('确定删除？')">
                <input type="hidden" name="action" value="delete_backup">
                <input type="hidden" name="file" value="<?php echo htmlspecialchars($b['name']); ?>">
                <button class="btn btn-danger">删除</button>
              </form>
            </td>
          </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
      <?php else: ?>
      <p style="color:#999;margin-top:12px">暂无备份文件</p>
      <?php endif; ?>
    </div>

    <div class="panel" style="border:2px solid #fee2e2">
      <h2 style="color:#dc2626">⚠️ 危险操作</h2>
      <div style="background:#fef2f2;padding:16px;border-radius:8px;margin-bottom:16px">
        <p style="color:#92400e">以下操作不可逆，请谨慎执行！</p>
      </div>
      <div style="margin-bottom:16px">
        <form method="post" style="display:inline-block;margin-right:12px" onsubmit="return confirm('确认清空所有消息？')">
          <input type="hidden" name="action" value="reset_msgs">
          <label>输入 <b>YES</b> 确认:</label>
          <input type="text" name="confirm" required style="padding:6px;border:1px solid #ddd;border-radius:4px;width:80px;margin:0 8px">
          <button class="btn btn-danger">🗑️ 清空消息</button>
        </form>
      </div>
      <form method="post" onsubmit="return confirm('确认重置所有用户数据？(保留管理员账号)')">
        <input type="hidden" name="action" value="reset_all">
        <label>输入 <b>YES</b> 确认:</label>
        <input type="text" name="confirm" required style="padding:6px;border:1px solid #ddd;border-radius:4px;width:80px;margin:0 8px">
        <button class="btn btn-danger">⚠️ 重置所有用户数据</button>
      </form>
    </div>
  </div>
</div>
</body>
</html>
