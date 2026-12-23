# Ruang Qur'an

An Indonesian-language Qur'an reader frontend. Read surahs and juz, search verses, browse daily prayers, Asmaul Husna, stories of the 25 prophets, and prayer times based on your location.

## Features

Qur'an Reading: 114 surahs and 30 juz, verse search (Arabic, transliteration, translation, or references like 1:12), audio player, auto-continue to the next surah, print verses or a full surah.

Daily Prayers: collection of prayers grouped by category, search, previous and next navigation, random picker.

Asmaul Husna: 99 names with Arabic text, latin, meaning, and audio. Tap a card to play.

Stories of the 25 Prophets: summary, full story, lessons, Qur'anic references.

Prayer Times: daily prayer schedule based on your location, plus supporting times and Hijri date. Location permission is only requested on this page.

Others: light/dark/auto mode, Arabic and translation font size, transliteration/translation toggles, responsive on mobile and desktop.

## Tech Stack

React, Vite, React Router, Tailwind CSS, lucide-react, motion/react.

## API

All Qur'an data, prayers, Asmaul Husna, prophet stories, and audio are taken from the Quran API built by ojithreew.

Quran API: https://github.com/ojithreew/quran-api

Prayer times use AlAdhan API. City name from coordinates uses Open-Meteo Geocoding.