; The ship models for SC-Dashboard, an optional separate installer, for Inno Setup 6.
; Build it with `npm run build -- --ships` (scripts/build.js), which passes AppVersion and
; BuildDir. The models are Cloud Imperium Games' property, so they are not part of the
; main installer, which is code-signed; this one is not signed and carries only pictures
; and 3D files (no program code). It installs into the app's data folder, where the app
; looks for them first, so it needs no administrator rights.

#ifndef AppVersion
  #error Build this with "npm run build -- --ships", not by compiling this file directly.
#endif

[Setup]
; Never change AppId: Windows uses it to recognize upgrades of the same pack.
AppId={{5E0B3C7A-6C1D-4B8E-9A52-2F7D0C41E9B3}
AppName=SC-Dashboard ship models
AppVersion={#AppVersion}
AppPublisher=Aur1n
AppPublisherURL=https://github.com/Aur1n/SC-Dashboard
VersionInfoVersion={#FileVersion}
VersionInfoProductName=SC-Dashboard ship models
VersionInfoDescription=SC-Dashboard ship models Setup
SourceDir=..
DefaultDirName={userappdata}\SC-Dashboard\ships
DisableDirPage=yes
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
UsedUserAreasWarning=no
ArchitecturesAllowed=x64compatible
MinVersion=10.0
OutputBaseFilename=SC-Dashboard-Ships-Setup-{#AppVersion}
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
CreateUninstallRegKey=yes

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Messages]
WelcomeLabel2=This adds the ship pictures and 3D holograms to SC-Dashboard (install SC-Dashboard first).%n%nThe ship models are made from Star Citizen's own files and belong to Cloud Imperium Games. This is a fan project, not affiliated with or endorsed by Cloud Imperium Games.

[Files]
Source: "{#BuildDir}\ships-setup\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
