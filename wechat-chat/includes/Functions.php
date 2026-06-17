<?php
/**
 * 工具函数集合
 * 标识: [CHAT_SYSTEM_V1]
 */
class Functions {

    public static function e($str) { return htmlspecialchars($str ?? '', ENT_QUOTES, 'UTF-8'); }

    public static function json($code, $msg = '', $data = null) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['code' => $code, 'msg' => $msg, 'data' => $data], JSON_UNESCAPED_UNICODE);
        exit;
    }

    public static function redirect($url) {
        header('Location: ' . $url);
        exit;
    }

    public static function generateToken($length = 32) {
        return bin2hex(random_bytes($length / 2));
    }

    public static function generateAvatar($name, $size = 100) {
        $colors = ['#07c160','#1989fa','#ff6b6b','#f37b1d','#9c27b0','#00bcd4','#ff5722','#607d8b','#4caf50','#795548','#3f51b5','#f44336'];
        $color = $colors[abs(crc32($name)) % count($colors)];
        $text = mb_substr($name, 0, 1, 'UTF-8');
        $svg = '<svg xmlns="http://www.w3.org/2000/svg" width="'.$size.'" height="'.$size.'"><rect width="100%" height="100%" fill="'.$color.'"/><text x="50%" y="50%" font-family="sans-serif" font-size="'.($size*0.45).'" fill="#fff" text-anchor="middle" dominant-baseline="central">'.$text.'</text></svg>';
        return 'data:image/svg+xml;base64,' . base64_encode($svg);
    }

    public static function formatTime($time) {
        $t = is_string($time) ? strtotime($time) : $time;
        $now = time();
        $diff = $now - $t;
        if ($diff < 60) return '刚刚';
        if ($diff < 3600) return floor($diff / 60) . '分钟前';
        if ($diff < 86400) return floor($diff / 3600) . '小时前';
        if ($diff < 172800) return '昨天 ' . date('H:i', $t);
        if (date('Y') === date('Y', $t)) return date('m-d H:i', $t);
        return date('Y-m-d H:i', $t);
    }

    public static function formatSize($bytes) {
        if ($bytes < 1024) return $bytes . ' B';
        if ($bytes < 1048576) return round($bytes / 1024, 2) . ' KB';
        if ($bytes < 1073741824) return round($bytes / 1048576, 2) . ' MB';
        return round($bytes / 1073741824, 2) . ' GB';
    }

    public static function getClientIp() {
        $ip = '';
        if (isset($_SERVER['HTTP_X_FORWARDED_FOR'])) $ip = $_SERVER['HTTP_X_FORWARDED_FOR'];
        elseif (isset($_SERVER['REMOTE_ADDR'])) $ip = $_SERVER['REMOTE_ADDR'];
        return $ip;
    }

    public static function sanitizeFilename($name) {
        return preg_replace('/[^\p{L}\p{N}_.-]/u', '', $name);
    }

    public static function uploadFile($field, $dir = 'uploads', $maxSize = 10485760) {
        if (!isset($_FILES[$field]) || $_FILES[$field]['error'] !== UPLOAD_ERR_OK) {
            return ['ok' => false, 'msg' => '文件上传失败'];
        }
        $file = $_FILES[$field];
        if ($file['size'] > $maxSize) {
            return ['ok' => false, 'msg' => '文件过大'];
        }
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowed = explode(',', Config::get('upload_allowed', 'jpg,jpeg,png,gif,mp3,mp4,txt,pdf'));
        if (!in_array($ext, $allowed)) {
            return ['ok' => false, 'msg' => '不支持的文件类型'];
        }
        $root = dirname(__DIR__);
        if (!is_dir($root . '/' . $dir)) {
            mkdir($root . '/' . $dir, 0755, true);
        }
        $newName = date('YmdHis') . '_' . self::generateToken(8) . '.' . $ext;
        $relPath = $dir . '/' . date('Ymd') . '/';
        if (!is_dir($root . '/' . $relPath)) {
            mkdir($root . '/' . $relPath, 0755, true);
        }
        $fullPath = $root . '/' . $relPath . $newName;
        if (move_uploaded_file($file['tmp_name'], $fullPath)) {
            return ['ok' => true, 'url' => $relPath . $newName, 'name' => $file['name'], 'size' => $file['size']];
        }
        return ['ok' => false, 'msg' => '保存失败'];
    }
}
