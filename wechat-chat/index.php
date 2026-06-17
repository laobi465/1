<?php
/**
 * 首页 - 仿微信H5聊天系统
 * 标识: [CHAT_SYSTEM_V1]
 */
require_once __DIR__ . '/bootstrap.php';
$isLogin = Auth::check();
$userId = Auth::id();
$myAvatar = $isLogin ? Auth::user()['avatar'] : '';
$myNick = $isLogin ? Auth::user()['nickname'] : '';
$siteName = Config::get('site_name', '聊天系统');
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?php echo htmlspecialchars($siteName); ?></title>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<div class="app">
  <div class="sidebar">
    <div class="sidebar-header">
      <div class="logo">💬 <?php echo htmlspecialchars($siteName); ?></div>
    </div>
    <div class="nav-tabs">
      <div class="nav-tab active" data-tab="rooms">
        <span class="icon">👥</span><span class="label">聊天</span>
      </div>
      <div class="nav-tab" data-tab="discover">
        <span class="icon">🔍</span><span class="label">发现</span>
      </div>
      <div class="nav-tab" data-tab="contacts">
        <span class="icon">📇</span><span class="label">通讯录</span>
      </div>
      <div class="nav-tab" data-tab="me">
        <span class="icon">👤</span><span class="label">我的</span>
      </div>
    </div>
    <div class="sidebar-footer">
      <?php if ($isLogin): ?>
        <div class="user-info" onclick="location.href='profile.php'">
          <img src="<?php echo htmlspecialchars($myAvatar); ?>" class="avatar-sm">
          <span><?php echo htmlspecialchars($myNick); ?></span>
        </div>
      <?php else: ?>
        <button class="btn btn-primary" onclick="location.href='login.php'">登录</button>
      <?php endif; ?>
    </div>
  </div>

  <div class="main">
    <div class="chat-list">
      <div class="chat-list-header">
        <div class="tab-title" id="tabTitle">最近聊天</div>
        <button class="btn btn-green" onclick="showCreateRoom()">+ 创建</button>
      </div>
      <div class="search-box">
        <input type="text" id="searchInput" placeholder="🔍 搜索...">
      </div>
      <div id="roomList" class="room-list"></div>
    </div>
    <div class="chat-window" id="chatWindow">
      <div class="welcome-screen">
        <div class="welcome-content">
          <div style="font-size:80px">💬</div>
          <h2>欢迎使用仿微信H5聊天系统</h2>
          <p>创建或加入一个群聊开始聊天</p>
          <?php if (!$isLogin): ?>
            <div style="margin-top:20px;display:flex;gap:12px;justify-content:center">
              <button class="btn btn-green" onclick="location.href='login.php'">登录</button>
              <button class="btn btn-outline" onclick="location.href='register.php'">注册</button>
            </div>
          <?php else: ?>
            <div style="margin-top:20px;display:flex;gap:12px;justify-content:center">
              <button class="btn btn-green" onclick="showCreateRoom()">创建群聊</button>
              <button class="btn btn-outline" onclick="loadDiscover()">发现群聊</button>
            </div>
          <?php endif; ?>
        </div>
      </div>
    </div>
  </div>
</div>

<div class="modal" id="createRoomModal">
  <div class="modal-content">
    <div class="modal-header">
      <h3>创建群聊</h3>
      <button class="close-btn" onclick="closeModal('createRoomModal')">×</button>
    </div>
    <div class="modal-body">
      <div class="form-group"><label>群聊名称</label><input type="text" id="roomName" placeholder="请输入群聊名称"></div>
      <div class="form-group"><label>群聊简介</label><textarea id="roomDesc" placeholder="请输入群聊简介(可选)"></textarea></div>
      <div class="form-group"><label style="display:flex;align-items:center"><input type="checkbox" id="isPrivate" style="width:auto;margin-right:6px"> 私密群聊(需要密码加入)</label></div>
      <div class="form-group" id="passwordBox" style="display:none"><label>加入密码</label><input type="text" id="roomPassword" placeholder="请输入加入密码"></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-outline" onclick="closeModal('createRoomModal')">取消</button>
      <button class="btn btn-green" onclick="createRoom()">创建</button>
    </div>
  </div>
</div>

