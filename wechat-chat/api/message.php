<?php
/**
 * API: 消息管理
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
header('Content-Type: application/json; charset=utf-8');

$action = $_GET['action'] ?? $_POST['action'] ?? '';
$db = Database::getInstance();

switch ($action) {
    case 'list':
        Auth::requireLogin();
        $room_id = intval($_GET['room_id'] ?? 0);
        $last_id = intval($_GET['last_id'] ?? 0);
        $member = $db->fetchOne('SELECT id FROM ' . $db->table('room_members') . ' WHERE room_id = ? AND user_id = ?', [$room_id, Auth::id()]);
        $messages = Chat::getMessages($room_id, $last_id, 100);
        if ($member) Chat::markRead($room_id, Auth::id());
        Functions::json(0, 'ok', $messages);
        break;
    case 'send':
        Auth::requireLogin();
        $room_id = intval($_POST['room_id'] ?? 0);
        $type = trim($_POST['type'] ?? 'text');
        $content = trim($_POST['content'] ?? '');
        if (!$room_id) Functions::json(1, '房间错误');
        if (!$content && $type === 'text') Functions::json(1, '消息内容不能为空');
        $member = $db->fetchOne('SELECT id FROM ' . $db->table('room_members') . ' WHERE room_id = ? AND user_id = ?', [$room_id, Auth::id()]);
        if (!$member) Functions::json(1, '请先加入群聊');
        $msg_id = Chat::sendMessage($room_id, Auth::id(), $type, $content);
        Functions::json(0, '发送成功', ['msg_id' => $msg_id]);
        break;
    case 'upload':
        Auth::requireLogin();
        $room_id = intval($_POST['room_id'] ?? 0);
        $type = trim($_POST['type'] ?? 'file');
        if (!$room_id) Functions::json(1, '房间错误');
        $member = $db->fetchOne('SELECT id FROM ' . $db->table('room_members') . ' WHERE room_id = ? AND user_id = ?', [$room_id, Auth::id()]);
        if (!$member) Functions::json(1, '请先加入群聊');
        if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) Functions::json(1, '文件上传失败');
        $up = Functions::uploadFile('file', 'uploads/' . date('Ym'));
        if (!$up['ok']) Functions::json(1, $up['msg']);
        $file_url = $up['url'];
        $file_name = $_FILES['file']['name'];
        $file_size = $_FILES['file']['size'];
        if ($type === 'image' && !in_array(strtolower(pathinfo($file_name, PATHINFO_EXTENSION)), ['jpg','jpeg','png','gif','webp','bmp'])) {
            $type = 'file';
        }
        $msg_id = Chat::sendMessage($room_id, Auth::id(), $type, '', $file_url, $file_name, $file_size);
        Functions::json(0, '上传成功', ['msg_id' => $msg_id, 'file_url' => $file_url]);
        break;
    default:
        Functions::json(1, '未知操作');
}
