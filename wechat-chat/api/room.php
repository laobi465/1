<?php
/**
 * API: 房间管理
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
header('Content-Type: application/json; charset=utf-8');

$action = $_GET['action'] ?? $_POST['action'] ?? '';
$db = Database::getInstance();

switch ($action) {
    case 'list':
        $page = intval($_GET['page'] ?? 1);
        $keyword = trim($_GET['keyword'] ?? '');
        $result = Chat::getRooms($page, 20, $keyword);
        Functions::json(0, 'ok', $result);
        break;
    case 'my':
        Auth::requireLogin();
        $rooms = Chat::getUserRooms(Auth::id());
        Functions::json(0, 'ok', $rooms);
        break;
    case 'detail':
        $room_id = intval($_GET['room_id'] ?? 0);
        $room = Chat::getRoom($room_id);
        if (!$room) Functions::json(1, '房间不存在');
        Functions::json(0, 'ok', $room);
        break;
    case 'members':
        $room_id = intval($_GET['room_id'] ?? 0);
        $members = Chat::getMembers($room_id);
        Functions::json(0, 'ok', $members);
        break;
    case 'create':
        Auth::requireLogin();
        $name = trim($_POST['name'] ?? '');
        $desc = trim($_POST['desc'] ?? '');
        $is_private = intval($_POST['is_private'] ?? 0);
        $password = trim($_POST['password'] ?? '');
        if (!$name) Functions::json(1, '请输入群聊名称');
        if ($is_private && !$password) Functions::json(1, '私密群聊必须设置密码');
        $room_id = Chat::createRoom($name, $desc, Auth::id(), $is_private, $password);
        Functions::json(0, '创建成功', ['room_id' => $room_id]);
        break;
    case 'join':
        Auth::requireLogin();
        $room_id = intval($_POST['room_id'] ?? 0);
        $password = trim($_POST['password'] ?? '');
        $result = Chat::joinRoom($room_id, Auth::id(), $password);
        Functions::json($result['ok'] ? 0 : 1, $result['msg']);
        break;
    case 'leave':
        Auth::requireLogin();
        $room_id = intval($_POST['room_id'] ?? 0);
        Chat::leaveRoom($room_id, Auth::id());
        Functions::json(0, '已退出群聊');
        break;
    default:
        Functions::json(1, '未知操作');
}