<div class="modal" id="joinRoomModal">
  <div class="modal-content">
    <div class="modal-header">
      <h3 id="joinTitle">加入群聊</h3>
      <button class="close-btn" onclick="closeModal('joinRoomModal')">×</button>
    </div>
    <div class="modal-body" id="joinRoomBody"></div>
    <div class="modal-footer">
      <button class="btn btn-outline" onclick="closeModal('joinRoomModal')">取消</button>
      <button class="btn btn-green" id="joinConfirmBtn">加入</button>
    </div>
  </div>
</div>

<script>
var currentRoomId = 0;
var lastMsgId = 0;
var pollTimer = null;
var isLogin = <?php echo $isLogin ? 'true' : 'false'; ?>;
var myId = <?php echo $userId; ?>;

function showCreateRoom(){ if(!isLogin){alert('请先登录');location.href='login.php';return;}document.getElementById('createRoomModal').style.display='flex';}
function closeModal(id){document.getElementById(id).style.display='none';}
document.getElementById('isPrivate').addEventListener('change',function(){document.getElementById('passwordBox').style.display=this.checked?'block':'none';});

function escapeHtml(s){if(!s)return'';return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

function createRoom(){
    var name=document.getElementById('roomName').value.trim();
    var desc=document.getElementById('roomDesc').value.trim();
    var isPrivate=document.getElementById('isPrivate').checked?1:0;
    var password=document.getElementById('roomPassword').value;
    if(!name){alert('请输入群聊名称');return;}
    var body='name='+encodeURIComponent(name)+'&desc='+encodeURIComponent(desc)+'&is_private='+isPrivate+'&password='+encodeURIComponent(password);
    fetch('api/room.php?action=create',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body).then(function(r){return r.json();}).then(function(d){
        if(d.code===0){alert(d.msg);closeModal('createRoomModal');loadRooms();enterRoom(d.data.room_id);}else alert(d.msg);
    });
}

function loadRooms(){
    if(!isLogin){document.getElementById('roomList').innerHTML='<div style="padding:40px;text-align:center;color:#999">请先登录</div>';return;}
    fetch('api/room.php?action=my').then(function(r){return r.json();}).then(function(d){
        var html='';
        if(d.code===0&&d.data&&d.data.length>0){
            d.data.forEach(function(r){
                var time=r.last_time?String(r.last_time).substring(5,16):'';
                var lastMsg=r.last_msg?String(r.last_msg).substring(0,30):'暂无消息';
                html+='<div class="room-item" data-room="'+r.id+'" onclick="enterRoom('+r.id+')">';
                html+='<img src="'+escapeHtml(r.avatar)+'" class="avatar">';
                html+='<div class="room-info"><div class="room-name">'+escapeHtml(r.name)+'</div><div class="room-last">'+escapeHtml(lastMsg)+'</div></div>';
                html+='<div class="room-meta"><div class="room-time">'+time+'</div>';
                if(r.unread_count>0)html+='<div class="badge">'+r.unread_count+'</div>';
                html+='</div></div>';
            });
        }else html='<div style="padding:40px;text-align:center;color:#999">暂无聊天，点击上方按钮开始</div>';
        document.getElementById('roomList').innerHTML=html;
    });
}

function loadDiscover(){
    document.getElementById('tabTitle').textContent='发现群聊';
    fetch('api/room.php?action=list').then(function(r){return r.json();}).then(function(d){
        var html='';
        if(d.code===0&&d.data&&d.data.list){
            d.data.list.forEach(function(r){
                html+='<div class="room-item" data-room="'+r.id+'">';
                html+='<img src="'+escapeHtml(r.avatar)+'" class="avatar">';
                html+='<div class="room-info"><div class="room-name">'+escapeHtml(r.name)+' '+(r.is_private?'<span style="color:#f37b1d;font-size:12px">🔒</span>':'')+'</div><div class="room-last">'+escapeHtml(r.description||'暂无介绍')+'</div></div>';
                html+='<div class="room-meta"><div style="color:#999;font-size:12px">'+r.member_count+' 人</div><button class="btn btn-small btn-green" onclick="tryJoin('+r.id+','+r.is_private+')">加入</button></div>';
                html+='</div>';
            });
        }
        document.getElementById('roomList').innerHTML=html;
    });
}

function tryJoin(roomId,isPrivate){
    if(!isLogin){alert('请先登录');location.href='login.php';return;}
    if(isPrivate===1){
        document.getElementById('joinTitle').textContent='加入群聊';
        document.getElementById('joinRoomBody').innerHTML='<div class="form-group"><label>请输入群聊密码</label><input type="text" id="joinPwdInput" placeholder="请输入密码"></div>';
        document.getElementById('joinConfirmBtn').style.display='';
        document.getElementById('joinConfirmBtn').onclick=function(){
            var pwd=document.getElementById('joinPwdInput').value;
            fetch('api/room.php?action=join',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'room_id='+roomId+'&password='+encodeURIComponent(pwd)}).then(function(r){return r.json();}).then(function(d){
                if(d.code===0){alert(d.msg);closeModal('joinRoomModal');loadRooms();enterRoom(roomId);}else alert(d.msg);
            });
        };
        document.getElementById('joinRoomModal').style.display='flex';
    }else{
        fetch('api/room.php?action=join',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'room_id='+roomId).then(function(r){return r.json();}).then(function(d){
            if(d.code===0){alert(d.msg);loadRooms();enterRoom(roomId);}else alert(d.msg);
        });
    }
}

