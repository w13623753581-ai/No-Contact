{
  "appId": "com.nocontact.guardian",
  "appName": "断联守护者",
  "webDir": ".next",
  "bundledWebRuntime": false,
  "npmClient": "npm",
  "android": {
    "buildOptions": {
      "keystorePath": "release-keystore.jks",
      "keystoreAlias": "nocontact-guardian",
      "keystoreAliasPassword": "",
      "keystorePassword": ""
    }
  },
  "plugins": {
    "SplashScreen": {
      "launchShowDuration": 3000,
      "backgroundColor": "#1890ff",
      "androidSplashResourceName": "splash"
    },
    "PushNotifications": {
      "presentationOptions": ["badge", "sound", "alert"]
    }
  },
  "server": {
    "url": "http://localhost:3000",
    "cleartext": true
  }
}
