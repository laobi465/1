<?php
/**
 * 用户管理
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
if (!Auth::check() || !Auth::isAdmin()) { header('Location: login.php'); exit; }
$db = Database::getInstance();
$msg = ''; $msgType = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    if ($action === 'add') {
        $username = trim($_POST['username']);
        $nickname = trim($_POST['nickname']);
        $password = $_POST['password'];
        $is_admin = intval($_POST['is_admin'] ?? 0);
        if (!$username || !$password) { $msg='请填写必要信息'; $msgType='error'; }
        else {
            $exist = $db->fetchOne('SELECT id FROM '.$db->table('users').' WHERE username=?',[$username]);
            if ($exist) { $msg='用户名已存在'; $msgType='error'; }
            else {
                $db->insert('users',['username'=>$username,'nickname'=>$nickname?:'新用户','password'=>password_hash($password,PASSWORD_DEFAULT),'avatar'=>Functions::generateAvatar($nickname?:'新用户'),'signature'=>'这个人很懒，什么也没写','is_admin'=>$is_admin,'status'=>1]);
                $msg='用户添加成功'; $msgType='success';
            }
        }
    } elseif ($action === 'update') {
        $id = intval($_POST['id']);
        $data = ['nickname'=>trim($_POST['nickname']),'is_admin'=>intval($_POST['is_admin'] ?? 0),'status'=>intval($_POST['status'] ?? 1)];
        if (!empty($_POST['password'])) $data['password'] = password_hash($_POST['password'], PASSWORD_DEFAULT);
        $db->update('users', $data, 'id=?', [$id]);
        $msg='用户更新成功'; $msgType='success';
    } elseif ($action === 'delete') {
        $id = intval($_POST['id']);
        if ($id === Auth::id()) { $msg='不能删除自己'; $msgType='error'; }
        else {
            $db->delete('users','id=?',[$id]);
            $db->delete('room_members','user_id=?',[$id]);
            $db->delete('friends','user_id=? OR friend_id=?',[$id,$id]);
            $msg='用户删除成功'; $msgType='success';
        }
    }
}

$page = max(1, intval($_GET['page'] ?? 1));
$pageSize = 20;
$offset = ($page - 1) * $pageSize;
$keyword = trim($_GET['k'] ?? '');
$where = ''; $params = [];
if ($keyword) { $where = ' WHERE username LIKE ? OR nickname LIKE ? '; $params = ['%'.$keyword.'%','%'.$keyword.'%']; }
$total = $db->fetchOne('SELECT COUNT(*) as c FROM '.$db->table('users').$where,$params)['c'];
$users = $db->fetchAll('SELECT * FROM '.$db->table('users').$where.' ORDER BY id DESC LIMIT '.$offset.','.$pageSize, $params);
?>
<?php include __DIR__ . '/_layout.php'; ?>
  <div class="admin-content">
    <h1 style="font-size:22px;margin-bottom:20px">用户管理 (共 <?php echo $total; ?> 人)</h1>
    <?php if ($msg): ?><div class="alert alert-<?php echo $msgType; ?>"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>

    <div class="panel">
      <form method="get" style="margin-bottom:16px;display:flex;gap:12px">
        <input type="text" name="k" placeholder="搜索用户名或昵称" value="<?php echo htmlspecialchars($keyword); ?>" style="flex:1;padding:10px;border:1px solid #ddd;border-radius:6px">
        <button class="btn btn-primary" type="submit">搜索</button>
      </form>
      <div style="margin-bottom:16px">
        <button class="btn btn-success" onclick="document.getElementById('addForm').style.display='block'">+ 添加用户</button>
      </div>
      <div id="addForm" style="display:none;background:#f7f7f7;padding:20px;border-radius:8px;margin-bottom:20px">
        <form method="post">
          <input type="hidden" name="action" value="add">
          <div class="form-row">
            <div class="form-group"><label>用户名</label><input type="text" name="username" required></div>
            <div class="form-group"><label>昵称</label><input type="text" name="nickname"></div>
            <div class="form-group"><label>初始密码</label><input type="text" name="password" required></div>
            <div class="form-group"><label>类型</label>
              <select name="is_admin">
                <option value="0">普通用户</option>
                <option value="1">管理员</option>
              </select>
            </div>
          </div>
          <button type="submit" class="btn btn-success">添加</button>
          <button type="button" class="btn btn-gray" onclick="document.getElementById('addForm').style.display='none'">取消</button>
        </form>
      </div>
      <table class="data-table">
        <thead><tr><th>ID</th><th>头像</th><th>用户名</th><th>昵称</th><th>类型</th><th>状态</th><th>注册时间</th><th>操作</th></tr></thead>
        <tbody>
          <?php foreach ($users as $u): ?>
          <tr>
            <td><?php echo $u['id']; ?></td>
            <td><img src="<?php echo htmlspecialchars($u['avatar']); ?>" style="width:32px;height:32px;border-radius:6px"></td>
            <td><?php echo htmlspecialchars($u['username']); ?></td>
            <td><?php echo htmlspecialchars($u['nickname']); ?></td>
            <td><?php echo $u['is_admin'] ? '<span class="badge badge-warning">管理员</span>' : '普通用户'; ?></td>
            <td><?php echo $u['status']==1 ? '<span class="badge badge-success">正常</span>' : '<span class="badge badge-danger">禁用</span>'; ?></td>
            <td><?php echo $u['created_at']; ?></td>
            <td>
              <button class="btn btn-primary" onclick="editUser(<?php echo $u['id']; ?>,'<?php echo htmlspecialchars($u['nickname'],ENT_QUOTES); ?>',<?php echo $u['is_admin']; ?>,<?php echo $u['status']; ?>)">编辑</button>
              <?php if ($u['id'] !== Auth::id()): ?>
              <form method="post" style="display:inline" onsubmit="return confirm('确定要删除此用户吗？')">
                <input type="hidden" name="action" value="delete">
                <input type="hidden" name="id" value="<?php echo $u['id']; ?>">
                <button class="btn btn-danger">删除</button>
              </form>
              <?php endif; ?>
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
            <a href="?page=<?php echo $i; if ($keyword) echo '&k='.urlencode($keyword); ?>"><?php echo $i; ?></a>
          <?php endif; ?>
        <?php endfor; ?>
      </div>
      <?php endif; ?>
    </div>
  </div>
</div>
<script>
function editUser(id,nick,isAdmin,status){
  const form = document.getElementById('editForm'+id);
  if(form){form.style.display=form.style.display==='block'?'none':'block';return;}
  const div = document.createElement('div');
  div.id='editForm'+id;
  div.style.cssText='background:#fff7ed;padding:16px;border:2px solid #fed7aa;border-radius:8px;margin:8px 0';
  div.innerHTML='<form method="post"><input type="hidden" name="action" value="update"><input type="hidden" name="id" value="'+id+'"><div class="form-row"><div class="form-group"><label>昵称</label><input type="text" name="nickname" value="'+nick+'"></div><div class="form-group"><label>密码</label><input type="text" name="password" placeholder="留空则不修改"></div><div class="form-group"><label>类型</label><select name="is_admin"><option value="0"'+(isAdmin==0?' selected':'')+'>普通用户</option><option value="1"'+(isAdmin==1?' selected':'')+'>管理员</option></select></div><div class="form-group"><label>状态</label><select name="status"><option value="1"'+(status==1?' selected':'')+'>正常</option><option value="0"'+(status==0?' selected':'')+'>禁用</option></select></div></div><button type="submit" class="btn btn-success">保存</button><button type="button" class="btn btn-gray" onclick="this.closest(\'div[id^=editForm]\').style.display=\'none\'">取消</button></form>';
  event.target.closest('tr').insertAdjacentElement('afterend', div);
}
</script>
</body>
</html>
