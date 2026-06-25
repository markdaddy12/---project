# Android / iOS 打包说明

本项目的手机版使用 **Capacitor**：原生壳 + 加载你已部署的 Web 服务（Next.js 后端仍在服务器/电脑上运行）。

## 架构说明

```
手机 App（Android / iOS）
    ↓ 打开 WebView
你的 Next.js 服务（API + 数据库 + AI 批改）
```

因此需要先让手机能访问 Next.js 地址，例如：

- **家里用**：电脑跑 `npm run dev`，手机连同一 WiFi，地址如 `http://192.168.1.100:3000`
- **长期用**：部署到云服务器（Vercel / 自己的 VPS），用 `https://你的域名`

## 一、安装依赖（首次）

```bash
npm install
```

## 二、配置手机要访问的地址

复制并编辑 `.env`：

```env
# 电脑局域网 IP + 端口（不要用 localhost，手机访问不到）
CAPACITOR_SERVER_URL=http://192.168.1.100:3000
```

查看电脑 IP：Windows 命令行运行 `ipconfig`，找 IPv4 地址。

## 三、初始化原生工程（首次）

```bash
# 确保已设置 CAPACITOR_SERVER_URL
npm run mobile:init
```

会创建 `android/` 和 `ios/` 文件夹。

### Android 允许 HTTP（局域网开发）

把 `mobile/android-network-security.xml` 复制到：

`android/app/src/main/res/xml/network_security_config.xml`

并在 `android/app/src/main/AndroidManifest.xml` 的 `<application>` 标签加上：

```xml
android:networkSecurityConfig="@xml/network_security_config"
android:usesCleartextTraffic="true"
```

## 四、打包 Android

1. 安装 [Android Studio](https://developer.android.com/studio)
2. 电脑先启动 Web 服务：`npm run dev` 或 `npm run build && npm start`
3. 同步配置：

```bash
npm run mobile:sync
npm run mobile:android
```

4. 在 Android Studio 中：**Build → Build Bundle(s) / APK(s) → Build APK(s)**
5. 把 APK 装到妈妈手机上，确保手机和电脑在同一 WiFi

## 五、打包 iOS

需要 **Mac + Xcode**（Windows 无法直接打 iOS 包）。

```bash
npm run mobile:sync
npm run mobile:ios
```

在 Xcode 中签名并安装到 iPhone，或上传 App Store。

## 六、不打包也能用（PWA）

手机浏览器打开 `http://你的地址:3000`：

- **Android Chrome**：菜单 →「添加到主屏幕」
- **iPhone Safari**：分享 →「添加到主屏幕」

效果接近 App，无需应用商店。

## 常见问题

| 问题 | 解决 |
|------|------|
| 手机打不开 | 不要用 `localhost`，改用电脑局域网 IP |
| 白屏 | 检查 `CAPACITOR_SERVER_URL` 是否正确，Web 服务是否在跑 |
| 改地址后无效 | 重新执行 `npm run mobile:sync` 再打包 |

## 下一步（可选）

若以后要上架应用商店、完全离线、推送通知，可再单独做 **Expo / React Native** 原生版，共用同一套 API。
