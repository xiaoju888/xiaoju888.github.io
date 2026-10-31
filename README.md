Welcome !

😊发表你的意见或看法😎

## 小游戏

网站页面位于 `docs/`，小游戏统一放在 `docs/games/`：

- `index.html`：小游戏合集入口。
- `tetris.html`：俄罗斯方块。
- `dave-vs-zombies.html`：戴夫大战僵尸，包含游戏代码、图片和音频，直接编辑此文件即可，无需维护根目录副本。

在仓库根目录运行本地服务：

```powershell
python -m http.server 8000 --directory docs
```

打开 http://localhost:8000/games/index.html，点击“开始游戏”进入对应游戏。
也可直接访问 http://localhost:8000/games/dave-vs-zombies.html。
按 F12 打开浏览器开发者工具进行调试，修改后按 Ctrl + F5 强制刷新。
在终端按 Ctrl + C 停止服务。