function enterRoom(roomId){
    currentRoomId=roomId;
    document.querySelectorAll('.room-item').forEach(function(el){el.classList.remove('active');});
    var active=document.querySelector('.room-item[data-room="'+roomId+'"]');
    if(active)active.classList.add('active');
    fetch('api/room.php?action=detail&room_id='+roomId).then(function(r){return r.json();}).then(function(d){
        if(d.code!==0)return;
        var r=d.data;
        lastMsgId=0;
        var w=document.getElementById('chatWindow');
        w.innerHTML='<div class="chat-header"><div class="chat-title"><img src="'+escapeHtml(r.avatar)+'" class="avatar"><div><div class="chat-name">'+escapeHtml(r.name)+'</div><div class="chat-sub">'+r.member_count+' 人</div></div></div><div class="chat-actions"><button class="icon-btn" onclick="showMembers('+r.id+')" title="成员">👥</button><button class="icon-btn" onclick="leaveRoom('+r.id+')" title="退出">🚪</button></div></div><div class="chat-messages" id="chatMessages"></div><div class="chat-input"><div class="input-tools"><button class="icon-btn" onclick="toggleEmoji()" title="表情">😊</button><label class="icon-btn" title="图片"><input type="file" accept="image/*" style="display:none" onchange="sendFile(this,\'image\')">🖼️</label><label class="icon-btn" title="文件"><input type="file" style="display:none" onchange="sendFile(this,\'file\')">📎</label></div><div class="emoji-panel" id="emojiPanel" style="display:none">'+generateEmojis()+'</div><textarea id="msgInput" placeholder="输入消息... (Ctrl+Enter发送)"></textarea><button class="btn btn-green btn-send" onclick="sendMessage()">发送</button></div>';
        loadMessages();
        startPolling();
        var input=document.getElementById('msgInput');
        input.addEventListener('keydown',function(e){if(e.ctrlKey&&e.key==='Enter')sendMessage();});
    });
}

function generateEmojis(){
    var emojis=['😀','😁','😂','🤣','😃','😄','😅','😆','😉','😊','😋','😎','😍','😘','🥰','😗','🙂','🤗','🤩','🤔','🤨','😐','😑','😶','🙄','😏','😣','😥','😮','🤐','😯','😪','😫','🥱','😴','😌','😛','😜','😝','🤤','😒','😓','😔','😕','🙃','🤑','😲','🥳','🥺','😢','😭','👍','👎','👌','✌️','🤞','🤟','🤘','👏','🙏','💪','❤️','💔','💕','💖','💗','💘','💙','💚','💛','🧡','💜','🖤','🤍','🤎','💯','🔥','⭐','🎉','🎊','🎁','🎂'];
    var html='';
    emojis.forEach(function(e){html+='<span onclick="insertEmoji(\''+e+'\')">'+e+'</span>';});
    return html;
}
function toggleEmoji(){var p=document.getElementById('emojiPanel');if(p)p.style.display=p.style.display==='none'?'block':'none';}
function insertEmoji(e){var input=document.getElementById('msgInput');input.value+=e;input.focus();}

function sendMessage(){
    var input=document.getElementById('msgInput');
    var content=input.value.trim();
    if(!content)return;
    input.value='';
    fetch('api/message.php?action=send',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'room_id='+currentRoomId+'&type=text&content='+encodeURIComponent(content)).then(function(r){return r.json();}).then(function(d){if(d.code!==0)alert(d.msg);});
}

function sendFile(input,type){
    if(!input.files[0])return;
    var fd=new FormData();
    fd.append('file',input.files[0]);
    fd.append('room_id',currentRoomId);
    fd.append('type',type);
    fetch('api/message.php?action=upload',{method:'POST',body:fd}).then(function(r){return r.json();}).then(function(d){if(d.code===0)alert('上传成功');else alert(d.msg);});
    input.value='';
}

