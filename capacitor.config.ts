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
      style: "LIGHT",
      backgroundColor: "#f7f4ef",
    },
  },
};

export default config;
