import { useState, useMemo } from "react";
import { 
  Check, 
  Copy, 
  Search, 
  Settings, 
  Terminal, 
  Sliders, 
  Layers, 
  Download, 
  Sparkles, 
  Cpu, 
  ShieldCheck, 
  HelpCircle, 
  Info, 
  ExternalLink, 
  FileCode, 
  RotateCcw, 
  CheckCircle2, 
  SlidersHorizontal, 
  AlertCircle,
  FolderOpen,
  GitFork,
  BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CMakeOption, PresetName, BuildEnvironment } from "./types";
import { initialOptions, getPresetOptions } from "./optionsData";

export default function App() {
  const [options, setOptions] = useState<CMakeOption[]>(() => [...initialOptions]);
  const [currentPreset, setCurrentPreset] = useState<PresetName>("Standard/Full");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  
  // Environment state
  const [env, setEnv] = useState<BuildEnvironment>({
    buildDir: "../curl-build",
    generator: "Default",
    architecture: "x64",
    buildType: "Release",
    installPrefix: "/usr/local",
    useFallback313: false,
    useFallback315: false
  });

  // Active tab in terminal panel
  const [activeTab, setActiveTab] = useState<"cli" | "cmake-integration" | "info">("cli");

  // Handle Preset Select
  const handlePresetChange = (preset: PresetName) => {
    setCurrentPreset(preset);
    if (preset !== "Custom") {
      setOptions(getPresetOptions(preset, initialOptions));
    }
  };

  // Handle Singular Toggle / Change
  const updateOptionValue = (key: string, newValue: string) => {
    setCurrentPreset("Custom");
    setOptions(prev => 
      prev.map(opt => opt.key === key ? { ...opt, value: newValue } : opt)
    );
  };

  // Reset to default
  const handleReset = () => {
    setOptions([...initialOptions]);
    setCurrentPreset("Standard/Full");
    setEnv({
      buildDir: "../curl-build",
      generator: "Default",
      architecture: "x64",
      buildType: "Release",
      installPrefix: "/usr/local",
      useFallback313: false,
      useFallback315: false
    });
  };

  // Filtered Options
  const filteredOptions = useMemo(() => {
    return options.filter(opt => {
      const matchesSearch = 
        opt.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
        opt.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === "ALL" || opt.category === selectedCategory;
      const matchesAdvanced = showAdvanced ? true : !opt.isAdvanced;
      
      return matchesSearch && matchesCategory && matchesAdvanced;
    });
  }, [options, searchTerm, selectedCategory, showAdvanced]);

  // Compute protocol lists dynamically
  const computedStatus = useMemo(() => {
    const isSslEnabled = options.find(o => o.key === "CURL_ENABLE_SSL")?.value === "ON";
    const isHttpOnly = options.find(o => o.key === "HTTP_ONLY")?.value === "ON";
    const disableFtp = options.find(o => o.key === "CURL_DISABLE_FTP")?.value === "ON";
    const disableWebsockets = options.find(o => o.key === "CURL_DISABLE_WEBSOCKETS")?.value === "ON";
    const useOpenSsl = options.find(o => o.key === "CURL_USE_OPENSSL")?.value === "ON";
    const useSchannel = options.find(o => o.key === "CURL_USE_SCHANNEL")?.value === "ON";
    const useMbedTls = options.find(o => o.key === "CURL_USE_MBEDTLS")?.value === "ON";
    const useWolfSsl = options.find(o => o.key === "CURL_USE_WOLFSSL")?.value === "ON";
    const useBrotli = options.find(o => o.key === "CURL_BROTLI")?.value !== "OFF";
    const useZstd = options.find(o => o.key === "CURL_ZSTD")?.value !== "OFF";
    const useZlib = options.find(o => o.key === "CURL_ZLIB")?.value !== "OFF";
    const useNgHttp2 = options.find(o => o.key === "USE_NGHTTP2")?.value === "ON";

    const protocols: string[] = ["HTTP"];
    if (isSslEnabled) protocols.push("HTTPS");
    if (useNgHttp2) protocols.push("HTTP/2");
    
    if (!isHttpOnly) {
      if (!disableFtp) {
        protocols.push("FTP");
        if (isSslEnabled) protocols.push("FTPS");
      }
      protocols.push("FILE", "DICT", "GOPHER", "IMAP", "POP3", "RTSP", "SMTP", "TELNET", "TFTP", "SMB");
    }
    
    if (!disableWebsockets) {
      protocols.push("WS");
      if (isSslEnabled) protocols.push("WSS");
    }

    const helpers: string[] = [];
    if (useZlib) helpers.push("Zlib");
    if (useBrotli) helpers.push("Brotli");
    if (useZstd) helpers.push("Zstd");
    if (useNgHttp2) helpers.push("HTTP/2 (nghttp2)");

    let activeTls = "None";
    if (isSslEnabled) {
      if (useOpenSsl) activeTls = "OpenSSL";
      else if (useSchannel) activeTls = "Schannel (Windows)";
      else if (useMbedTls) activeTls = "MbedTLS";
      else if (useWolfSsl) activeTls = "WolfSSL";
      else activeTls = "Detected/Dynamic";
    }

    return { protocols, helpers, activeTls };
  }, [options]);

  // Generate CMake Configure/Build/Install CLI Strings
  const generatedCommands = useMemo(() => {
    const list: string[] = [];
    
    // We add all configured parameters that differ from standard defaults or are important explicitly
    options.forEach(opt => {
      // If of boolean type
      if (opt.type === "boolean") {
        if (opt.value !== opt.defaultValue) {
          list.push(`-D${opt.key}=${opt.value}`);
        } else if (opt.key === "CURL_ENABLE_SSL" || opt.key === "HTTP_ONLY" || opt.key === "BUILD_SHARED_LIBS") {
          // Explicitly push these major toggles anyway for visual clarity in CLI output
          list.push(`-D${opt.key}=${opt.value}`);
        }
      } else {
        // choice or string keys
        if (opt.value !== opt.defaultValue || opt.key === "CURL_CA_BUNDLE") {
          list.push(`-D${opt.key}="${opt.value}"`);
        }
      }
    });

    if (env.installPrefix !== "/usr/local") {
      list.push(`-DCMAKE_INSTALL_PREFIX="${env.installPrefix}"`);
    }

    // Generator flags
    if (env.generator !== "Default") {
      list.push(`-G "${env.generator}"`);
      if (env.generator.startsWith("Visual Studio") && env.architecture) {
        list.push(`-A ${env.architecture}`);
      }
    }

    // Combine parameters into final lines
    let configStr = "";
    let setupLines = "";
    
    if (env.useFallback313) {
      // old directory creation fallback
      setupLines = `mkdir -p ${env.buildDir} && cd ${env.buildDir}\n`;
      configStr = `cmake .. \\\n  ${list.join(" \\\n  ")}`;
    } else {
      configStr = `cmake -B ${env.buildDir} \\\n  ${list.join(" \\\n  ")}`;
    }

    const buildStr = `cmake --build ${env.buildDir} --config ${env.buildType}`;
    
    let installStr = "";
    if (env.useFallback315) {
      installStr = `cd ${env.buildDir} && make install`;
    } else {
      installStr = `cmake --install ${env.buildDir} --config ${env.buildType}`;
    }

    return {
      setupLines,
      configStr,
      buildStr,
      installStr
    };
  }, [options, env]);

  // Generate Integration Code snippet
  const generatedIntegrationSnippets = useMemo(() => {
    // Collect active components for find_package based on enabled features
    const comps: string[] = [];
    const isSsl = options.find(o => o.key === "CURL_ENABLE_SSL")?.value === "ON";
    const useOpenSsl = options.find(o => o.key === "CURL_USE_OPENSSL")?.value === "ON";
    const useSchannel = options.find(o => o.key === "CURL_USE_SCHANNEL")?.value === "ON";
    const useBrotli = options.find(o => o.key === "CURL_BROTLI")?.value !== "OFF";
    const useZstd = options.find(o => o.key === "CURL_ZSTD")?.value !== "OFF";
    const useNgHttp2 = options.find(o => o.key === "USE_NGHTTP2")?.value === "ON";

    if (isSsl) comps.push("HTTPS");
    if (useNgHttp2) comps.push("HTTP2");
    if (!options.find(o => o.key === "CURL_DISABLE_FTP")?.value) comps.push("FTP");
    if (!options.find(o => o.key === "CURL_DISABLE_WEBSOCKETS")?.value) comps.push("WEBSOCKETS");
    
    const componentsStr = comps.length > 0 ? ` COMPONENTS ${comps.join(" ")}` : "";
    const optionalComps = [];
    if (useBrotli) optionalComps.push("brotli");
    if (useZstd) optionalComps.push("zstd");
    const optionalCompsStr = optionalComps.length > 0 ? `\n# Check optional modules\nfind_package(CURL OPTIONAL_COMPONENTS ${optionalComps.join(" ")})` : "";

    return `# Add this to your main project's CMakeLists.txt to link against libcurl

cmake_minimum_required(VERSION 3.14)
project(MyClientService)

# Dynamic locate on target platform
find_package(CURL 8.12.0 REQUIRED${componentsStr})${optionalCompsStr}

add_executable(my_service_app main.cpp)

# Link cleanly (this handles dependencies, headers and libraries automatically)
target_link_libraries(my_service_app PRIVATE CURL::libcurl)
`;
  }, [options]);

  const handleCopy = (text: string, section: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => {
      setCopiedSection(null);
    }, 2000);
  };

  const categories = ["ALL", "Build Options", "CA Bundle", "Enabling Features", "Disabling Features", "Dependencies"];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-teal-500/30 selection:text-teal-200">
      
      {/* Header Banner */}
      <header className="border-b border-slate-800 bg-slate-905/80 backdrop-blur-md sticky top-0 z-50 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-teal-500/10 rounded-xl border border-teal-500/30 text-teal-400">
              <Terminal className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white font-sans">Curl CMake Builder</h1>
                <span className="text-[10px] uppercase font-mono bg-teal-500/10 text-teal-400 px-2 py-0.5 rounded-full border border-teal-500/20 font-semibold">
                  v8.12.0 Reference
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 font-sans leading-none">
                Interactive compiler configuration and command suite script generator for cross-platform CURL.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg border border-slate-800 transition-all font-medium cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All Checks
            </button>
            <a
              href="https://curl.se/docs/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-teal-400 hover:text-teal-300 bg-teal-500/5 hover:bg-teal-500/10 rounded-lg border border-teal-500/20 transition-all font-medium"
            >
              CURL Docs
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* LEFT COLUMN: Controls & Configurator (7 cols on lg) */}
        <section className="col-span-1 lg:col-span-7 flex flex-col gap-6">
          
          {/* Preset Selector Banner */}
          <div className="bg-slate-950/40 rounded-2xl border border-slate-800/80 p-5">
            <div className="flex items-center gap-2 mb-3.5">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-semibold tracking-wide uppercase text-slate-400 font-sans">
                Quick Configurations & Presets
              </h2>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                {
                  id: "Standard/Full" as PresetName,
                  label: "Standard SSL",
                  desc: "Zlib, Brotli, Zstd, & OpenSSL TLS suite enabled",
                  icon: Layers,
                  color: "border-teal-500 hover:border-teal-400 text-teal-400"
                },
                {
                  id: "HTTP Only" as PresetName,
                  label: "HTTP/S Only",
                  desc: "Disables FTP, Mail protocols. Minimal bundle size",
                  icon: Cpu,
                  color: "border-sky-500 hover:border-sky-450 text-sky-400"
                },
                {
                  id: "Windows Native" as PresetName,
                  label: "Win Schannel",
                  desc: "Unicode flags, SSPI, WinIDN, & native Schannel secure TLS",
                  icon: Settings,
                  color: "border-blue-500 hover:border-blue-450 text-blue-400"
                },
                {
                  id: "Secure OpenSSL" as PresetName,
                  label: "Hardened TLS",
                  desc: "HSTS engine, fallback security, local searches bundled",
                  icon: ShieldCheck,
                  color: "border-rose-500 hover:border-rose-450 text-rose-400"
                }
              ].map(p => {
                const isSelected = currentPreset === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handlePresetChange(p.id)}
                    className={`flex flex-col text-left p-3.5 rounded-xl border transition-all relative overflow-hidden group hover:scale-[1.02] cursor-pointer ${
                      isSelected 
                        ? "bg-slate-800/60 border-slate-500 shadow-lg shadow-black/30" 
                        : "bg-slate-900/40 border-slate-800/80 hover:bg-slate-850"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full gap-2">
                      <p className={`text-xs font-bold font-sans ${isSelected ? "text-white" : "text-slate-300"}`}>
                        {p.label}
                      </p>
                      <p.icon className={`h-3.5 w-3.5 ${isSelected ? "text-teal-400" : "text-slate-500 group-hover:text-slate-400"}`} />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 leading-normal font-sans">
                      {p.desc}
                    </p>
                    {isSelected && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-400 animate-pulse" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Configurator Suite */}
          <div className="bg-slate-950/40 rounded-2xl border border-slate-800/80 p-5 flex flex-col gap-4">
            
            {/* Filter toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800/60">
              <div className="relative flex-1 group">
                <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500 group-focus-within:text-teal-400 transition-colors" />
                <input
                  type="text"
                  placeholder="Filter keys or keywords (e.g. SSL, FTP)..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-905 border border-slate-800/80 rounded-xl py-2 pl-10 pr-4 text-xs font-medium focus:outline-none focus:border-teal-500/50 focus:ring-1 focus:ring-teal-500/20 text-slate-200 placeholder:text-slate-500 font-sans"
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={showAdvanced}
                      onChange={() => setShowAdvanced(!showAdvanced)}
                    />
                    <div className={`w-8 h-4.5 rounded-full transition-colors ${showAdvanced ? "bg-teal-500" : "bg-slate-700"}`} />
                    <div className={`absolute top-0.5 left-0.5 bg-white w-3.5 h-3.5 rounded-full transition-transform ${showAdvanced ? "transform translate-x-3.5" : ""}`} />
                  </div>
                  <span className="text-xs text-slate-400 font-sans font-medium hover:text-slate-350">
                    Show Advanced Flags
                  </span>
                </label>
              </div>
            </div>

            {/* Main scrollable tabs category bar */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-slate-700">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat 
                      ? "bg-slate-800 text-teal-400 border border-teal-500/20" 
                      : "text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* List of Configurable Items */}
            <div className="flex flex-col gap-3 max-h-[580px] overflow-y-auto pr-1">
              <AnimatePresence mode="popLayout">
                {filteredOptions.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-slate-800 rounded-xl"
                  >
                    <AlertCircle className="h-8 w-8 text-slate-600 mb-2" />
                    <p className="text-sm font-semibold text-slate-400 font-sans">No matching CMake options found</p>
                    <p className="text-xs text-slate-500 mt-1 font-sans text-center max-w-sm">
                      Try resetting categories or disabling the "Show Advanced Flags" checkbox filter parameters.
                    </p>
                  </motion.div>
                ) : (
                  filteredOptions.map((opt) => {
                    const isChanged = opt.value !== opt.defaultValue;
                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        key={opt.key}
                        className={`p-4 rounded-xl border transition-all ${
                          isChanged 
                            ? "bg-slate-900/80 border-teal-500/20 shadow-sm" 
                            : "bg-slate-900/30 border-slate-850 hover:bg-slate-900/60"
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-xs font-bold text-white select-all">{opt.key}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded-md font-mono bg-slate-800 text-slate-400 uppercase font-semibold">
                                {opt.category}
                              </span>
                              {opt.isAdvanced && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded-md font-sans bg-amber-500/5 text-amber-400 border border-amber-500/10 uppercase font-semibold">
                                  Advanced
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-sans font-medium">
                              {opt.description}
                            </p>
                          </div>

                          {/* Controls (Input check, choices, etc.) */}
                          <div className="flex items-center gap-3 self-end md:self-start bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60 min-w-[120px] justify-center">
                            {opt.type === "boolean" ? (
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-mono font-bold text-slate-400">OFF</span>
                                <button
                                  type="button"
                                  onClick={() => updateOptionValue(opt.key, opt.value === "ON" ? "OFF" : "ON")}
                                  className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border border-slate-700 transition-all duration-200 outline-none ${
                                    opt.value === "ON" ? "bg-teal-500" : "bg-slate-800"
                                  }`}
                                >
                                  <span
                                    className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                                      opt.value === "ON" ? "translate-x-5 mt-0.5" : "translate-x-1 mt-0.5"
                                    }`}
                                  />
                                </button>
                                <span className="text-[10px] font-mono font-bold text-teal-400">ON</span>
                              </div>
                            ) : opt.type === "choice" ? (
                              <select
                                value={opt.value}
                                onChange={e => updateOptionValue(opt.key, e.target.value)}
                                className="bg-slate-905 border border-slate-850 rounded-md py-1 px-2.5 text-xs font-mono font-bold text-teal-400 focus:outline-none focus:border-teal-500/50"
                              >
                                {opt.choices?.map(ch => (
                                  <option key={ch} value={ch} className="bg-slate-900 text-slate-300">
                                    {ch}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                value={opt.value}
                                onChange={e => updateOptionValue(opt.key, e.target.value)}
                                className="w-24 bg-slate-905 border border-slate-850 rounded-md py-1 px-2.5 text-xs font-mono font-semibold text-teal-400 text-center focus:outline-none focus:border-teal-500/50"
                              />
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Interactive Terminal, Target Platform Config, Live Generator */}
        <div className="col-span-1 lg:col-span-5 flex flex-col gap-6 sticky top-24">
          
          {/* Target Environment Configurator Card */}
          <div className="bg-slate-950/40 rounded-2xl border border-slate-800/80 p-5">
            <h2 className="text-sm font-semibold text-white tracking-wide uppercase mb-3 px-1 flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-teal-400" />
              1. Platform Build System Target
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              {/* Build Dir Input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400 font-sans">Build Root Folder</label>
                <div className="relative">
                  <FolderOpen className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={env.buildDir}
                    onChange={e => setEnv(prev => ({ ...prev, buildDir: e.target.value }))}
                    className="w-full bg-slate-905 border border-slate-800/85 rounded-lg py-1.5 pl-8 pr-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              {/* Install Prefix */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400 font-sans">Install Prefix Path</label>
                <input
                  type="text"
                  value={env.installPrefix}
                  onChange={e => setEnv(prev => ({ ...prev, installPrefix: e.target.value }))}
                  className="w-full bg-slate-905 border border-slate-800/85 rounded-lg py-1.5 px-2.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-teal-500"
                />
              </div>

              {/* Build Generator Suite Selection */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400 font-sans">CMake Generator (-G)</label>
                <select
                  value={env.generator}
                  onChange={e => setEnv(prev => ({ ...prev, generator: e.target.value }))}
                  className="w-full bg-slate-905 border border-slate-800/85 rounded-lg py-1.5 px-2 text-xs font-sans text-slate-200 focus:outline-none focus:border-teal-500"
                >
                  <option value="Default">Default Toolchain</option>
                  <option value="Unix Makefiles">Unix Makefiles</option>
                  <option value="Ninja">Ninja Compiler</option>
                  <option value="MinGW Makefiles">MinGW Makefiles</option>
                  <option value="NMake Makefiles">NMake Makefiles</option>
                  <option value="Visual Studio 12 2013">Visual Studio 12 2013</option>
                  <option value="Visual Studio 15 2017">Visual Studio 15 2017</option>
                  <option value="Visual Studio 16 2019">Visual Studio 16 2019</option>
                  <option value="Visual Studio 17 2022">Visual Studio 17 2022</option>
                </select>
              </div>

              {/* Build Type Configuration */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400 font-sans">Build Configuration</label>
                <select
                  value={env.buildType}
                  onChange={e => setEnv(prev => ({ ...prev, buildType: e.target.value as any }))}
                  className="w-full bg-slate-905 border border-slate-800/85 rounded-lg py-1.5 px-2 text-xs font-sans text-slate-200 focus:outline-none focus:border-teal-500"
                >
                  <option value="Release">Release (Optimized)</option>
                  <option value="Debug">Debug (Symbols)</option>
                  <option value="RelWithDebInfo">RelWithDebInfo</option>
                  <option value="MinSizeRel">MinSizeRel (Tiny)</option>
                </select>
              </div>
            </div>

            {/* Visual Studio Specific Arch Select */}
            {env.generator.startsWith("Visual Studio") && (
              <div className="mt-4 flex flex-col gap-1.5 pt-3.5 border-t border-slate-800/40 animate-fade-in">
                <label className="text-xs font-semibold text-slate-400 font-sans">VS CPU Target Architecture (-A)</label>
                <div className="flex gap-2">
                  {["Win32", "x64", "ARM", "ARM64"].map(arch => (
                    <button
                      key={arch}
                      onClick={() => setEnv(prev => ({ ...prev, architecture: arch }))}
                      className={`px-3 py-1 text-xs rounded-lg font-mono font-bold transition-all ${
                        env.architecture === arch 
                          ? "bg-teal-500/10 text-teal-400 border border-teal-500/30" 
                          : "bg-slate-900 text-slate-400 hover:text-white border border-transparent"
                      }`}
                    >
                      {arch}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Fallback Checkboxes (Attention to detail on older systems) */}
            <div className="mt-4 pt-3.5 border-t border-slate-800/40 flex flex-col gap-2">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={env.useFallback313}
                  onChange={() => setEnv(prev => ({ ...prev, useFallback313: !prev.useFallback313 }))}
                  className="rounded border-slate-800 text-teal-400 focus:ring-slate-800 bg-slate-900"
                />
                <span className="text-[11px] text-slate-400 font-sans">
                  Use legacy directory command styling (For CMake &lt; 3.13)
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={env.useFallback315}
                  onChange={() => setEnv(prev => ({ ...prev, useFallback315: !prev.useFallback315 }))}
                  className="rounded border-slate-800 text-teal-400 focus:ring-slate-800 bg-slate-900"
                />
                <span className="text-[11px] text-slate-400 font-sans">
                  Use manual makefile installation overrides (For CMake &lt; 3.15)
                </span>
              </label>
            </div>
          </div>

          {/* Interactive Monospace Terminal & Snippet Container */}
          <div className="bg-slate-950 rounded-2xl border border-slate-800 flex flex-col overflow-hidden shadow-2xl">
            
            {/* Terminal Window Topbar decoration */}
            <div className="bg-slate-905 px-4 py-3 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-teal-500/80" />
                <span className="text-[11px] font-mono font-bold text-slate-500 ml-2 select-none uppercase">
                  Compiler Terminal View
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {[
                  { id: "cli" as const, label: "CLI Setup", icon: Terminal },
                  { id: "cmake-integration" as const, label: "find_package() Check", icon: FileCode },
                  { id: "info" as const, label: "Features", icon: Info }
                ].map(tab => {
                  const isSelected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-sans font-medium transition-all cursor-pointer ${
                        isSelected 
                          ? "bg-slate-800 text-white border border-slate-700" 
                          : "text-slate-405 hover:text-slate-202"
                      }`}
                    >
                      <tab.icon className="h-3 w-3" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inner Content panels based on tabs */}
            <div className="p-4 bg-slate-950/70 font-mono text-[11.5px] leading-relaxed select-text min-h-[340px] flex flex-col justify-between">
              
              <div>
                {activeTab === "cli" && (
                  <div className="flex flex-col gap-4 text-slate-200">
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold tracking-tight uppercase mb-1.5 select-none">
                        <span># 1. Configure and generate targets</span>
                        <button
                          onClick={() => handleCopy(`${env.useFallback313 ? env.setupLines : ""}${generatedCommands.configStr}`, "config")}
                          className="flex items-center gap-1 hover:text-teal-400 p-1 rounded hover:bg-slate-900 transition-colors"
                        >
                          {copiedSection === "config" ? (
                            <>
                              <Check className="h-3 w-3 text-teal-400" />
                              <span className="text-teal-400">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-3 bg-slate-960 rounded-lg overflow-x-auto text-teal-300 font-mono border border-slate-900">
                        <code>
                          {env.useFallback313 && (
                            <span className="text-slate-505">{env.setupLines}</span>
                          )}
                          {generatedCommands.configStr}
                        </code>
                      </pre>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold tracking-tight uppercase mb-1.5 select-none">
                        <span># 2. Compile binaries</span>
                        <button
                          onClick={() => handleCopy(generatedCommands.buildStr, "build")}
                          className="flex items-center gap-1 hover:text-teal-400 p-1 rounded hover:bg-slate-900 transition-colors"
                        >
                          {copiedSection === "build" ? (
                            <>
                              <Check className="h-3 w-3 text-teal-400" />
                              <span className="text-teal-400">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-3 bg-slate-960 rounded-lg overflow-x-auto text-sky-400 font-mono border border-slate-900">
                        <code>{generatedCommands.buildStr}</code>
                      </pre>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold tracking-tight uppercase mb-1.5 select-none">
                        <span># 3. Deploy and install</span>
                        <button
                          onClick={() => handleCopy(generatedCommands.installStr, "install")}
                          className="flex items-center gap-1 hover:text-teal-400 p-1 rounded hover:bg-slate-900 transition-colors"
                        >
                          {copiedSection === "install" ? (
                            <>
                              <Check className="h-3 w-3 text-teal-400" />
                              <span className="text-teal-400">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="p-3 bg-slate-960 rounded-lg overflow-x-auto text-amber-300 font-mono border border-slate-900">
                        <code>{generatedCommands.installStr}</code>
                      </pre>
                    </div>
                  </div>
                )}

                {activeTab === "cmake-integration" && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold tracking-tight uppercase mb-1 select-none">
                      <span># Client Integration config</span>
                      <button
                        onClick={() => handleCopy(generatedIntegrationSnippets, "integration")}
                        className="flex items-center gap-1 hover:text-teal-400 p-1 rounded hover:bg-slate-900 transition-colors"
                      >
                        {copiedSection === "integration" ? (
                          <>
                            <Check className="h-3 w-3 text-teal-400" />
                            <span className="text-teal-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-3 bg-slate-960 rounded-lg overflow-x-auto text-slate-300 border border-slate-900">
                      <code>{generatedIntegrationSnippets}</code>
                    </pre>
                  </div>
                )}

                {activeTab === "info" && (
                  <div className="flex flex-col gap-4 text-slate-350">
                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/80 flex flex-col gap-3">
                      <div>
                        <p className="text-[10px] font-bold text-slate-500 tracking-wider uppercase mb-1.5 select-none">Active TLS Backend Provider</p>
                        <p className="text-xs font-semibold text-white flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 text-emerald-400" />
                          {computedStatus.activeTls}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold text-slate-500 tracking-wider uppercase mb-1.5 select-none">Supported Protocols Output</p>
                        <div className="flex flex-wrap gap-1.5">
                          {computedStatus.protocols.map(p => (
                            <span key={p} className="text-[10px] bg-slate-800 text-teal-300 px-2 py-0.5 rounded border border-teal-500/10 font-bold font-mono">
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold text-slate-500 tracking-wider uppercase mb-1.5 select-none">Content Encoding Compression Providers</p>
                        <div className="flex flex-wrap gap-1.5">
                          {computedStatus.helpers.length === 0 ? (
                            <span className="text-[10px] italic text-slate-500">None selected (Standard Plaintext Stream)</span>
                          ) : (
                            computedStatus.helpers.map(h => (
                              <span key={h} className="text-[10px] bg-slate-800 text-sky-300 px-2 py-0.5 rounded border border-sky-500/10 font-bold font-mono">
                                {h}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2 p-3 bg-teal-500/5 text-teal-400 rounded-lg border border-teal-500/10">
                      <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <p className="text-[11px] leading-relaxed font-sans">
                        These estimates automatically reflect your selections in real-time. Make sure to supply equivalent target libraries (e.g. openssl, brotli tools) on your compilation runner environment host for links to connect.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom warning label snippet inside terminal */}
              <div className="mt-4 pt-4 border-t border-slate-900 flex items-center justify-between text-[11px] text-slate-500 select-none">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
                  <span>Build script compiled in real-time</span>
                </div>
                <span>POSIX Shell / CMD compatible</span>
              </div>

            </div>
          </div>

          {/* Quick instructions cheat sheet */}
          <div className="bg-slate-950/20 rounded-2xl border border-slate-805/80 p-5 flex flex-col gap-3.5">
            <h3 className="text-xs font-bold tracking-wide uppercase text-slate-400 flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-teal-400" />
              CMake Quick Steps Reference
            </h3>
            
            <ul className="text-xs text-slate-400 space-y-2.5 leading-normal">
              <li className="flex items-start gap-2">
                <span className="text-teal-400 font-bold mt-0.5 font-mono">1.</span>
                <span>Generate option trees dynamically: Configure curl packages by running the generated configure step.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-400 font-bold mt-0.5 font-mono">2.</span>
                <span>Clean compiling sequences: Run compilation utilizing the built-in cmake multi-core commands generator.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-teal-400 font-bold mt-0.5 font-mono">3.</span>
                <span>System Install: Secure path integration checks are completed when you execute standard installers on host targets.</span>
              </li>
            </ul>
          </div>

        </div>

      </main>

      {/* Modern minimal footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/20 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© Daniel Stenberg, curl et al. Reference Builder wrapper.</p>
          <div className="flex gap-4">
            <a href="https://github.com/curl/curl" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition-colors flex items-center gap-1">
              <GitFork className="h-3 w-3" />
              GitHub Mirror Source
            </a>
            <a href="https://curl.se/ch/8.12.0.html" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition-colors">
              Changelog
            </a>
          </div>
        </div>
      </footer>

    </div>
  );
}
