import type { CapacitorConfig } from "@capacitor/cli";

// 手机 App 加载的 Web 地址。本地开发填电脑局域网 IP，上线后填正式域名。
// 例：http://192.168.1.100:3000
const serverUrl = process.env.CAPACITOR_SERVER_URL;

const config: CapacitorConfig = {
  appId: "com.englishtutor.assistant",
  appName: "英语辅导助手",
  webDir: "public",
  server: serverUrl
    ? {
        url: serverUrl,
        cleartext: serverUrl.startsWith("http://"),
        androidScheme: "http",
      }
    : undefined,
  android: {
    allowMixedContent: true,
  },
  ios: {
    contentInset: "automatic",
  },
};

export default config;
