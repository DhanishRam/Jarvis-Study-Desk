!macro NSIS_HOOK_PREINSTALL
  IfFileExists "$INSTDIR\jarvis.exe" 0 study_ready
  IfFileExists "$INSTDIR\sidecar\study-desk.json" study_ready
  MessageBox MB_OK|MB_ICONSTOP "Another Jarvis installation uses this directory. Choose a different folder for Jarvis Study Desk." /SD IDOK
  Abort
  study_ready:
!macroend
