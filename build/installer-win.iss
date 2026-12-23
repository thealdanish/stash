; Stash - one-click Windows installer (Inno Setup 6)
; Build:  iscc /DOutName=Stash-Setup-win build\installer-win.iss
#define MyAppName "Stash"
#define MyAppVersion "1.0.2"
#define BundleId "com.aldanish.stash"
#ifndef OutName
  #define OutName "Stash-Setup-win"
#endif

[Setup]
AppId={{B3A6D0F2-62C1-4C6E-9E0B-51A7D4C08E21}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} {#MyAppVersion}
AppPublisher=Al Danish
DefaultDirName={userappdata}\Adobe\CEP\extensions\Stash
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableReadyPage=no
DirExistsWarning=no
UninstallFilesDir={localappdata}\StashPanel
UninstallDisplayName={#MyAppName} (After Effects panel)
UninstallDisplayIcon={localappdata}\StashPanel\stash.ico
SetupIconFile=stash.ico
OutputDir=..\dist
OutputBaseFilename={#OutName}
Compression=lzma2/max
SolidCompression=yes
PrivilegesRequired=lowest
WizardStyle=modern
MinVersion=10.0

[Files]
Source: "..\extension\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "stash.ico"; DestDir: "{localappdata}\StashPanel"; Flags: ignoreversion

[Registry]
; lets After Effects load the panel
Root: HKCU; Subkey: "Software\Adobe\CSXS.9";  ValueType: string; ValueName: "PlayerDebugMode"; ValueData: "1"
Root: HKCU; Subkey: "Software\Adobe\CSXS.10"; ValueType: string; ValueName: "PlayerDebugMode"; ValueData: "1"
Root: HKCU; Subkey: "Software\Adobe\CSXS.11"; ValueType: string; ValueName: "PlayerDebugMode"; ValueData: "1"
Root: HKCU; Subkey: "Software\Adobe\CSXS.12"; ValueType: string; ValueName: "PlayerDebugMode"; ValueData: "1"
Root: HKCU; Subkey: "Software\Adobe\CSXS.13"; ValueType: string; ValueName: "PlayerDebugMode"; ValueData: "1"
Root: HKCU; Subkey: "Software\Adobe\CSXS.14"; ValueType: string; ValueName: "PlayerDebugMode"; ValueData: "1"

[UninstallDelete]
Type: filesandordirs; Name: "{app}"

[Messages]
WelcomeLabel2=This will install [name] into Adobe After Effects.%n%nPlease close After Effects before continuing.
FinishedLabel=[name] is installed.%n%n1. Open After Effects%n2. Edit > Preferences > Scripting && Expressions: tick "Allow Scripts to Write Files and Access Network"%n3. Window > Extensions > Stash

[Code]
function IsAERunning(): Boolean;
var
  ResultCode: Integer;
begin
  Result := False;
  if Exec(ExpandConstant('{cmd}'), '/C tasklist /FI "IMAGENAME eq AfterFX.exe" | find /I "AfterFX.exe" >nul',
          '', SW_HIDE, ewWaitUntilTerminated, ResultCode) then
    Result := (ResultCode = 0);
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = wpReady then
    while IsAERunning() do
    begin
      if MsgBox('After Effects is open. Please save your work and close it, then press Retry.',
                mbError, MB_RETRYCANCEL) = IDCANCEL then
      begin
        Result := False;
        Exit;
      end;
    end;
end;

{ Two copies of the same panel clash inside After Effects. Any earlier copy,
  whatever its folder is called, is MOVED (never deleted) to CEP\Stash-old-copies. }
function MoveOldCopies(): String;
var
  Root, Keep, Dir: String;
  Xml: AnsiString;
  FR: TFindRec;
  Found: TStringList;
  I: Integer;
begin
  Result := '';
  Root := ExpandConstant('{userappdata}\Adobe\CEP\extensions');
  Keep := ExpandConstant('{userappdata}\Adobe\CEP\Stash-old-copies');
  Found := TStringList.Create;
  try
    if FindFirst(Root + '\*', FR) then
    try
      repeat
        if ((FR.Attributes and FILE_ATTRIBUTE_DIRECTORY) <> 0) and (FR.Name <> '.') and (FR.Name <> '..') then
          if LoadStringFromFile(Root + '\' + FR.Name + '\CSXS\manifest.xml', Xml) then
            if (Pos('"{#BundleId}"', String(Xml)) > 0) or (CompareText(FR.Name, 'Stash') = 0) then
              Found.Add(FR.Name);
      until not FindNext(FR);
    finally
      FindClose(FR);
    end;
    for I := 0 to Found.Count - 1 do
    begin
      ForceDirectories(Keep);
      Dir := Keep + '\' + Found[I] + '-' + GetDateTimeString('yyyymmdd-hhnnss', #0, #0);
      if not RenameFile(Root + '\' + Found[I], Dir) then
        Result := 'An older copy of Stash is in use. Please close After Effects and run this installer again.';
    end;
  finally
    Found.Free;
  end;
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  Result := MoveOldCopies();
end;
