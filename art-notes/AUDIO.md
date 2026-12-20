# Ocean Feast 音频

## 背景音乐包

运行 `python scripts/import-music.py "background music.zip"` 可核验并导入五首 MP3。游戏保留原始音频字节，播放时对每首曲目单独调节音量。

| 文件 | 使用场景 |
| --- | --- |
| `soundtrack/01.mp3` | 菜单与图鉴 |
| `soundtrack/02.mp3` | 珊瑚浅海、海带森林 |
| `soundtrack/03.mp3` | 红树林河口、蔚蓝远洋 |
| `soundtrack/04.mp3` | 沉船遗迹、极地冰海 |
| `soundtrack/05.mp3` | 暮光水域、深渊热泉 |

01 的原文件名标注为 Menu Track，其余按编号为本作分组。通关时停止循环配乐，鱼群离屏后用下方音效包的 `stageClear.wav` 演奏 3.99 秒通关曲。播放受限时有结算超时保护。

## 导入的游戏音效

用户提供的 Xbox 360 音效包中有 43 段单声道 16 位 PCM WAV，保存在 `assets/audio/classic/`。文件名和原始音频字节均保留。音效包没有完整关卡配乐。运行 `python scripts/import-sfx.py "音效包路径.zip"` 可重新导入。

| 场景 | 使用的声音 |
| --- | --- |
| 捕食 | 小鱼用 playerEat，中型鱼轮换 bite1–4，大鱼用 eatGulp |
| 操控与成长 | playerDash、playerSuck、playerGrow、playerSpawn |
| 风险 | barracudaWarn、playerStunned、pufferBounce、playerDie、砗磲合壳的 bite4 |
| 奖励 | starPickup、oysterPearl、bubbles1、bubbles2 |
| 连吃 | feedingFrenzyChime、furyStart、feedingFrenzy、doubleFrenzy、furyEnd |
| 关卡与菜单 | stageIntro、stageClear、gameOver、mouseDown |
| 水下环境 | waterLoop 循环，浅水间歇播放 wave1 或 wave2，其他水域间歇播放 waterAmb1 或 waterAmb2 |

可在设置中试听全部片段。水雷、中毒等尚无对应玩法的声音仅用于试听。关闭原版音效可切回下述原创声音。自选吞食声始终优先。

## 原创配乐与备用吞食声

这三首曲子的旋律、和弦、节奏和配器为本项目编写。六个文件全部由 `scripts/compose-audio.py` 合成，使用正弦振荡器、调频、滤波噪声和延迟，未采样商业录音或游戏素材。

| 文件 | 曲名或用途 | 解码时长 | 制作说明 |
| --- | --- | ---: | --- |
| `music-reef.mp3` | 《礁间晨光》 | 55.385 秒 | 104 BPM，24 小节。木琴主题与拨弦交错，低音推动浅海段落。 |
| `music-blue.mp3` | 《蓝水航线》 | 46.829 秒 | 82 BPM，16 小节。带气声的长笛、分解电钢琴和宽声场弦垫用于远洋与冷水海域。 |
| `music-deep.mp3` | 《深水回声》 | 56.471 秒 | 68 BPM，16 小节。玻璃质地的敲击、低频脉冲与缓慢悬置的和弦用于深水海域。 |
| `gulp-small.wav` | 小型吞食 | 0.218 秒 | 快而轻的吸水声，带细小水泡。 |
| `gulp-medium.wav` | 中型吞食 | 0.315 秒 | 咽喉共鸣、吸水和液体气泡。 |
| `gulp-large.wav` | 大型吞食 | 0.443 秒 | 共鸣较低、衰减较长。 |

音乐为 44.1 kHz 双声道 VBR MP3，带 Xing/LAME 长度与填充信息。发音和混响尾部环绕到乐段起点。吞食音效为 44.1 kHz 单声道 16 位 PCM WAV。

六个文件均经 FFmpeg 解码。三首循环音乐的解码采样数与节拍换算后的预期长度逐个相符；循环边界的单采样跳变均低于边界附近正常相邻采样变化的第 95 百分位。音乐 RMS 约 −19.4 dBFS，峰值最高 −5.8 dBFS，吞食音效峰值约 −2.7 dBFS。所有文件均无削波。

在项目根目录运行 `python scripts/compose-audio.py` 可重建这些资源。需要 NumPy、SciPy 和带 libmp3lame 的 FFmpeg。
