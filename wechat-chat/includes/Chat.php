<?php
/**
 * 聊天业务逻辑类
 * 标识: [CHAT_SYSTEM_V1]
 */
class Chat {

    public static function createRoom($name, $desc = '', $owner_id = 0, $is_private = 0, $password = '', $max_members = 100) {
        $db = Database::getInstance();
        $room_id = $db->insert('rooms', [
            'name' => $name,
            'description' => $desc,
            'avatar' => Functions::generateAvatar($name),
            'owner_id' => $owner_id,
            'is_private' => $is_private,
            'password' => $password ? password_hash($password, PASSWORD_DEFAULT) : '',
            'max_members' => $max_members,
            'status' => 1
        ]);
        if ($owner_id > 0) {
            $db->insert('room_members', ['room_id' => $room_id, 'user_id' => $owner_id, 'nickname' => '']);
        }
        $user = $db->fetchOne('SELECT nickname FROM ' . $db->table('users') . ' WHERE id = ?', [$owner_id]);
        $nick = $user ? $user['nickname'] : '系统';
        self::addSystemMessage($room_id, "{$nick} 创建了群聊");
        return $room_id;
    }

    public static function getRooms($page = 1, $size = 20, $keyword = '') {
        $db = Database::getInstance();
        $where = ' WHERE r.status = 1 ';
        $params = [];
        if ($keyword) {
            $where .= ' AND (r.name LIKE ? OR r.description LIKE ?) ';
            $params[] = '%' . $keyword . '%';
            $params[] = '%' . $keyword . '%';
        }
        $total = $db->fetchOne("SELECT COUNT(*) as c FROM " . $db->table('rooms') . " r" . $where, $params)['c'];
        $offset = ($page - 1) * $size;
        $sql = "SELECT r.*, u.nickname as owner_name, 
                (SELECT COUNT(*) FROM " . $db->table('room_members') . " WHERE room_id = r.id) as member_count 
                FROM " . $db->table('rooms') . " r 
                LEFT JOIN " . $db->table('users') . " u ON u.id = r.owner_id 
                $where ORDER BY r.id DESC LIMIT $offset, $size";
        $rooms = $db->fetchAll($sql, $params);
        return ['total' => $total, 'list' => $rooms];
    }

    public static function getUserRooms($user_id) {
        $db = Database::getInstance();
        $sql = "SELECT r.*, rm.unread_count, 
                (SELECT COUNT(*) FROM " . $db->table('room_members') . " WHERE room_id = r.id) as member_count,
                (SELECT content FROM " . $db->table('messages') . " WHERE room_id = r.id ORDER BY id DESC LIMIT 1) as last_msg,
                (SELECT created_at FROM " . $db->table('messages') . " WHERE room_id = r.id ORDER BY id DESC LIMIT 1) as last_time
                FROM " . $db->table('room_members') . " rm 
                JOIN " . $db->table('rooms') . " r ON r.id = rm.room_id 
                WHERE rm.user_id = ? ORDER BY rm.id DESC";
        return $db->fetchAll($sql, [$user_id]);
    }

    public static function getRoom($room_id) {
        $db = Database::getInstance();
        return $db->fetchOne("SELECT r.*, u.nickname as owner_name, 
                (SELECT COUNT(*) FROM " . $db->table('room_members') . " WHERE room_id = r.id) as member_count 
                FROM " . $db->table('rooms') . " r 
                LEFT JOIN " . $db->table('users') . " u ON u.id = r.owner_id 
                WHERE r.id = ?", [$room_id]);
    }

    public static function joinRoom($room_id, $user_id, $password = '') {
        $db = Database::getInstance();
        $room = $db->fetchOne('SELECT * FROM ' . $db->table('rooms') . ' WHERE id = ?', [$room_id]);
        if (!$room) return ['ok' => false, 'msg' => '房间不存在'];
        if ($room['is_private'] && $room['password'] && !password_verify($password, $room['password'])) {
            return ['ok' => false, 'msg' => '房间密码错误'];
        }
        $existing = $db->fetchOne('SELECT id FROM ' . $db->table('room_members') . ' WHERE room_id = ? AND user_id = ?', [$room_id, $user_id]);
        if ($existing) return ['ok' => true, 'msg' => '已在房间中'];

        $member_count = $db->fetchOne('SELECT COUNT(*) as c FROM ' . $db->table('room_members') . ' WHERE room_id = ?', [$room_id])['c'];
        if ($member_count >= $room['max_members']) return ['ok' => false, 'msg' => '房间已满'];

        $db->insert('room_members', ['room_id' => $room_id, 'user_id' => $user_id]);

        $user = $db->fetchOne('SELECT nickname FROM ' . $db->table('users') . ' WHERE id = ?', [$user_id]);
        self::addSystemMessage($room_id, "{$user['nickname']} 加入了群聊");
        return ['ok' => true, 'msg' => '加入成功'];
    }

    public static function leaveRoom($room_id, $user_id) {
        $db = Database::getInstance();
        $db->delete('room_members', 'room_id = ? AND user_id = ?', [$room_id, $user_id]);
        $user = $db->fetchOne('SELECT nickname FROM ' . $db->table('users') . ' WHERE id = ?', [$user_id]);
        self::addSystemMessage($room_id, "{$user['nickname']} 退出了群聊");
        return true;
    }

    public static function sendMessage($room_id, $user_id, $type, $content, $file_url = '', $file_name = '', $file_size = 0) {
        $db = Database::getInstance();
        $id = $db->insert('messages', [
            'room_id' => $room_id,
            'user_id' => $user_id,
            'type' => $type,
            'content' => $content,
            'file_url' => $file_url,
            'file_name' => $file_name,
            'file_size' => $file_size,
            'is_system' => 0
        ]);
        $sql = "UPDATE " . $db->table('room_members') . " SET unread_count = unread_count + 1 WHERE room_id = ? AND user_id != ?";
        $db->query($sql, [$room_id, $user_id]);
        return $id;
    }

    public static function addSystemMessage($room_id, $content) {
        $db = Database::getInstance();
        return $db->insert('messages', [
            'room_id' => $room_id,
            'user_id' => 0,
            'type' => 'system',
            'content' => $content,
            'is_system' => 1
        ]);
    }

    public static function getMessages($room_id, $last_id = 0, $limit = 50) {
        $db = Database::getInstance();
        $where = 'WHERE m.room_id = ?';
        $params = [$room_id];
        if ($last_id > 0) {
            $where .= ' AND m.id > ?';
            $params[] = $last_id;
        }
        $sql = "SELECT m.*, u.nickname, u.avatar, u.id as user_id 
                FROM " . $db->table('messages') . " m 
                LEFT JOIN " . $db->table('users') . " u ON u.id = m.user_id 
                $where 
                ORDER BY m.id DESC LIMIT $limit";
        $messages = $db->fetchAll($sql, $params);
        return array_reverse($messages);
    }

    public static function getMembers($room_id) {
        $db = Database::getInstance();
        $sql = "SELECT rm.*, u.nickname, u.avatar, u.status 
                FROM " . $db->table('room_members') . " rm 
                JOIN " . $db->table('users') . " u ON u.id = rm.user_id 
                WHERE rm.room_id = ? ORDER BY rm.id";
        return $db->fetchAll($sql, [$room_id]);
    }

    public static function markRead($room_id, $user_id) {
        $db = Database::getInstance();
        $db->update('room_members', ['unread_count' => 0], 'room_id = ? AND user_id = ?', [$room_id, $user_id]);
        return true;
    }
}
