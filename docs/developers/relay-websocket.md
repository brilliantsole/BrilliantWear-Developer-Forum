---
title: Relay WebSocket reference
audience: [build, ai]
product: relay
last_verified: "2026-12-14 cloud_app@4161fd39 @brilliantwear/sdk@0.1.0"
related:
  - docs/developers/connect-through-the-relay.md
  - docs/developers/data-formats.md
  - docs/developers/rate-limits.md
  - docs/developers/authentication.md
---

# Relay WebSocket reference

The relay is one WebSocket endpoint, `wss://api.brilliantwear.com/v1/relay`, that joins a person's hub to the viewers of that person's session. Every frame the hub sends goes to every viewer, and every message a viewer sends goes to the hub. The relay does not read or change the frames.

## Create a session

`POST /v1/relay/session` returns `201` with a session ID. Only the person's own sign-in or their phone hub may ask, at most 30 times a minute.

<!-- doctest: http service=relay as=wearer target=mock,stack expect=201 id=session -->
```http
POST /v1/relay/session
Authorization: Bearer <access-token>
```

<!-- doctest: json role=response of=session target=mock,stack -->
```json
{ "sessionId": "<64 hexadecimal characters>" }
```

A session ID proves who it was issued to. Another account cannot use it. The server stores nothing about it, so it survives restarts. An ID that was not issued to you is refused with close code 4003. Code 4004 is for an old 32-character ID.

## Connect

<!-- doctest: skip reason="a URL template; Connect through the relay opens it as hub and as viewer" -->
```text
wss://api.brilliantwear.com/v1/relay?role=hub|client&sessionId=<session-id>
```

| Query parameter | Value |
|---|---|
| `role` | `hub` to send frames, `client` to view them |
| `sessionId` | The 64-character ID from `POST /v1/relay/session` |

Credentials, in order of preference:

1. An `Authorization: Bearer <access-token>` header, where your client can set headers (Node, native apps).
2. `?ticket=<ticket>`, for browsers. Get a ticket with `POST /v1/ws-ticket` and an `Authorization` header. It is valid for 30 seconds, works once, and is spent even if the handshake fails.
3. `?token=<access-token>`. Deprecated: a token in a URL reaches load balancer logs. The `relay` transport of `@brilliantwear/sdk` 0.1.0 still uses it.

A request with no credential fails with `401` before the upgrade.

## Who may connect

| Role | Allowed | Not allowed |
|---|---|---|
| `hub` | The person's own signed-in session, or their BrilliantWear phone app | Any app that a person only approved; any other account |
| `client` | The person's own signed-in session; BrilliantWear's own apps acting for them; an app you registered, acting for you, when you are an accepted member of the organization that registered it | An app that a person has only approved. The relay sends one stream to every viewer, so it cannot enforce one app's scopes |

Only one hub holds a session. A newer hub of the same person replaces the older one, and the older one is closed with code 4010. A session has at most 8 viewers.

## Messages from the hub

All frames are JSON text.

| `type` | Fields | Meaning |
|---|---|---|
| `hub/ready` | `version` | Sent when the hub connects |
| `hub/heartbeat` | `ts` | Every 25 seconds, so idle links stay open |
| `ble/device/connected` | `device` | A device is ready. `device` is `{ id, name, deviceType, side, batteryLevel }` |
| `ble/device/disconnected` | `deviceId` | A device went away |
| `ble/device/battery` | `deviceId`, `level` | Battery level, 0 to 100 |
| `devices/list/response` | `devices` | The answer to `devices/list` |
| `sensor/data/batch` | `deviceId`, `sensorType`, `frames` | Frames for one stream, in batches about every 50 ms, at most 200 per batch |
| `pong` | | The answer to `ping` |
| `error` | `code`, `message` | The hub refused something. Codes include `UNSUPPORTED` and `UNSUPPORTED_SENSOR` |

The relay itself sends one more: `error` with `code: "HUB_DISCONNECTED"` to every viewer when the hub leaves.

A viewer that joins late hears nothing about devices that connected earlier. Send `devices/list` first.

## Messages from a viewer

A message is at most 4 KB. A viewer may send 50 messages a second, with bursts of 100.

| `type` | Fields | Meaning |
|---|---|---|
| `ping` | | Answered with `pong` |
| `devices/list` | | Answered with `devices/list/response` |
| `sensor/subscribe` | `deviceId`, `sensorType`, optional `intervalMs` | Start a stream. The BrilliantWear phone hub rounds `intervalMs` to a multiple of 5 and holds it between 20 and 1000 |
| `sensor/unsubscribe` | `deviceId`, `sensorType` | Stop a stream |
| `ble/scan/start`, `ble/scan/stop`, `ble/connect`, `ble/disconnect` | | Always answered with `error` `UNSUPPORTED`. Bluetooth is controlled on the phone |

Sensor types a hub can stream over the relay: `acceleration`, `gravity`, `linearAcceleration`, `gyroscope`, `magnetometer`, `gameRotation`, `rotation`, `orientation`, `pressure`, `barometer`. A device that lacks one answers `error` `UNSUPPORTED_SENSOR`. The person's own permission settings on the phone also decide what a viewer receives.

## Limits

| Limit | Value |
|---|---|
| Frame rate per stream | The BrilliantWear phone hub sends one frame every 20 ms at the fastest: 50 frames per second. The relay itself sets no rate limit |
| Hub frame size | 256 KB, else close 1009 |
| Viewer message size | 4 KB, else close 1009 |
| Viewer messages | 50 a second, burst 100; dropped past that; close 4008 after 200 drops in 10 seconds |
| Viewers per session | 8, else close 4009 |
| Open sockets per person | 32 |
| Live hub sessions per person | 10 |
| Keep-alive | The server pings every 30 seconds. A socket that misses a ping is closed |
| Slow viewers | A viewer more than 1 MB behind skips frames. One more than 4 MB behind for 10 seconds is closed with 1013 |
| Access re-check | Every 60 seconds. A revoked app token or a deleted account closes the socket with 4001 |

## Errors

Close codes are the part a client can trust. A viewer can send a fake `error` frame, but not a close code.

<!-- doctest: check hook=relay-close-codes target=stack -->
| Close code | Meaning | What to do |
|---|---|---|
| 1008 | Bad parameters, such as a malformed `sessionId` | Fix the URL |
| 1009 | A frame was too big | Send smaller frames |
| 1013 | The viewer was too slow | Read faster or subscribe to fewer streams |
| 4001 | Access was revoked | Sign in again |
| 4003 | Not this person's session, or this client may not join | Check the role and who the session belongs to. Do not retry |
| 4004 | An old 32-character session ID | Create a new session |
| 4008 | Too many messages | Slow down |
| 4009 | Too many viewers, hubs or connections | Close one, then retry |
| 4010 | A newer hub replaced this one | Stop. Do not retry |

A hub should stop on 4003, 4004 and 4010 instead of retrying. For other closes, reconnect after 2 seconds, doubling up to 30 seconds, with some random jitter.

## Related

- [Connect through the relay](connect-through-the-relay.md)
- [Data formats and units](data-formats.md)
- [Rate limits](rate-limits.md)
