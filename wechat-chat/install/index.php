<?php
/**
 * 安装程序 - 仿微信H5实时聊天系统
 * 标识: [CHAT_SYSTEM_V1]
 */
error_reporting(E_ALL);
ini_set('display_errors', 1);
session_start();

$rootPath = dirname(__DIR__);
$configFile = $rootPath . '/config.php';
$lockFile = $rootPath . '/install/install.lock';
$step = isset($_GET['step']) ? (int)$_GET['step'] : 1;

if (file_exists($lockFile)) {
    header('Location: ../index.php');
    exit;
}

$error = '';
$success = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = isset($_POST['action']) ? $_POST['action'] : '';

    if ($action === 'check_env') {
        $step = 2;
    } elseif ($action === 'install_db') {
        $dbHost = trim($_POST['db_host'] ?? '');
        $dbPort = trim($_POST['db_port'] ?? '3306');
        $dbName = trim($_POST['db_name'] ?? '');
        $dbUser = trim($_POST['db_user'] ?? '');
        $dbPass = trim($_POST['db_pass'] ?? '');
        $dbPrefix = trim($_POST['db_prefix'] ?? 'wc_');

        $adminUser = trim($_POST['admin_user'] ?? '');
        $adminPass = trim($_POST['admin_pass'] ?? '');
        $adminPass2 = trim($_POST['admin_pass2'] ?? '');
        $adminNick = trim($_POST['admin_nick'] ?? '管理员');

        if ($adminPass !== $adminPass2) {
            $error = '两次输入的管理员密码不一致';
        } elseif (strlen($adminPass) < 6) {
            $error = '管理员密码长度至少6位';
        } else {
            try {
                $dsn = "mysql:host={$dbHost};port={$dbPort};charset=utf8mb4";
                $pdo = new PDO($dsn, $dbUser, $dbPass, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

                $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                $pdo->exec("USE `{$dbName}`");

                $sqlFile = __DIR__ . '/install.sql';
                if (file_exists($sqlFile)) {
                    $sql = file_get_contents($sqlFile);
                    $sql = preg_replace('/`wc_/', "`{$dbPrefix}", $sql);
                    $statements = array_filter(array_map('trim', explode(';', $sql)));
                    foreach ($statements as $stmt) {
                        if (!empty($stmt)) {
                            $pdo->exec($stmt);
                        }
                    }
                }

                $adminPassHash = password_hash($adminPass, PASSWORD_DEFAULT);
                $stmt = $pdo->prepare("INSERT INTO `{$dbPrefix}users` (username, password, nickname, is_admin, status) VALUES (?, ?, ?, 1, 1)");
                $stmt->execute([$adminUser, $adminPassHash, $adminNick]);

                $configContent = "<?php\n/**\n * 系统配置文件\n * 标识: [CHAT_SYSTEM_V1]\n */\ndefine('DB_HOST', '{$dbHost}');\ndefine('DB_PORT', '{$dbPort}');\ndefine('DB_NAME', '{$dbName}');\ndefine('DB_USER', '{$dbUser}');\ndefine('DB_PASS', '{$dbPass}');\ndefine('DB_PREFIX', '{$dbPrefix}');\ndefine('SYSTEM_VERSION', 'v1.0.0');\ndefine('SYSTEM_NAME', '仿微信H5聊天系统');\ndefine('TIMEZONE', 'Asia/Shanghai');\ndefine('DEBUG_MODE', false);\n";
                file_put_contents($configFile, $configContent);
                chmod($configFile, 0644);

                file_put_contents($lockFile, date('Y-m-d H:i:s') . ' 安装完成');

                $success = '安装成功！3秒后跳转到首页';
                $step = 3;
            } catch (Exception $e) {
                $error = '安装失败: ' . $e->getMessage();
            }
        }
    }
}

