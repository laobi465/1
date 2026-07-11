#!/usr/bin/env python3
"""Web 演示服务启动脚本：python run_web.py"""

from price_tracker.web import create_app

if __name__ == "__main__":
    app = create_app(history_dir="data")
    print("=" * 56)
    print("  电商商品价格自动化采集与对比工具 - Web 演示")
    print("  访问地址: http://127.0.0.1:5000")
    print("=" * 56)
    app.run(host="0.0.0.0", port=5000, debug=True)
