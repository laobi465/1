<?php
/**
 * 消息管理
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
if (!Auth::check() || !Auth::isAdmin()) { header('Location: login.php'); exit; }
$db = Database::getInstance();
$msg = ''; $msgType = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    if ($action === 'delete') {
        $id = intval($_POST['id']);
        $db->delete('messages','id=?',[$id]);
        $msg='删除成功'; $msgType='success';
    }
}

$page = max(1, intval($_GET['page'] ?? 1));
$pageSize = 30; $offset = ($page-1)*$pageSize;
$keyword = trim($_GET['k'] ?? '');
$room_id = intval($_GET['room_id'] ?? 0);
$where = 'WHERE 1=1'; $params = [];
if ($keyword) { $where .= ' AND m.content LIKE ? '; $params[] = '%'.$keyword.'%'; }
if ($room_id > 0) { $where .= ' AND m.room_id = ? '; $params[] = $room_id; }
$total = $db->fetchOne('SELECT COUNT(*) as c FROM '.$db->table('messages').' m '.$where,$params)['c'];
$msgs = $db->fetchAll('SELECT m.*, u.nickname, u.username, r.name as room_name FROM '.$db->table('messages').' m LEFT JOIN '.$db->table('users').' u ON u.id=m.user_id LEFT JOIN '.$db->table('rooms').' r ON r.id=m.room_id '.$where.' ORDER BY m.id DESC LIMIT '.$offset.','.$pageSize, $params);
$rooms = $db->fetchAll('SELECT id, name FROM '.$db->table('rooms').' ORDER BY id DESC LIMIT 100');
?>
<?php include __DIR__ . '/_layout.php'; ?>
  <div class="admin-content">
    <h1 style="font-size:22px;margin-bottom:20px">消息管理 (共 <?php echo $total; ?> 条)</h1>
    <?php if ($msg): ?><div class="alert alert-<?php echo $msgType; ?>"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>
    <div class="panel">
      <form method="get" style="margin-bottom:16px;display:flex;gap:12px;flex-wrap:wrap">
        <input type="text" name="k" placeholder="搜索消息内容" value="<?php echo htmlspecialchars($keyword); ?>" style="flex:1;padding:10px;border:1px solid #ddd;border-radius:6px">
        <select name="room_id" style="padding:10px;border:1px solid #ddd;border-radius:6px">
          <option value="0">全部群聊</option>
          <?php foreach ($rooms as $r): ?><option value="<?php echo $r['id']; ?>" <?php echo $room_id==$r['id']?'selected':''; ?>><?php echo htmlspecialchars($r['name']); ?></option><?php endforeach; ?>
        </select>
        <button class="btn btn-primary" type="submit">搜索</button>
      </form>
      <table class="data-table">
        <thead><tr><th>ID</th><th>房间</th><th>发送者</th><th>类型</th><th>内容</th><th>时间</th><th>操作</th></tr></thead>
        <tbody>
          <?php foreach ($msgs as $m): ?>
          <tr>
            <td><?php echo $m['id']; ?></td>
            <td><?php echo htmlspecialchars($m['room_name'] ?? '-'); ?></td>
            <td><?php echo $m['is_system']==1 ? '<span class="badge badge-warning">系统</span>' : htmlspecialchars($m['nickname'] ?? $m['username'] ?? '-'); ?></td>
            <td><span class="badge badge-success"><?php echo htmlspecialchars($m['type']); ?></span></td>
            <td style="max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><?php echo htmlspecialchars($m['content'] ?? ($m['file_name'] ? '[文件] '.$m['file_name'] : '')); ?></td>
            <td><?php echo $m['created_at']; ?></td>
            <td>
              <form method="post" style="display:inline" onsubmit="return confirm('确定删除吗？')">
                <input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?php echo $m['id']; ?>">
                <button class="btn btn-danger">删除</button>
              </form>
            </td>
          </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
      <?php if ($total > $pageSize): ?>
      <div class="pagination">
        <?php $totalPage = ceil($total / $pageSize);
        for ($i=1; $i<=$totalPage; $i++): ?>
          <?php if ($i===$page): ?><span class="current"><?php echo $i; ?></span>
          <?php else: ?>
            <a href="?page=<?php echo $i; echo $keyword?'&k='.urlencode($keyword):''; echo $room_id?'&room_id='.$room_id:''; ?>"><?php echo $i; ?></a>
          <?php endif; ?>
        <?php endfor; ?>
      </div>
      <?php endif; ?>
    </div>
  </div>
</div>
</body>
</html>