function loadMessages(){
    fetch('api/message.php?action=list&room_id='+currentRoomId+'&last_id='+lastMsgId).then(function(r){return r.json();}).then(function(d){
        if(d.code!==0||!d.data)return;
        var msgs=d.data;
        var html='';
        msgs.forEach(function(m){
            if(parseInt(m.id)>lastMsgId)lastMsgId=parseInt(m.id);
            if(m.is_system==1){
                html+='<div class="msg-system"><span>'+escapeHtml(m.content)+'</span></div>';
            }else{
                var isMe=(parseInt(m.user_id)===myId);
                html+='<div class="msg-item '+(isMe?'msg-me':'')+'"><img src="'+escapeHtml(m.avatar)+'" class="avatar"><div class="msg-body">';
                if(!isMe)html+='<div class="msg-sender">'+escapeHtml(m.nickname)+'</div>';
                html+=renderMessageContent(m);
                html+='<div class="msg-time">'+String(m.created_at).substring(11,16)+'</div></div></div>';
            }
        });
        var el=document.getElementById('chatMessages');
        if(el){el.innerHTML+=html;el.scrollTop=el.scrollHeight;}
    });
}

function renderMessageContent(m){
    if(m.type==='text')return'<div class="msg-text">'+escapeHtml(m.content)+'</div>';
    if(m.type==='image')return'<img src="'+escapeHtml(m.file_url)+'" class="msg-image" onclick="window.open(\''+escapeHtml(m.file_url)+'\')">';
    if(m.type==='file')return'<a href="'+escapeHtml(m.file_url)+'" class="msg-file" target="_blank">📎 '+escapeHtml(m.file_name)+'</a>';
    return'<div class="msg-text">'+escapeHtml(m.content)+'</div>';
}

function startPolling(){
    if(pollTimer)clearInterval(pollTimer);
    pollTimer=setInterval(function(){if(currentRoomId>0)loadMessages();},2000);
}

function showMembers(roomId){
    fetch('api/room.php?action=members&room_id='+roomId).then(function(r){return r.json();}).then(function(d){
        if(d.code!==0)return;
        document.getElementById('joinTitle').textContent='群成员 ('+d.data.length+')';
        var html='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:12px;margin-top:15px">';
        d.data.forEach(function(m){html+='<div style="text-align:center"><img src="'+escapeHtml(m.avatar)+'" class="avatar"><div style="font-size:12px;margin-top:4px">'+escapeHtml(m.nickname)+'</div></div>';});
        html+='</div>';
        document.getElementById('joinRoomBody').innerHTML=html;
        document.getElementById('joinConfirmBtn').style.display='none';
        document.getElementById('joinRoomModal').style.display='flex';
    });
}

function leaveRoom(roomId){
    if(!confirm('确定退出该群聊吗？'))return;
    fetch('api/room.php?action=leave',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'room_id='+roomId}).then(function(r){return r.json();}).then(function(d){
        alert(d.msg);
        if(d.code===0){
            currentRoomId=0;
            var w=document.getElementById('chatWindow');
            w.innerHTML='<div class="welcome-screen"><div class="welcome-content"><div style="font-size:80px">💬</div><h2>欢迎使用仿微信H5聊天系统</h2><p>创建或加入一个群聊开始聊天</p></div></div>';
            loadRooms();
        }
    });
}

document.getElementById('searchInput').addEventListener('input',function(e){var q=this.value.toLowerCase();document.querySelectorAll('.room-item').forEach(function(el){if(!q||el.textContent.toLowerCase().includes(q))el.style.display='';else el.style.display='none';});});

document.querySelectorAll('.nav-tab').forEach(function(tab){tab.addEventListener('click',function(){document.querySelectorAll('.nav-tab').forEach(function(t){t.classList.remove('active');});this.classList.add('active');var tabName=this.dataset.tab;if(tabName==='rooms'){document.getElementById('tabTitle').textContent='最近聊天';loadRooms();}else if(tabName==='discover')loadDiscover();else if(tabName==='contacts'){document.getElementById('tabTitle').textContent='通讯录';document.getElementById('roomList').innerHTML='<div style="padding:40px;text-align:center;color:#999">通讯录功能开发中...</div>';}else if(tabName==='me')location.href='profile.php';});});

loadRooms();
</script>
</body>
</html>
