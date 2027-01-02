Unicode true
!include MUI2.nsh
!define URL "https://midad-51j.pages.dev/"
!define VER "1.0.0"
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\Midad"
Name "مداد"
OutFile "Midad-Windows.exe"
InstallDir "$LOCALAPPDATA\Programs\Midad"
RequestExecutionLevel user
SetCompressor /SOLID lzma
VIProductVersion "1.0.0.0"
VIAddVersionKey /LANG=0 "ProductName" "Midad"
VIAddVersionKey /LANG=0 "FileDescription" "Midad Setup"
VIAddVersionKey /LANG=0 "FileVersion" "${VER}"
VIAddVersionKey /LANG=0 "ProductVersion" "${VER}"
VIAddVersionKey /LANG=0 "LegalCopyright" "Midad"
!define MUI_ICON "midad.ico"
!define MUI_UNICON "midad.ico"
!define MUI_WELCOMEPAGE_TITLE "تنصيب مداد"
!define MUI_WELCOMEPAGE_TEXT "مداد ينفتح بنافذة خاصة بيه ويتحدث وحده.$\r$\n$\r$\nيحتاج متصفح Edge (موجود بويندوز) أو Chrome."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "افتح مداد"
!define MUI_FINISHPAGE_RUN_FUNCTION RunApp
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Arabic"
Var B
; Edge أول، وإذا ماكو فـ Chrome
Function FindB
  SetRegView 64
  StrCpy $B ""
  ReadRegStr $B HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  IfFileExists "$B" done
  StrCpy $B "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
  IfFileExists "$B" done
  ReadRegStr $B HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  IfFileExists "$B" done
  ReadRegStr $B HKCU "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  IfFileExists "$B" done
  StrCpy $B ""
  done:
FunctionEnd
Function RunApp
  StrCmp $B "" 0 +3
  ExecShell "open" "${URL}"
  Return
  Exec '"$B" --app=${URL}'
FunctionEnd
Section
  Call FindB
  SetOutPath "$INSTDIR"
  File "midad.ico"
  StrCmp $B "" 0 ok
  ; بدون Edge ولا Chrome: اختصار للمتصفح الافتراضي
  WriteINIStr "$INSTDIR\midad.url" "InternetShortcut" "URL" "${URL}"
  CreateShortcut "$DESKTOP\مداد.lnk" "$INSTDIR\midad.url" "" "$INSTDIR\midad.ico"
  CreateShortcut "$SMPROGRAMS\مداد.lnk" "$INSTDIR\midad.url" "" "$INSTDIR\midad.ico"
  Goto reg
  ok:
  CreateShortcut "$DESKTOP\مداد.lnk" "$B" "--app=${URL}" "$INSTDIR\midad.ico"
  CreateShortcut "$SMPROGRAMS\مداد.lnk" "$B" "--app=${URL}" "$INSTDIR\midad.ico"
  reg:
  WriteUninstaller "$INSTDIR\uninstall.exe"
  WriteRegStr HKCU "${UN}" "DisplayName" "مداد"
  WriteRegStr HKCU "${UN}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UN}" "Publisher" "Midad"
  WriteRegStr HKCU "${UN}" "DisplayIcon" "$INSTDIR\midad.ico"
  WriteRegStr HKCU "${UN}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegDWORD HKCU "${UN}" "NoModify" 1
  WriteRegDWORD HKCU "${UN}" "NoRepair" 1
SectionEnd
Section "Uninstall"
  Delete "$DESKTOP\مداد.lnk"
  Delete "$SMPROGRAMS\مداد.lnk"
  Delete "$INSTDIR\midad.ico"
  Delete "$INSTDIR\midad.url"
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UN}"
SectionEnd
