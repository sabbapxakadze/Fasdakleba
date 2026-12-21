# 0001 - App stack: Expo + React Native + TypeScript

Status: Proposed - 2026-12-21 (waiting for the owner's approval)

## Context

The app is iOS first, with a website and Android possible later. The owner develops on Windows 11 and has an iPhone. No Mac was mentioned. The owner already knows TypeScript, Zod contracts and Feature-Sliced Design from an earlier project.

## Decision

Use Expo with React Native and TypeScript. During development the app runs on the owner's iPhone through Expo Go, which needs no Apple Developer account. FSD layers, Zod contracts and a two-tier token system carry over from the earlier project, with tokens as a typed theme object instead of CSS variables.

## Consequences

- One codebase can reach Android later. A website would be a separate app (or Expo web) on the same Supabase backend.
- **Windows has no iOS simulator.** UI is checked on the iPhone, the web preview or an Android emulator, and each check says which one.
- Expo Go runs only the native libraries it ships with, and the project's SDK version must match the Expo Go version in the App Store (Expo docs, via search summary, not read in full). Anything needing other native code requires a development build.
- Installing a development build on a real iPhone, TestFlight and the App Store need the paid Apple Developer Program (USD 99 a year per Apple's page, read through a summarizing fetch). Apple's guideline 5.1.1(ix) also asks financial-field apps to come from a legal entity, so a company enrollment is the safer route (see the research report).
- Cloud iOS builds (EAS Build) work from Windows. Their free-tier limits and current prices were not verified.
- One reported EAS error on Windows ("iTunes service key is empty") exists in an Apple forum thread. Not reproduced.

## Alternatives rejected

- **Native Swift/SwiftUI:** best iOS feel, but Xcode needs a Mac, which is not available, and it is iOS only.
- **Flutter:** not evaluated. Would mean a new language (Dart) and no reuse of the owner's TypeScript skills.
- **A web app only (PWA):** easiest on Windows, but not an App Store product and weaker on iOS.

## Not verified

Expo Go's current limits on the latest SDK, EAS pricing, and whether a Georgian developer can enroll with Apple (no official country list found).
