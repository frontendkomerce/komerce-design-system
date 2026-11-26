---
title: BubbleChat
family: Umpan Balik
apg:
order: 5
---

# BubbleChat (Gelembung Pesan)

Komponen `BubbleChat` menampilkan percakapan pesan masuk (`incoming`) dan pesan keluar (`outgoing`) beserta status kegagalan pengiriman (`error`).

## 1. Percakapan Dasar (`bubble-chat/basic`)

Gunakan prop `direction` (`incoming` atau `outgoing`) untuk membedakan pengirim pesan.

::scenario{id="bubble-chat/basic" title="Percakapan Dasar"}

## 2. Status Pengiriman (`bubble-chat/states`)

Gunakan `state="error"` untuk menandai pesan yang gagal terkirim.

::scenario{id="bubble-chat/states" title="Status Pengiriman"}

## Referensi API

::api{component="BubbleChat"}

## Interaksi Keyboard & Aksesibilitas

::keyboard{component="bubble-chat"}

## Status Verifikasi E2E

::status{component="bubble-chat"}
