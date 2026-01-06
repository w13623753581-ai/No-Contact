#!/bin/bash

# 断联守护者 - 服务器部署脚本

# 服务器配置
SERVER_IP="8.148.149.49"
SERVER_USER="root"
SERVER_PATH="/root/no-contact-guardian-web"
LOCAL_PATH="/d/360MoveData/Users/wang/Desktop/与陈慧美断联/no-contact-guardian-web"

echo "=========================================="
echo "断联守护者 - NoContact Guardian"
echo "=========================================="
echo ""
echo "部署到: $SERVER_IP"
echo "路径: $SERVER_PATH"
echo ""

# 1. 构建本地应用
echo "Step 1: 构建 Next.js 应用..."
cd "$LOCAL_PATH"
npm run build

# 2. 上传文件到服务器
echo ""
echo "Step 2: 上传文件到服务器..."
rsync -avz --exclude='node_modules' --exclude='.next/cache' \
  "$LOCAL_PATH/" \
  "$SERVER_USER@$SERVER_IP:$SERVER_PATH/"

# 3. 在服务器上安装依赖并启动
echo ""
echo "Step 3: 在服务器上安装依赖..."
ssh "$SERVER_USER@$SERVER_IP" << 'EOF'
cd "$SERVER_PATH"

# 安装依赖
echo "npm install..."
npm install --production 2>/dev/null || npm install

# 停止旧服务
echo "停止旧服务..."
pkill -f "next-server" || true
pm2 delete no-contact-guardian 2>/dev/null || true

# 启动新服务
echo "启动服务..."
echo $PWD
nohup npx next start -p 3000 > no-contact-guardian.log 2>&1 &

sleep 3

# 检查是否运行
if curl -s http://localhost:3000 > /dev/null; then
    echo "✓ 服务已启动!"
    echo "访问地址: http://$SERVER_IP:3000"
else
    echo "✗ 服务启动失败，查看日志: no-contact-guardian.log"
fi
EOF

echo ""
echo "=========================================="
echo "部署完成!"
echo "访问地址: http://$SERVER_IP:3000"
echo "=========================================="
