<?php
/**
 * 群聊管理
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
if (!Auth::check() || !Auth::isAdmin()) { header('Location: login.php'); exit; }
$db = Database::getInstance();
$msg = ''; $msgType = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    if ($action === 'add') {
        $name = trim($_POST['name']); $desc = trim($_POST['desc'] ?? '');
        if (!$name) { $msg='请输入名称'; $msgType='error'; }
        else {
            $db->insert('rooms',['name'=>$name,'description'=>$desc,'avatar'=>Functions::generateAvatar($name),'owner_id'=>Auth::id(),'max_members'=>intval($_POST['max_members']??100),'is_private'=>intval($_POST['is_private']??0),'password'=>'','status'=>1]);
            $msg='群聊创建成功'; $msgType='success';
        }
    } elseif ($action === 'update') {
        $id = intval($_POST['id']);
        $db->update('rooms',['name'=>trim($_POST['name']),'description'=>trim($_POST['desc']??''),'max_members'=>intval($_POST['max_members']??100),'status'=>intval($_POST['status']??1)],'id=?',[$id]);
        $msg='更新成功'; $msgType='success';
    } elseif ($action === 'delete') {
        $id = intval($_POST['id']);
        $db->delete('rooms','id=?',[$id]);
        $db->delete('room_members','room_id=?',[$id]);
        $db->delete('messages','room_id=?',[$id]);
        $msg='删除成功'; $msgType='success';
    }
}

$page = max(1, intval($_GET['page'] ?? 1));
$pageSize = 20; $offset = ($page-1)*$pageSize;
$keyword = trim($_GET['k'] ?? '');
$where = ''; $params = [];
if ($keyword) { $where = ' WHERE name LIKE ? OR description LIKE ? '; $params = ['%'.$keyword.'%','%'.$keyword.'%']; }
$total = $db->fetchOne('SELECT COUNT(*) as c FROM '.$db->table('rooms').$where,$params)['c'];
$rooms = $db->fetchAll('SELECT r.*, (SELECT COUNT(*) FROM '.$db->table('room_members').' WHERE room_id=r.id) as mc FROM '.$db->table('rooms').' r '.$where.' ORDER BY id DESC LIMIT '.$offset.','.$pageSize, $params);
?>
<?php include __DIR__ . '/_layout.php'; ?>
  <div class="admin-content">
    <h1 style="font-size:22px;margin-bottom:20px">群聊管理 (共 <?php echo $total; ?> 个)</h1>
    <?php if ($msg): ?><div class="alert alert-<?php echo $msgType; ?>"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>
    <div class="panel">
      <form method="get" style="margin-bottom:16px;display:flex;gap:12px">
        <input type="text" name="k" placeholder="搜索名称或描述" value="<?php echo htmlspecialchars($keyword); ?>" style="flex:1;padding:10px;border:1px solid #ddd;border-radius:6px">
        <button class="btn btn-primary" type="submit">搜索</button>
      </form>
      <div style="margin-bottom:16px">
        <button class="btn btn-success" onclick="document.getElementById('addForm').style.display='block'">+ 创建群聊</button>
      </div>
      <div id="addForm" style="display:none;background:#f7f7f7;padding:20px;border-radius:8px;margin-bottom:20px">
        <form method="post">
          <input type="hidden" name="action" value="add">
          <div class="form-row">
            <div class="form-group"><label>群聊名称</label><input type="text" name="name" required></div>
            <div class="form-group"><label>最大人数</label><input type="number" name="max_members" value="100"></div>
            <div class="form-group"><label>私密</label><select name="is_private"><option value="0">公开</option><option value="1">私密</option></select></div>
          </div>
          <div class="form-group"><label>描述</label><input type="text" name="desc"></div>
          <button type="submit" class="btn btn-success">创建</button>
          <button type="button" class="btn btn-gray" onclick="document.getElementById('addForm').style.display='none'">取消</button>
        </form>
      </div>
      <table class="data-table">
        <thead><tr><th>ID</th><th>头像</th><th>名称</th><th>描述</th><th>成员</th><th>最大</th><th>状态</th><th>创建时间</th><th>操作</th></tr></thead>
        <tbody>
          <?php foreach ($rooms as $r): ?>
          <tr>
            <td><?php echo $r['id']; ?></td>
            <td><img src="<?php echo htmlspecialchars($r['avatar']); ?>" style="width:32px;height:32px;border-radius:6px"></td>
            <td><?php echo htmlspecialchars($r['name']); ?></td>
            <td><?php echo htmlspecialchars($r['description'] ?? '-'); ?></td>
            <td><?php echo $r['mc']; ?></td>
            <td><?php echo $r['max_members']; ?></td>
            <td><?php echo $r['status']==1 ? '<span class="badge badge-success">正常</span>' : '<span class="badge badge-danger">禁用</span>'; ?></td>
            <td><?php echo $r['created_at']; ?></td>
            <td>
              <button class="btn btn-primary" onclick="editRoom(<?php echo $r['id']; ?>,'<?php echo htmlspecialchars($r['name'],ENT_QUOTES); ?>','<?php echo htmlspecialchars($r['description'],ENT_QUOTES); ?>',<?php echo $r['max_members']; ?>,<?php echo $r['status']; ?>)">编辑</button>
              <form method="post" style="display:inline" onsubmit="return confirm('确定删除？相关消息也会被删除')">
                <input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?php echo $r['id']; ?>">
                <button class="btn btn-danger">删除</button>
              </form>
            </td>
          </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
<script>
function editRoom(id,name,desc,max,status){
  let div = document.getElementById('editRoom'+id);
  if(div){div.style.display=div.style.display==='block'?'none':'block';return;}
  div = document.createElement('div');
  div.id='editRoom'+id;
  div.style.cssText='background:#fff7ed;padding:16px;border:2px solid #fed7aa;border-radius:8px;margin:8px 0';
  div.innerHTML='<form method="post"><input type="hidden" name="action" value="update"><input type="hidden" name="id" value="'+id+'"><div class="form-row"><div class="form-group"><label>名称</label><input type="text" name="name" value="'+name+'"></div><div class="form-group"><label>最大人数</label><input type="number" name="max_members" value="'+max+'"></div><div class="form-group"><label>状态</label><select name="status"><option value="1"'+(status==1?' selected':'')+'>正常</option><option value="0"'+(status==0?' selected':'')+'>禁用</option></select></div></div><div class="form-group"><label>描述</label><input type="text" name="desc" value="'+(desc||'')+'"></div><button type="submit" class="btn btn-success">保存</button><button type="button" class="btn btn-gray" onclick="document.getElementById(\'editRoom'+id+'\').style.display=\'none\'">取消</button></form>';
  event.target.closest('tr').insertAdjacentElement('afterend', div);
}
</script>
</body>
</html>
