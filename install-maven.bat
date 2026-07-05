@echo off
setlocal enabledelayedexpansion

echo Installing Maven...
cd /d C:\
powershell -Command ^
  "$ProgressPreference='SilentlyContinue'; " ^
  "Invoke-WebRequest -Uri 'https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip' -OutFile maven.zip; " ^
  "Expand-Archive -Path maven.zip -DestinationPath . -Force; " ^
  "Rename-Item -Path 'apache-maven-3.9.6' -NewName 'maven' -Force;"

echo Adding Maven to PATH...
setx MAVEN_HOME C:\maven
setx PATH "!PATH!;C:\maven\bin"

echo Verifying Maven installation...
C:\maven\bin\mvn -version

echo Maven installation complete!
pause
