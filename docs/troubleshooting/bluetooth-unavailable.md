---
title: The browser cannot use Bluetooth
audience: wear
product: portal
last_verified: "2026-12-14 portal@4161fd39"
related:
  - docs/guides/portal/set-up-a-device.md
  - docs/troubleshooting/device-not-found.md
  - docs/guides/devices/insole-and-sense-at-a-glance.md
---

# The browser cannot use Bluetooth

To connect an insole or Sense from the portal you need Chrome on a Windows or Mac laptop or desktop. iPhone and iPad browsers cannot connect devices, and neither can Safari or Firefox. You can still sign in, open your recordings and download them from those browsers.

The portal connects to a device with Web Bluetooth, a browser feature that lets a web page talk to a Bluetooth device. Not every browser has it.

## The Devices page says "Recording needs Chrome (Web Bluetooth)"

**Cause** The browser you are using does not offer Web Bluetooth. The portal's own text reads: "This browser can't use Web Bluetooth, so devices can't be connected or recorded here. Use Google Chrome, Microsoft Edge or another Chromium desktop browser. Firefox and Safari are not supported."

**Fix** Open the portal in Chrome on a computer and go to **Devices** again. Edge and other Chromium desktop browsers are named on this banner. The setup guide itself names Chrome on a Windows or Mac laptop or desktop, so use that if you can.

## The setup guide says "This browser can't connect devices."

**Cause** The first step of **Set up a device** checks your browser and shows the reason underneath. The reasons are:

- "iPhones and iPads can't connect devices from a browser."
- "Safari can't connect devices."
- "Firefox can't connect devices."
- "Brave turns Web Bluetooth off by default."
- "Web Bluetooth only works on a secure (https) page."
- "This browser doesn't offer Web Bluetooth."

**Fix** Use Chrome on a Windows or Mac laptop or desktop. On the screen, press **Open in Chrome**. If your browser cannot launch Chrome, the button is **Copy link**: press it, then paste the link into a Chrome window. **Get Chrome** opens the Chrome download page. On an iPhone or iPad there is no way to connect a device from a browser, so move to a computer.

## The setup guide says "Chrome can't use Bluetooth on this computer."

**Cause** Your browser can use Web Bluetooth, but Chrome says it has no Bluetooth adapter it can use. The portal's text gives three possible reasons: the computer has no Bluetooth adapter, Bluetooth is switched off, or Bluetooth is blocked for this site. The **Bluetooth adapter** row on the screen reads **Not available**. It reads **Can't tell** when Chrome cannot answer.

**Fix** Check that Bluetooth is switched on in your computer's settings, then press **Check again**. If it still says so, allow Bluetooth for this site in Chrome's settings. If the computer has no Bluetooth adapter, you need a computer that has one.

## Chrome isn't allowed to use Bluetooth here

**Cause** You scanned and Chrome refused, because Bluetooth is blocked for this site.

**Fix** Click the icon at the left of the address bar, allow Bluetooth for this site, then scan again. On a Mac, also check System Settings, Privacy & Security, Bluetooth.

## Related

- [Set up a device](../guides/portal/set-up-a-device.md)
- [My device does not appear when I scan](device-not-found.md)
- [Insoles and Sense at a glance](../guides/devices/insole-and-sense-at-a-glance.md)
