🎨 LEDController

<p align="center">
  **Control your LED lighting directly from your iPhone.**

A React Native application for controlling BJ_LED_M Bluetooth LED controllers.

  <img src="https://img.shields.io/badge/iOS-v1.0.0-blue?logo=apple" />
  <img src="https://img.shields.io/badge/React_Native-0.81.1-61DAFB?logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-Enabled-3178C6?logo=typescript" />
</p>

⸻

📱 iOS Release — v1.0.0

The first iOS release of LEDController is now available!

An IPA build has been prepared for installation on iOS devices.

<p align="center">
  <a href="https://github.com/St1ks313/LEDController/releases/tag/v1.0.0">
    **⬇️ DOWNLOAD IPA — v1.0.0**
  </a>
</p>

Release information:

* Version: 1.0.0
* Platform: iOS
* Package: .ipa
* Build type: Unsigned
* Installation: Sideloading

Supported installation tools:

* Feather
* AltStore
* SideStore
* TrollStore (compatible devices only)

The IPA is unsigned. It requires a compatible installation method and, where applicable, signing before installation.

View all releases

⸻

✨ Features

🔗 Bluetooth Connectivity

* Automatic discovery of BJ_LED_M devices
* Bluetooth Low Energy communication
* Multiple device support
* Connection management

🎨 Color Control

* Interactive color wheel
* RGB color adjustment
* 18 preset colors
* Real-time color preview

💡 Brightness Control

* Adjustable brightness from 0 to 255
* Easy brightness adjustment
* Direct control of LED lighting

🎵 Lighting Modes

* Rainbow
* Bass
* Energy
* Adjustable sensitivity settings

🌙 User Interface

* Modern dark interface
* Simple navigation
* Dedicated Devices, Control and Mic sections

⸻

🛠 Technology Stack

Technology	Purpose
React Native	Mobile application
TypeScript	Application logic
react-native-ble-plx	Bluetooth Low Energy
React	UI components

⸻

🔌 Supported Devices

LEDController is designed for BJ_LED_M Bluetooth LED controllers.

The application communicates with compatible devices using Bluetooth Low Energy (BLE).

Communication Protocol

[0x69, 0x96, 0x05, 0x02, R, G, B, Brightness]

Where:

* R — Red (0–255)
* G — Green (0–255)
* B — Blue (0–255)
* Brightness — Brightness (0–255)

⸻

🚀 Development

Clone the repository:

git clone https://github.com/St1ks313/LEDController.git
cd LEDController

Install dependencies:

npm install

Start Metro:

npm start

Run Android:

npm run android

Run iOS:

cd ios
bundle install
bundle exec pod install
cd ..
npm run ios

⸻

📦 Releases

Version	Platform	Description
v1.0.0	iOS	Initial iOS release with IPA package

All releases →

⸻

🙏 Credits

This project is based on the original LED Controller application by SidmoGoesBrrr.

Thanks to the original contributors for the initial implementation.

This repository contains the adapted project and its iOS release.

⸻

📄 License

This project is distributed under the MIT License. Please see the original license and retain its required copyright notices.

⸻

<p align="center">
  🎨 **Transform your space with custom LED lighting!** 🎨

Made with ❤️ using React Native

LEDController — iOS Release v1.0.0

</p>
