#ifndef AppVersion
  #define AppVersion "0.1.0"
#endif
#ifndef PackedDir
  #define PackedDir "..\dist-win\win-unpacked"
#endif

[Setup]
AppId={{8C3E1B74-6A2F-4D91-9E55-2B7C0A14F8D3}
AppName=ROB RUN Desk
AppVersion={#AppVersion}
AppPublisher=ROB RUN Desk
DefaultDirName={localappdata}\Programs\ROB RUN Desk
DefaultGroupName=ROB RUN Desk
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
CloseApplications=yes
UninstallDisplayIcon={app}\ROB RUN Desk.exe
OutputDir=..\artifacts
OutputBaseFilename=ROBRUNDesk-Setup-v{#AppVersion}
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
SetupLogging=yes
SetupIconFile=..\assets\icon.ico

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional icons:"; Flags: unchecked

[Files]
Source: "{#PackedDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\ROB RUN Desk"; Filename: "{app}\ROB RUN Desk.exe"
Name: "{autodesktop}\ROB RUN Desk"; Filename: "{app}\ROB RUN Desk.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\ROB RUN Desk.exe"; Description: "Launch ROB RUN Desk"; Flags: nowait postinstall skipifsilent
