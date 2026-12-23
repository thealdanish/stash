@echo off
echo Enabling unsigned CEP extensions (PlayerDebugMode)...
reg add "HKCU\Software\Adobe\CSXS.9"  /v PlayerDebugMode /t REG_SZ /d 1 /f
reg add "HKCU\Software\Adobe\CSXS.10" /v PlayerDebugMode /t REG_SZ /d 1 /f
reg add "HKCU\Software\Adobe\CSXS.11" /v PlayerDebugMode /t REG_SZ /d 1 /f
reg add "HKCU\Software\Adobe\CSXS.12" /v PlayerDebugMode /t REG_SZ /d 1 /f
echo.
echo Done! Ab "Stash" folder ko CEP extensions folder me daalo:
echo %%APPDATA%%\Adobe\CEP\extensions\
echo Phir After Effects restart karo -^> Window -^> Extensions -^> Stash
echo.
pause
