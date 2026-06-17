<?php
/**
 * 核心引导文件
 * 标识: [CHAT_SYSTEM_V1]
 */
error_reporting(E_ALL);
ini_set('display_errors', 1);
session_start();

$rootPath = dirname(__FILE__);
$configFile = $rootPath . '/config.php';
$lockFile = $rootPath . '/install/install.lock';

if (!file_exists($configFile) || !file_exists($lockFile)) {
    $current = $_SERVER['REQUEST_URI'];
    if (strpos($current, 'install') === false) {
        header('Location: install/index.php');
        exit;
    }
}

if (file_exists($configFile)) {
    require_once $configFile;
    date_default_timezone_set(TIMEZONE);
}

require_once $rootPath . '/includes/Database.php';
require_once $rootPath . '/includes/Functions.php';
require_once $rootPath . '/includes/Auth.php';
require_once $rootPath . '/includes/Chat.php';
require_once $rootPath . '/includes/Config.php';
