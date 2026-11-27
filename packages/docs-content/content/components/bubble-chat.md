---
title: BubbleChat
family: Umpan Balik
apg:
order: 5
---

# BubbleChat (Gelembung Pesan)

Komponen `BubbleChat` menampilkan percakapan pesan masuk (`incoming`) dan pesan keluar (`outgoing`) beserta status kegagalan pengiriman (`error`).

## Contoh

:::scenario{id="bubble-chat/basic" title="Percakapan Dasar"}
Gunakan prop `direction` (`incoming` atau `outgoing`) untuk membedakan pengirim pesan.
:::

:::scenario{id="bubble-chat/states" title="Status Pengiriman"}
Gunakan `state="error"` untuk menandai pesan yang gagal terkirim.
:::

## Referensi API

::api{component="BubbleChat"}

## Aksesibilitas & Keyboard

::keyboard{component="bubble-chat"}

::status{component="bubble-chat"}
