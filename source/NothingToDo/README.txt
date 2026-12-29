================================================================================
                          NOTHINGTODO v2.17.0 - USER GUIDE
                 Community: https://discord.gg/clonmarket
                 Owner Discord: n4thingtodo
================================================================================

1. SYSTEM REQUIREMENTS
--------------------------------------------------------------------------------
- Operating System: Windows 10 / Windows 11 (64-bit).
- Microsoft Edge WebView2 Runtime (pre-installed on Windows 11; on Windows 10,
  download the Evergreen Bootstrapper from Microsoft if missing).
- Node.js 20+ (ONLY required for 2 modules: Place Auto Uploader and Model Auto
  Uploader; the remaining 38 modules run natively inside the .exe with no extra
  dependencies).
- Antivirus & Anti-Reverse-Engineering Notice: NOTHINGTODO.exe is obfuscated
  with garble, uses AES-256-GCM encrypted embedded assets, and includes PE/Kernel
  anti-debug protection. If Windows Defender flags an unfamiliar packed binary,
  add the folder to Exclusions. Do NOT attach debuggers or RE tools (x64dbg, IDA,
  OllyDbg, WinDbg, etc.), as the protection layer will terminate execution.


2. WORKSPACE DIRECTORY LAYOUT
--------------------------------------------------------------------------------
  NOTHINGTODO.exe           Main executable (contains Desktop GUI & CLI Engine)
  README.txt                English user manual (this file)
  HUONG_DAN_SU_DUNG.txt     Vietnamese user manual
  Config\
    EngineConfig.json       CAPTCHA solver keys, proxy, retry, timeout, webhook
    OutputFormat.json       Output line format templates per module
    UIConfig.json           Desktop UI settings (theme, language, favorites)
  Input\
    Cookies.txt             One .ROBLOSECURITY cookie per line (or user:pass:cookie)
    Proxies.txt             One proxy per line (ip:port, user:pass@ip:port, URL)
    Combos.txt              username:password format
    Upc.txt                 username:password:cookie format
    Upg.txt                 username:gamepass_url_or_id format
    Gamepasses.txt          Target gamepass URLs / IDs
    GroupIds.txt            One Group ID per line
    RproCookies.txt         RoPro cookies used by RoPro Rep Botter
    Usernames.txt           Target usernames (one per line) for Account Sniper
    UploaderAssets\
      PlaceUploader\        Place your .rbxl files here for Place Auto Uploader
      RbxmUploader\         Place your .rbxm files here for Model Auto Uploader
  Internal\
    NtdUploader.js          Node helper script for Place/Model uploads
  Output\                   Generated results and hit logs per module


3. QUICK START (3 STEPS)
--------------------------------------------------------------------------------
Step 1: Open Config\EngineConfig.json (or use the Settings view inside the app):
  - Enter your CAPTCHA solver API keys under "Solvers_Keys":
    Rosolve, Devious, Cds, Cds2, Funbypass, Wtfsolver, Solvex, Anysolver.
  - Set "DefaultSolver" to your preferred provider (for example, "Rosolve").
  - If using proxies, keep "ProxyTest": true and paste proxies into
    Input\Proxies.txt.
  - Adjust "DefaultThreads" (default 50), "RetryCount" (default 3),
    "RetryDelay" (seconds), "Webhook" (Discord Webhook URL), or
    "openrouter_api_key".

Step 2: Populate the matching input file(s) inside Input\:
  - Cookie tasks: paste cookies into Input\Cookies.txt.
  - Combo checker / converter: paste username:password into Input\Combos.txt.
  - Password/account updates: paste into Input\Upc.txt (or Input\Cookies.txt).

Step 3: Launch NOTHINGTODO.exe:
  - Desktop GUI mode: double-click NOTHINGTODO.exe.
  - Pick any module from the left sidebar or press Ctrl+K to open the Command
    Palette and jump directly to any of the 40 modules.
  - Configure options -> click Execute (or Ctrl+Enter) -> monitor live ANSI
    logs and % PASS telemetry in the top bar / Runtime console.


4. DESKTOP KEYBOARD SHORTCUTS
--------------------------------------------------------------------------------
  Ctrl+K / Cmd+K       Open Command Palette (jump to any of 40 modules/folders)
  Ctrl+F / Cmd+F       Focus module search bar in Sidebar
  Ctrl+Enter           Execute active module from Configure tab
  Esc                  Clear active search / close Palette or Drawer


