<?php
/**
 * 用户认证类
 * 标识: [CHAT_SYSTEM_V1]
 */
class Auth {

    public static function check() {
        return isset($_SESSION['user_id']) && !empty($_SESSION['user_id']);
    }

    public static function isAdmin() {
        return self::check() && !empty($_SESSION['is_admin']);
    }

    public static function user() {
        if (!self::check()) return null;
        $db = Database::getInstance();
        return $db->fetchOne('SELECT id, username, nickname, avatar, signature, gender, email, is_admin, status, created_at FROM ' . $db->table('users') . ' WHERE id = ?', [$_SESSION['user_id']]);
    }

    public static function id() {
        return self::check() ? $_SESSION['user_id'] : 0;
    }

    public static function login($username, $password) {
        $db = Database::getInstance();
        $user = $db->fetchOne('SELECT * FROM ' . $db->table('users') . ' WHERE username = ? OR email = ?', [$username, $username]);
        if (!$user) return ['ok' => false, 'msg' => '用户不存在'];
        if ($user['status'] != 1) return ['ok' => false, 'msg' => '账号已被禁用'];
        if (!password_verify($password, $user['password'])) return ['ok' => false, 'msg' => '密码错误'];

        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        $_SESSION['nickname'] = $user['nickname'];
        $_SESSION['is_admin'] = $user['is_admin'];

        $db->update('users', [
            'last_login_at' => date('Y-m-d H:i:s'),
            'last_login_ip' => Functions::getClientIp()
        ], 'id = ?', [$user['id']]);

        return ['ok' => true, 'msg' => '登录成功', 'user' => ['id' => $user['id'], 'nickname' => $user['nickname'], 'is_admin' => $user['is_admin']]];
    }

    public static function logout() {
        $_SESSION = [];
        session_destroy();
        return true;
    }

    public static function register($username, $password, $nickname = '', $email = '') {
        $db = Database::getInstance();
        $existing = $db->fetchOne('SELECT id FROM ' . $db->table('users') . ' WHERE username = ?', [$username]);
        if ($existing) return ['ok' => false, 'msg' => '用户名已被占用'];
        if (strlen($username) < 3) return ['ok' => false, 'msg' => '用户名长度至少3位'];
        if (strlen($password) < 6) return ['ok' => false, 'msg' => '密码长度至少6位'];

        $id = $db->insert('users', [
            'username' => $username,
            'password' => password_hash($password, PASSWORD_DEFAULT),
            'nickname' => $nickname ?: $username,
            'email' => $email,
            'avatar' => Functions::generateAvatar($nickname ?: $username),
            'signature' => '这个人很懒，什么也没写',
            'is_admin' => 0,
            'status' => 1
        ]);

        $_SESSION['user_id'] = $id;
        $_SESSION['username'] = $username;
        $_SESSION['nickname'] = $nickname ?: $username;
        $_SESSION['is_admin'] = 0;

        return ['ok' => true, 'msg' => '注册成功', 'user_id' => $id];
    }

    public static function requireLogin() {
        if (!self::check()) {
            $isAjax = (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && $_SERVER['HTTP_X_REQUESTED_WITH'] === 'XMLHttpRequest')
                || (isset($_SERVER['CONTENT_TYPE']) && strpos($_SERVER['CONTENT_TYPE'], 'application/json') !== false)
                || (isset($_GET['action']) || isset($_POST['action']));
            if ($isAjax) {
                Functions::json(401, '请先登录');
            }
            Functions::redirect('login.php');
        }
    }

    public static function requireAdmin() {
        if (!self::check()) Functions::redirect('login.php');
        if (!self::isAdmin()) {
            echo '无权限访问';
            exit;
        }
    }
}
