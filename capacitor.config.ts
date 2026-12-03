const config = {
  appId: "com.jalgriha.app",
  appName: "JalGriha",
  webDir: "out",
  server: {
    androidScheme: "https",
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
    StatusBar: {
      style: "DARK",
      backgroundColor: "#050508",
    },
  },
};

export default config;