5. ALL 40 INCLUDED MODULES
--------------------------------------------------------------------------------
[01] ACCOUNTS & CHECKERS (11 modules)
  - Account Checker          Auto check combo list and scrape account hits
  - Account Generator        Mass generate Roblox accounts/cookies (--amount)
  - Account Humanizer        Humanize Roblox accounts for realistic profiles
  - Cookie Checker           Validate live cookies and scrape account info
  - Cookie Refresher         Refresh cookies to extend session lifetime
  - Email Verifier           Mass email-verify accounts from cookie pool
  - Mass Description Changer Set profile description across all cookies
  - Password Changer         Batch password changer for Roblox accounts
  - Phone Verifier           Mass phone-verify cookies (supports 5sim API key)
  - UpcToCookie              Convert username:password combos into cookies
  - Warning Bypasser         Reactivate lightly moderated accounts from cookies

[02] SOCIAL & PROFILE (6 modules)
  - Link Setter              Set social network links across accounts
  - Mass Display Changer     Batch update display names across cookies
  - Mass Follower            Mass follow a target user (requires CAPTCHA solver)
  - Mass Friender            Send friend requests from cookie pool
  - Mass Up/Down Voter       Like/Dislike target asset from cookie pool
  - RoPro Rep Botter         Add or remove RoPro profile reputation

[03] GROUPS, ASSETS & UPLOADERS (11 modules)
  - Asset Inserter           Insert an asset into each cookie inventory
  - Clothing Scraper         Download all group shirt/pants templates (.png)
  - Group Botter             Mass join a target group (requires CAPTCHA solver)
  - Group Forum Spammer      Mass join group and post messages on group wall
  - Group Shout Liker        Like group shouts/announcements from cookie pool
  - Group Sniper             Scan for unclaimed/empty groups
  - Mass Favorite            Favorite an asset or bundle from cookie pool
  - Mass Leaver              Mass leave a target Group ID
  - Model Auto Uploader      Batch upload .rbxm files (requires Node.js 20+ & Input\UploaderAssets\RbxmUploader)
  - Place Auto Uploader      Batch upload .rbxl files (requires Node.js 20+ & Input\UploaderAssets\PlaceUploader)
  - Place Mass Favorite      Favorite a target place/experience from cookie pool

[04] MONETIZATION & UTILITIES (7 modules)
  - Account Sniper           Scan and claim short/available usernames from Usernames.txt
  - Gamepass Buyer           Buy gamepasses listed in Upg.txt / Gamepasses.txt
  - Gamepass Generator       Create gamepasses on a place from each cookie
  - Mass Reporter            Mass report a target from cookie pool
  - Private Server Generator Generate VIP/Private server links for a place
  - Robux Drainer            Transfer/drain Robux from cookies to target asset
  - Visit Farm               Generate place visits using cookie accounts

[05] DIAGNOSTICS, AI & SYSTEM (5 modules)
  - Check Solver Balance     Query live status & balance for configured CAPTCHA solvers
  - Discord RPC & Webhook    Test Discord Rich Presence (IPC) and Webhook embeds
  - Input & Output Audit     Verify Input\*.txt files, Internal\NtdUploader.js, OutputFormat.json
  - OpenRouter AI Utility    Run LLM prompts using configured OpenRouter API key
  - Run Diagnostics          Concurrent proxy latency probe & solver health check


6. COMMAND-LINE INTERFACE (CLI / AUTOMATION)
--------------------------------------------------------------------------------
Run NOTHINGTODO.exe directly from CMD or PowerShell without opening the GUI:
  NOTHINGTODO.exe --engine
  NOTHINGTODO.exe --list-modules
  NOTHINGTODO.exe --tool "Input & Output Audit"
  NOTHINGTODO.exe --tool "Run Diagnostics" --threads 50
  NOTHINGTODO.exe --tool "Account Generator" --amount 10 --threads 20


7. TROUBLESHOOTING
--------------------------------------------------------------------------------
- Blank window / WebView2 missing: Install Microsoft Edge WebView2 Runtime (x64).
- Place/Model Auto Uploader reports node missing: Install Node.js 20+ from
  https://nodejs.org and verify `node -v` works in CMD.
- Proxy failures / timeouts: Run "Run Diagnostics" first to filter live proxies
  into Output\Diagnostics\WorkingProxies.txt and copy them to Input\Proxies.txt.
- Solver fails: Run "Check Solver Balance" to verify your API key, balance, and
  case-sensitive "DefaultSolver" name in Config\EngineConfig.json (e.g.
  "Rosolve", "Funbypass", "Solvex", "Anysolver").
- Support, updates & community:
  + Discord Server: https://discord.gg/clonmarket
  + Owner Discord:  n4thingtodo
================================================================================
