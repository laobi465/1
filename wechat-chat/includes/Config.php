<?php
/**
 * 配置管理类
 * 标识: [CHAT_SYSTEM_V1]
 */
class Config {
    private static $cache = [];

    public static function get($key, $default = null) {
        if (isset(self::$cache[$key])) return self::$cache[$key];
        try {
            $db = Database::getInstance();
            $row = $db->fetchOne('SELECT config_value FROM ' . $db->table('config') . ' WHERE config_key = ?', [$key]);
            self::$cache[$key] = $row ? $row['config_value'] : $default;
            return self::$cache[$key];
        } catch (Exception $e) {
            return $default;
        }
    }

    public static function set($key, $value) {
        $db = Database::getInstance();
        $existing = $db->fetchOne('SELECT id FROM ' . $db->table('config') . ' WHERE config_key = ?', [$key]);
        if ($existing) {
            $db->update('config', ['config_value' => $value], 'config_key = ?', [$key]);
        } else {
            $db->insert('config', ['config_key' => $key, 'config_value' => $value]);
        }
        self::$cache[$key] = $value;
        return true;
    }

    public static function getAll() {
        $db = Database::getInstance();
        $rows = $db->fetchAll('SELECT config_key, config_value FROM ' . $db->table('config'));
        $result = [];
        foreach ($rows as $r) {
            $result[$r['config_key']] = $r['config_value'];
        }
        return $result;
    }

    public static function batchUpdate($data) {
        foreach ($data as $key => $value) {
            self::set($key, $value);
        }
        return true;
    }

    public static function clearCache() {
        self::$cache = [];
    }
}