function checkEnv() {
    $checks = [];
    $checks[] = ['php_version', 'PHP 版本 >= 7.4', PHP_VERSION_ID >= 70400 ? 'OK' : '需要升级'];
    $checks[] = ['pdo', 'PDO 扩展', extension_loaded('pdo_mysql') ? 'OK' : '未安装'];
    $checks[] = ['mbstring', 'mbstring 扩展', extension_loaded('mbstring') ? 'OK' : '未安装'];
    $checks[] = ['json', 'JSON 扩展', extension_loaded('json') ? 'OK' : '未安装'];
    $checks[] = ['gd', 'GD 扩展', extension_loaded('gd') ? 'OK' : '未安装 (推荐)'];
    $checks[] = ['fileinfo', 'fileinfo 扩展', extension_loaded('fileinfo') ? 'OK' : '未安装'];
    $root = dirname(__DIR__);
    $checks[] = ['write_config', 'config.php 可写', !file_exists($root . '/config.php') || is_writable($root . '/config.php') ? 'OK' : '不可写'];
    $checks[] = ['write_install', 'install 目录可写', is_writable(__DIR__) ? 'OK' : '不可写'];
    $checks[] = ['write_upload', 'uploads 目录可写', is_writable($root . '/uploads') ? 'OK' : '不可写'];
    return $checks;
}
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>系统安装向导 - 仿微信H5实时聊天系统</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Helvetica Neue',sans-serif;background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.wrapper{background:#fff;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.3);max-width:680px;width:100%;overflow:hidden}
.header{background:linear-gradient(135deg,#07c160 0%,#1aad19 100%);padding:30px;color:#fff;text-align:center}
.header h1{font-size:24px;margin-bottom:8px}
.header p{opacity:0.9;font-size:14px}
.steps{display:flex;padding:20px;background:#f7f7f7;border-bottom:1px solid #e5e5e5}
.step{flex:1;text-align:center;position:relative}
.step-num{width:36px;height:36px;border-radius:50%;background:#ddd;color:#666;line-height:36px;margin:0 auto 6px;font-weight:600;transition:all .3s}
.step.active .step-num{background:#07c160;color:#fff;transform:scale(1.1)}
.step.done .step-num{background:#07c160;color:#fff}
.step-label{font-size:13px;color:#666}
.step.active .step-label{color:#07c160;font-weight:600}
.content{padding:30px}
.form-group{margin-bottom:20px}
.form-group label{display:block;margin-bottom:8px;font-size:14px;color:#333;font-weight:500}
.form-group input{width:100%;padding:12px 16px;border:1px solid #ddd;border-radius:8px;font-size:14px;transition:all .2s}
.form-group input:focus{outline:none;border-color:#07c160;box-shadow:0 0 0 3px rgba(7,193,96,0.15)}
.row{display:flex;gap:12px}
.row .form-group{flex:1}
.btn{background:#07c160;color:#fff;border:none;padding:14px 32px;border-radius:8px;font-size:16px;cursor:pointer;transition:all .2s;width:100%;font-weight:600}
.btn:hover{background:#06ad56;transform:translateY(-1px)}
.btn-secondary{background:#f0f0f0;color:#333}
.btn-secondary:hover{background:#e0e0e0}
.error{background:#fef2f2;border:1px solid #fee2e2;color:#dc2626;padding:12px 16px;border-radius:8px;margin-bottom:20px;font-size:14px}
.success{background:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;padding:12px 16px;border-radius:8px;margin-bottom:20px;font-size:14px}
.check-list{background:#fafafa;border-radius:8px;padding:16px;margin-bottom:20px}
.check-item{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #eee;font-size:14px}
.check-item:last-child{border-bottom:none}
.status-ok{color:#07c160;font-weight:600}
.status-bad{color:#dc2626;font-weight:600}
.info-box{background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;padding:14px;border-radius:8px;font-size:13px;margin-bottom:20px;line-height:1.6}
.section-title{font-size:16px;font-weight:600;margin:20px 0 15px;padding-bottom:8px;border-bottom:2px solid #07c160;display:inline-block}
</style>
</head>
<body>
<div class="wrapper">
  <div class="header">
    <h1>💬 仿微信H5实时聊天系统</h1>
    <p>安装向导 · 版本 v1.0.0</p>
  </div>
  <div class="steps">
    <div class="step <?php echo $step>=1?'active':''; echo $step>1?' done':''; ?>">
      <div class="step-num">1</div><div class="step-label">开始</div>
    </div>
    <div class="step <?php echo $step>=2?'active':''; echo $step>2?' done':''; ?>">
      <div class="step-num">2</div><div class="step-label">环境检测</div>
    </div>
    <div class="step <?php echo $step>=3?'active':''; echo $step>3?' done':''; ?>">
      <div class="step-num">3</div><div class="step-label">配置信息</div>
    </div>
    <div class="step <?php echo $step>=4?'active':''; ?>">
      <div class="step-num">4</div><div class="step-label">完成</div>
    </div>
  </div>
  <div class="content">
    <?php if ($error): ?><div class="error">⚠️ <?php echo $error; ?></div><?php endif; ?>
    <?php if ($success): ?><div class="success">✅ <?php echo $success; ?></div><?php endif; ?>

    <?php if ($step === 1): ?>
      <div class="info-box">
        欢迎使用仿微信H5实时聊天系统！本系统支持：<br>
        ✨ 创建和加入聊天室 &nbsp; · &nbsp; 💬 实时文字/图片/文件聊天<br>
        👥 用户注册登录 &nbsp; · &nbsp; 🎨 精美微信风格UI &nbsp; · &nbsp; 🔐 后台管理系统
      </div>
      <h3 class="section-title">安装协议</h3>
      <div style="background:#fafafa;padding:16px;border-radius:8px;font-size:13px;line-height:1.8;max-height:200px;overflow-y:auto;margin-bottom:20px">
        1. 本系统仅供学习和研究使用<br>
        2. 使用本系统产生的一切后果由使用者自行承担<br>
        3. 请确保您的服务器环境满足以下要求<br>
        4. 安装过程需要写入配置文件，请确保目录有写入权限
      </div>
      <form method="post">
        <input type="hidden" name="action" value="check_env">
        <button type="submit" class="btn">开始安装 →</button>
      </form>

    <?php elseif ($step === 2): ?>
      <h3 class="section-title">环境检测</h3>
      <div class="check-list">
        <?php foreach (checkEnv() as $c): ?>
          <div class="check-item">
            <span><?php echo $c[1]; ?> (<?php echo $c[0]; ?>)</span>
            <span class="<?php echo $c[2]==='OK'?'status-ok':'status-bad'; ?>"><?php echo $c[2]; ?></span>
          </div>
        <?php endforeach; ?>
      </div>
      <form method="post">
        <input type="hidden" name="action" value="install_db">
        <input type="hidden" name="step" value="2">
        <h3 class="section-title">数据库信息</h3>
        <div class="row">
          <div class="form-group"><label>数据库主机</label><input type="text" name="db_host" value="localhost" required></div>
          <div class="form-group"><label>端口</label><input type="text" name="db_port" value="3306" required></div>
        </div>
        <div class="row">
          <div class="form-group"><label>数据库名</label><input type="text" name="db_name" value="wechat_chat" required></div>
          <div class="form-group"><label>表前缀</label><input type="text" name="db_prefix" value="wc_"></div>
        </div>
        <div class="row">
          <div class="form-group"><label>数据库用户</label><input type="text" name="db_user" required></div>
          <div class="form-group"><label>数据库密码</label><input type="password" name="db_pass" required></div>
        </div>
        <h3 class="section-title">管理员账号</h3>
        <div class="row">
          <div class="form-group"><label>管理员用户名</label><input type="text" name="admin_user" required></div>
          <div class="form-group"><label>管理员昵称</label><input type="text" name="admin_nick" value="管理员"></div>
        </div>
        <div class="row">
          <div class="form-group"><label>管理员密码</label><input type="password" name="admin_pass" required></div>
          <div class="form-group"><label>确认密码</label><input type="password" name="admin_pass2" required></div>
        </div>
        <button type="submit" class="btn">立即安装 →</button>
      </form>

    <?php elseif ($step === 3): ?>
      <div style="text-align:center;padding:40px 20px">
        <div style="font-size:80px;margin-bottom:20px">🎉</div>
        <h2 style="color:#07c160;margin-bottom:15px">安装成功！</h2>
        <p style="color:#666;margin-bottom:30px">系统已成功安装，现在可以开始使用了</p>
        <div style="display:flex;gap:12px">
          <a href="../index.php" class="btn" style="flex:1;text-decoration:none">进入首页</a>
          <a href="../admin/login.php" class="btn btn-secondary" style="flex:1;text-decoration:none;background:#f0f0f0;color:#333">进入后台</a>
        </div>
      </div>
    <?php endif; ?>
  </div>
</div>
<?php if ($success && $step===3): ?>
<script>setTimeout(function(){location.href='../index.php';}, 3000);</script>
<?php endif; ?>
</body>
</html>
