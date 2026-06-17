<?php
/**
 * 数据库类 - PDO
 * 标识: [CHAT_SYSTEM_V1]
 */
class Database {
    private static $instance = null;
    private $pdo;
    private $prefix;

    public function __construct() {
        $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        $this->prefix = DB_PREFIX;
        try {
            $this->pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
            ]);
        } catch (PDOException $e) {
            die('数据库连接失败: ' . $e->getMessage());
        }
    }

    public static function getInstance() {
        if (self::$instance === null) self::$instance = new self();
        return self::$instance;
    }

    public function getConnection() { return $this->pdo; }
    public function getPrefix() { return $this->prefix; }

    public function table($table) { return $this->prefix . $table; }

    public function query($sql, $params = []) {
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt;
    }

    public function fetchAll($sql, $params = []) {
        return $this->query($sql, $params)->fetchAll();
    }

    public function fetchOne($sql, $params = []) {
        return $this->query($sql, $params)->fetch();
    }

    public function insert($table, $data) {
        $fields = array_keys($data);
        $placeholders = array_map(function($f) { return ':' . $f; }, $fields);
        $sql = 'INSERT INTO ' . $this->table($table) . ' (' . implode(',', $fields) . ') VALUES (' . implode(',', $placeholders) . ')';
        $params = [];
        foreach ($data as $k => $v) $params[':' . $k] = $v;
        $this->query($sql, $params);
        return $this->pdo->lastInsertId();
    }

    public function update($table, $data, $where, $whereParams = []) {
        $set = [];
        $params = [];
        foreach ($data as $k => $v) {
            $set[] = $k . ' = :set_' . $k;
            $params[':set_' . $k] = $v;
        }
        $params = array_merge($params, $whereParams);
        $sql = 'UPDATE ' . $this->table($table) . ' SET ' . implode(',', $set) . ' WHERE ' . $where;
        return $this->query($sql, $params)->rowCount();
    }

    public function delete($table, $where, $params = []) {
        $sql = 'DELETE FROM ' . $this->table($table) . ' WHERE ' . $where;
        return $this->query($sql, $params)->rowCount();
    }

    public function exec($sql) { return $this->pdo->exec($sql); }
}
