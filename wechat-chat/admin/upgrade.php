<?php
/**
 * 系统升级
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/../bootstrap.php';
if (!Auth::check() || !Auth::isAdmin()) { header('Location: login.php'); exit; }
$db = Database::getInstance();
$msg = ''; $msgType = '';
$details = '';
$upgradeInfo = null;
$currentVersion = Config::get('system_version', 'v1.0.0');

$upgradeDir = __DIR__ . '/../cache/upgrade';
if (!is_dir($upgradeDir)) @mkdir($upgradeDir, 0755, true);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'check') {
        $remoteUrl = 'https://raw.githubusercontent.com/chat-system/update/main/version.json';
        $ctx = stream_context_create(['http' => ['timeout' => 10, 'ignore_errors' => true]]);
        $content = @file_get_contents($remoteUrl, false, $ctx);
        if ($content) {
            $data = json_decode($content, true);
            if ($data && isset($data['version'])) {
                $upgradeInfo = $data;
                Config::set('latest_version', $data['version']);
                Config::set('latest_changelog', $data['changelog'] ?? '');
                Config::set('latest_download', $data['download'] ?? '');
                $msg = '检查完成，最新版本: ' . $data['version'];
                $msgType = 'success';
            } else {
                $msg = '无法解析版本信息'; $msgType = 'error';
            }
        } else {
            $msg = '无法连接到更新服务器，请检查网络或手动上传升级包'; $msgType = 'error';
        }
    }
    elseif ($action === 'upload') {
        if (!isset($_FILES['upgrade_file']) || $_FILES['upgrade_file']['error'] !== UPLOAD_ERR_OK) {
            $msg = '请选择升级包文件'; $msgType = 'error';
        } else {
            $file = $_FILES['upgrade_file'];
            $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
            if (!in_array($ext, ['zip'])) { $msg = '仅支持 .zip 升级包'; $msgType = 'error'; }
            else {
                $zipFile = $upgradeDir . '/upgrade_' . time() . '.zip';
                move_uploaded_file($file['tmp_name'], $zipFile);
                $extractDir = $upgradeDir . '/current';
                self_rmdir($extractDir);
                @mkdir($extractDir, 0755, true);

                $zip = new ZipArchive();
                if ($zip->open($zipFile) === true) {
                    $zip->extractTo($extractDir);
                    $zip->close();

                    $verFile = $extractDir . '/version.json';
                    if (file_exists($verFile)) {
                        $upgradeInfo = json_decode(file_get_contents($verFile), true);
                        $msg = '升级包解析成功，版本: ' . ($upgradeInfo['version'] ?? '未知');
                        $msgType = 'success';
                    } else {
                        $msg = '升级包中缺少 version.json 文件'; $msgType = 'error';
                    }
                } else {
                    $msg = '无法解压升级包'; $msgType = 'error';
                }
                $_SESSION['upgrade_zip'] = $zipFile;
            }
        }
    }
    elseif ($action === 'apply') {
        $extractDir = $upgradeDir . '/current';
        if (!is_dir($extractDir)) { $msg = '找不到升级包内容，请先上传'; $msgType = 'error'; }
        else {
            $log = [];
            $root = dirname(__DIR__);
            $dir = opendir($extractDir);
            $fileList = [];
            while (($f = readdir($dir)) !== false) {
                if ($f === '.' || $f === '..' || $f === 'version.json' || $f === 'update.sql') continue;
                $fileList[] = $f;
            }
            closedir($dir);

            foreach ($fileList as $f) {
                $src = $extractDir . '/' . $f;
                $dst = $root . '/' . $f;
                if (is_file($src)) {
                    @mkdir(dirname($dst), 0755, true);
                    copy($src, $dst);
                    $log[] = '✅ 更新文件: ' . $f;
                } elseif (is_dir($src)) {
                    self_copy($src, $root . '/' . $f);
                    $log[] = '✅ 更新目录: ' . $f;
                }
            }

            $sqlFile = $extractDir . '/update.sql';
            if (file_exists($sqlFile)) {
                $sql = file_get_contents($sqlFile);
                $stmts = array_filter(array_map('trim', explode(";\n", $sql)));
                $sqlCount = 0;
                try {
                    foreach ($stmts as $s) {
                        if ($s && substr($s,0,2) !== '--') { $db->exec($s); $sqlCount++; }
                    }
                    $log[] = "✅ 执行了 $sqlCount 条SQL语句";
                } catch (Exception $e) {
                    $log[] = '⚠️ SQL错误: ' . $e->getMessage();
                }
            }

            $verFile = $extractDir . '/version.json';
            if (file_exists($verFile)) {
                $info = json_decode(file_get_contents($verFile), true);
                if (isset($info['version'])) {
                    Config::set('system_version', $info['version']);
                    $log[] = '✅ 系统版本已更新为: ' . $info['version'];
                }
            }

            $msg = '升级完成！'; $msgType = 'success';
            $details = implode('<br>', $log);
            self_rmdir($extractDir);
        }
    }
}

function self_rmdir($dir) {
    if (!is_dir($dir)) return;
    $items = glob($dir . '/*');
    foreach ($items as $item) {
        if (is_dir($item)) self_rmdir($item); else @unlink($item);
    }
    @rmdir($dir);
}
function self_copy($src, $dst) {
    @mkdir($dst, 0755, true);
    $dir = opendir($src);
    while (($f = readdir($dir)) !== false) {
        if ($f === '.' || $f === '..') continue;
        if (is_file("$src/$f")) copy("$src/$f", "$dst/$f");
        elseif (is_dir("$src/$f")) self_copy("$src/$f", "$dst/$f");
    }
    closedir($dir);
}
?>
<?php include __DIR__ . '/_layout.php'; ?>
  <div class="admin-content">
    <h1 style="font-size:22px;margin-bottom:20px">系统升级</h1>
    <?php if ($msg): ?><div class="alert alert-<?php echo $msgType; ?>"><?php echo htmlspecialchars($msg); ?></div><?php endif; ?>
    <?php if ($details): ?><div class="panel"><h2>升级日志</h2><div style="font-size:13px;line-height:2;background:#f7f7f7;padding:16px;border-radius:6px;max-height:400px;overflow:auto"><?php echo $details; ?></div></div><?php endif; ?>

    <div class="panel">
      <h2>当前版本</h2>
      <table class="info-table">
        <tr><td>系统版本</td><td><b style="color:#667eea"><?php echo htmlspecialchars($currentVersion); ?></b></td></tr>
        <tr><td>最新版本</td><td><b style="color:#07c160"><?php echo htmlspecialchars(Config::get('latest_version','暂无，请点击检查更新')); ?></b></td></tr>
        <tr><td>更新日志</td><td style="white-space:pre-line;color:#666"><?php echo htmlspecialchars(Config::get('latest_changelog','-')); ?></td></tr>
      </table>
    </div>

    <div class="panel">
      <h2>方式一: 在线检查更新</h2>
      <p style="color:#666;margin-bottom:16px">连接更新服务器，检查是否有可用的新版本。</p>
      <form method="post">
        <input type="hidden" name="action" value="check">
        <button class="btn btn-primary">🔄 检查更新</button>
        <?php if (!empty(Config::get('latest_download'))): ?>
        <a href="<?php echo htmlspecialchars(Config::get('latest_download')); ?>" class="btn btn-success" target="_blank" style="margin-left:8px">下载升级包</a>
        <?php endif; ?>
      </form>
    </div>

    <div class="panel">
      <h2>方式二: 上传本地升级包</h2>
      <p style="color:#666;margin-bottom:16px">上传 .zip 格式的升级包，系统将自动解析并提供升级选项。</p>
      <form method="post" enctype="multipart/form-data">
        <input type="hidden" name="action" value="upload">
        <input type="file" name="upgrade_file" accept=".zip" required style="padding:8px">
        <button class="btn btn-success">📤 上传并解析</button>
      </form>
      <?php if ($upgradeInfo): ?>
      <div style="margin-top:20px;background:#f0fdf4;border:1px solid #bbf7d0;padding:16px;border-radius:8px">
        <h3 style="color:#15803d;margin-bottom:10px">✅ 升级包信息</h3>
        <table class="info-table" style="margin-bottom:12px">
          <tr><td>新版本号</td><td><b style="color:#07c160"><?php echo htmlspecialchars($upgradeInfo['version'] ?? '-'); ?></b></td></tr>
          <tr><td>发布日期</td><td><?php echo htmlspecialchars($upgradeInfo['date'] ?? '-'); ?></td></tr>
          <tr><td>更新日志</td><td style="white-space:pre-line;color:#666"><?php echo htmlspecialchars($upgradeInfo['changelog'] ?? '-'); ?></td></tr>
          <tr><td>说明</td><td style="color:#92400e">请确保已做好数据库备份后再执行升级！</td></tr>
        </table>
        <form method="post" onsubmit="return confirm('确认执行升级？请务必先备份数据库！')" style="margin-top:10px">
          <input type="hidden" name="action" value="apply">
          <button class="btn btn-success" style="padding:12px 32px;font-size:16px">🚀 执行升级</button>
        </form>
      </div>
      <?php endif; ?>
    </div>

    <div class="panel">
      <h2>升级包制作说明</h2>
      <div style="background:#f7f7f7;padding:16px;border-radius:8px;line-height:1.8;font-size:13px;color:#555">
        <p><b>1. 升级包结构 (.zip):</b></p>
        <pre style="background:#2d3748;color:#a0e9ff;padding:12px;border-radius:6px;margin:8px 0;overflow:auto">
upgrade_package.zip
├── version.json          # 版本信息 (必需)
├── update.sql            # 需要执行的SQL (可选)
├── index.php             # 要替换的文件 (与站点根目录结构相同)
├── assets/
│   ├── css/
│   │   └── style.css
├── includes/
│   ├── ...  其他文件 ...
└── api/
    └── ...
        </pre>
        <p><b>2. version.json 示例:</b></p>
        <pre style="background:#2d3748;color:#a0e9ff;padding:12px;border-radius:6px;margin:8px 0;overflow:auto">{
  "version": "v1.0.1",
  "date": "2026-06-18",
  "changelog": "1. 修复登录bug\n2. 新增XX功能\n3. 优化UI体验"
}</pre>
        <p><b>3. update.sql 示例 (可选):</b></p>
        <pre style="background:#2d3748;color:#a0e9ff;padding:12px;border-radius:6px;margin:8px 0;overflow:auto">-- 前缀: wc_ (根据配置自动匹配)
ALTER TABLE wc_users ADD COLUMN phone VARCHAR(20) DEFAULT '';
ALTER TABLE wc_messages ADD INDEX idx_created(created_at);
UPDATE wc_config SET config_value='v1.0.1' WHERE config_key='system_version';</pre>
        <p><b>4. 注意事项:</b></p>
        <ul style="margin-left:20px">
          <li>文件路径必须与站点根目录结构完全一致</li>
          <li>升级前请务必做好数据库和文件的备份</li>
          <li>升级时会覆盖同名文件，请谨慎</li>
          <li>SQL 请使用站点配置的表前缀</li>
        </ul>
      </div>
    </div>
  </div>
</div>
</body>
</html>
