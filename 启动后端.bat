@echo off
chcp 936 >nul
title env-sys 后端一键启动
cd /d %~dp0

echo ================================================
echo    env-sys 后端启动（端口8080）
echo ================================================
echo.

set "MVN="
where mvn >nul 2>nul && set "MVN=mvn"

rem ---- 系统 PATH 没有 mvn 时，自动查找 IDEA 内置的 Maven ----
if not defined MVN (
    for /d %%p in ("C:\Program Files\JetBrains\*") do (
        if exist "%%~fp\plugins\maven\lib\maven3\bin\mvn.cmd" set "MVN=%%~fp\plugins\maven\lib\maven3\bin\mvn.cmd"
    )
)
if not defined MVN (
    for /d %%p in ("C:\Program Files (x86)\JetBrains\*") do (
        if exist "%%~fp\plugins\maven\lib\maven3\bin\mvn.cmd" set "MVN=%%~fp\plugins\maven\lib\maven3\bin\mvn.cmd"
    )
)
if not defined MVN (
    for /d %%p in ("%LOCALAPPDATA%\Programs\*") do (
        if exist "%%~fp\plugins\maven\lib\maven3\bin\mvn.cmd" set "MVN=%%~fp\plugins\maven\lib\maven3\bin\mvn.cmd"
    )
)

rem ---- JAVA_HOME 兜底（没设过才自动找）----
if not defined JAVA_HOME (
    for /d %%p in ("C:\Program Files\BellSoft\LibericaJDK*") do set "JAVA_HOME=%%~fp"
)
if not defined JAVA_HOME (
    for /d %%p in ("C:\Program Files\Java\jdk*") do set "JAVA_HOME=%%~fp"
)
if not defined JAVA_HOME (
    for /d %%p in ("C:\Program Files\Eclipse Adoptium\jdk*") do set "JAVA_HOME=%%~fp"
)

if not defined MVN (
    echo [提示] 没有检测到 mvn 命令，也没有找到 IDEA 内置的 Maven
    echo 推荐方式：在 IDEA 里打开本工程，直接运行 EnvSysApplication 类
    echo.
    pause
    exit /b
)

echo [Maven]     %MVN%
if defined JAVA_HOME echo [JAVA_HOME] %JAVA_HOME%
echo.
echo [启动] 正在编译并启动后端，看到 Tomcat started on port 8080 即成功
echo 注意：如果 IDEA 里已经跑着后端，请先停掉，否则 8080 端口会冲突
echo 关闭本窗口即停止后端
echo.
call "%MVN%" spring-boot:run
pause
