# Yuzusoft 本地高清素材一键替换目录

这里用于无缝替换或扩充本站的柚子社（Yuzusoft）高清立绘、Q 版角色图、场景 CG 与 16:9 存档缩略图，**无需修改任何前端代码**。

## 目录结构

```text
public/images/yuzusoft/
  bg-title-day.webp        # 标题页白昼 2K 背景（无人物纯风景）
  bg-title-night.webp      # 标题页星夜 2K 背景（无人物纯风景）
  bg-rooftop-day.webp      # 路线/角色页白昼 2K 背景
  bg-rooftop-night.webp    # 路线/角色页星夜 2K 背景
  bg-classroom-day.webp    # 文章回想/委托页白昼 2K 背景
  bg-cafe-night.webp       # 文章回想/委托页星夜 2K 背景
  thumb-memory.webp        # 存档槽 16:9 场景缩略图（6套）
  heroine-<id>.webp        # 透明背景高清立绘（建议高度 >= 1200px）
  chibi-<id>.webp          # 透明背景高清 Q 版贴图（建议 >= 720px）
```

## 内置 12 位角色 ID（可直接用原版透明 PNG/WebP 覆盖替换）

| ID | 角色 | 参考作品 | 对应模块 |
| --- | --- | --- | --- |
| `murasame` | 丛雨 | 《千恋＊万花》 | Linux 内存管理 |
| `yoshino` | 芳乃 | 《千恋＊万花》 | Linux 文件系统 / Linux Guild |
| `mako` | 茉子 | 《千恋＊万花》 | Linux VFS |
| `nene` | 宁宁 | 《魔女的夜宴》 | Linux 启动链路 |
| `meguru` | 爱瑠 | 《魔女的夜宴》 | RISC-V CPU |
| `nanami` | 七海 | 《RIDDLE JOKER》 | BSV 语法 |
| `ayase` | 绫濑 | 《RIDDLE JOKER》 | RISC-V 硬件语言 / LLVM Guild |
| `kanna` | 栞那 | 《星光咖啡馆与死神之蝶》 | 角色档案默认立绘 |
| `natsume` | 夏目 | 《星光咖啡馆与死神之蝶》 | Cargo Guild |
| `noa` | 乃爱 | 《天使☆嚣嚣 RE-BOOT!》 | Chisel 语法 |
| `amane` | 天音 | 《天使☆嚣嚣 RE-BOOT!》 | Verilog 语法 |
| `kurumi` | 来海 | 《天使☆嚣嚣 RE-BOOT!》 | RISC-V 总览 / 委托详情 |

## 如何批量导入你本地收藏的原版立绘 / Q 版图包？

1. 把透明 PNG/WebP 立绘放到 `public/images/yuzusoft-cast/sprites/`，Q 版图放到 `public/images/yuzusoft-cast/chibis/`（命名与上表 `id` 相同即可直接覆盖，如 `murasame.png`）。
2. 运行：
   ```sh
   node scripts/sync-yuzusoft-cast.mjs
   ```
   脚本会自动无损保留高清分辨率并转换为高画质 WebP（`quality: 94`），立即可见效果。
