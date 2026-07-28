# wview_rag_5

 Version: 0.9.3

 date    : 2026/07/28

 update :

***

C++ Rust Webview2 , Windows RAG SQLite React OpenRouter

* SQLite DB
* rustc 1.93.0
* LLVM CLang
* visual studio 2026 community
* embedding: Gemini-embedding-001
* node 24
* windows11

***
### vector data add

https://github.com/kuc-arc-f/rust_5ex/tree/main/rag_5sql

***
### Image

* chat

![img1](/images/wview_rag_2_1_2.png)

* history

![img1](/images/wview_rag_2_2.png)

***
### related

https://github.com/llvm/llvm-project

***
* example.db
* rag_5sql/example.db copy

***
* .env
```
OPENROUTER_API_KEY=
OPENROUTER_MODEL=deepseek/deepseek-v4-flash
GEMINI_API_KEY=
```
***
### Rust LIB build

```
cargo build
cp target\debug\sample2.dll .
```

***
### vcpkg install

```
vcpkg install webview2:x64-windows
vcpkg install nlohmann-json:x64-windows
vcpkg install curl:x64-windows
vcpkg install cpr:x64-windows
```
***
### front build

```
npm i
npm run build
```

***
### C++ build

```
clang++ -target x86_64-pc-windows-msvc -m64 -std=c++17 -O2 main.cpp -o wview_rag_5.exe ^
  -I/prog/vcpkg/installed/x64-windows/include ^
  -L/prog/vcpkg/installed/x64-windows/lib ^
  -lWebView2Loader.dll -luser32 -lgdi32 -lole32 -loleaut32 -llibcurl -lcpr

```

* OR
```
build.bat
```

***
* start
```
.\wview_rag_5.exe
```

***
### blog

https://zenn.dev/knaka0209/scraps/30ab243ccfe147

***
### version

* VER_0_9_3: release page, README: embed add etc 
* VER_0_9_2: fix, Layout change, home (React)
* VER_0_9_1: new

***
