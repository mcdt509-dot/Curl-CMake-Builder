import { CMakeOption } from "./types";

export const initialOptions: CMakeOption[] = [
  // --- Build Options ---
  {
    key: "BUILD_CURL_EXE",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Build Options",
    description: "Build the curl command-line executable alongside the libcurl library."
  },
  {
    key: "BUILD_SHARED_LIBS",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Build Options",
    description: "Build shared/dynamic libraries (.so, .dll, .dylib) instead of static libraries."
  },
  {
    key: "BUILD_STATIC_LIBS",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Build Options",
    description: "Build static libraries (.a, .lib). Turned to ON automatically if BUILD_SHARED_LIBS is OFF."
  },
  {
    key: "BUILD_STATIC_CURL",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Build Options",
    description: "Build the curl executable statically-linked with libcurl. Useful for portable binary builds."
  },
  {
    key: "BUILD_EXAMPLES",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Build Options",
    description: "Build libcurl examples programs to demonstrate proper APIusage.",
    isAdvanced: true
  },
  {
    key: "BUILD_LIBCURL_DOCS",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Build Options",
    description: "Build and install the libcurl manual/man-pages.",
    isAdvanced: true
  },
  {
    key: "BUILD_MISC_DOCS",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Build Options",
    description: "Build miscellaneous documentation such as curl-config and mk-ca-bundle.",
    isAdvanced: true
  },
  {
    key: "BUILD_TESTING",
    type: "boolean",
    defaultValue: "ON",
    value: "OFF", // Defaulting to OFF for clean custom builds by default, but customizable
    category: "Build Options",
    description: "Build tests. Standard tests require a perl interpreter."
  },
  {
    key: "CURL_BUILD_EVERYTHING",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Build Options",
    description: "Build all optional build targets, examples, and tests by default.",
    isAdvanced: true
  },
  {
    key: "CURL_HIDDEN_SYMBOLS",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Build Options",
    description: "Hide libcurl's internal symbols. Restricts visibility strictly to officially exported APIs."
  },
  {
    key: "CURL_LTO",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Build Options",
    description: "Enable Link Time Optimization (LTO) for optimized compiler bundle sizes."
  },
  {
    key: "CURL_WERROR",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Build Options",
    description: "Turn compiler warnings into failures (warnings as errors)."
  },
  {
    key: "ENABLE_CURL_MANUAL",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Build Options",
    description: "Build the local command-line documentation manual for curl and enable the --manual option."
  },

  // --- CA Bundle Options ---
  {
    key: "CURL_CA_BUNDLE",
    type: "string",
    defaultValue: "auto",
    value: "auto",
    category: "CA Bundle",
    description: "Absolute filepath to the CA certificate bundle, 'auto' for auto-detection, or 'none' to disable."
  },
  {
    key: "CURL_CA_PATH",
    type: "string",
    defaultValue: "auto",
    value: "auto",
    category: "CA Bundle",
    description: "Absolute path to a directory containing CA certificates stored individually, or 'none'."
  },
  {
    key: "CURL_CA_NATIVE",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "CA Bundle",
    description: "Use the system's native CA certificate store. Supported on Windows (Schannel), macOS secure trust, and GnuTLS."
  },
  {
    key: "CURL_CA_FALLBACK",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "CA Bundle",
    description: "Fallback to the built-in default root certificate CA store of OpenSSL."
  },
  {
    key: "CURL_CA_SEARCH_SAFE",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "CA Bundle",
    description: "On Windows, restricts search for CA bundles strictly within the curl application directory."
  },

  // --- Enabling Features ---
  {
    key: "CURL_ENABLE_SSL",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Enabling Features",
    description: "Enable SSL/TLS security protocols. Crucial for transferring data secured with HTTPS, FTPS, or SMTPS."
  },
  {
    key: "CURL_WINDOWS_SSPI",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Enabling Features",
    description: "Enable security support provider interface (SSPI) on Windows. Integrates deep system authentication mechanisms."
  },
  {
    key: "ENABLE_IPV6",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Enabling Features",
    description: "Enable support for IPv6 networking protocols."
  },
  {
    key: "ENABLE_THREADED_RESOLVER",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Enabling Features",
    description: "Enable modern threaded asynchronous DNS name resolution. Recommended over blocking synchronous lookups."
  },
  {
    key: "ENABLE_UNICODE",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Enabling Features",
    description: "On Windows, enforces compilation using native Wide Unicode Windows APIs instead of ANSI (A) routines."
  },
  {
    key: "ENABLE_UNIX_SOCKETS",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Enabling Features",
    description: "Enable communications via Unix-domain streaming sockets."
  },
  {
    key: "USE_ECH",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Enabling Features",
    description: "Enable experimental Encrypted Client Hello (ECH) support for secure TLS handshakes.",
    isAdvanced: true
  },

  // --- Disabling Features ---
  {
    key: "CURL_DISABLE_ALTSVC",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Disabling Features",
    description: "Disable Alternative Services (Alt-Svc) support. Used to route browsers to different transport layers."
  },
  {
    key: "CURL_DISABLE_COOKIES",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Disabling Features",
    description: "Disable Cookie Engines. Handy for stripping state and reducing embedded binaries space."
  },
  {
    key: "CURL_DISABLE_FTP",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Disabling Features",
    description: "Disable the File Transfer Protocol (FTP) protocol engine."
  },
  {
    key: "CURL_DISABLE_HTTP",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Disabling Features",
    description: "Disable the Hypertext Transfer Protocol (HTTP) engine."
  },
  {
    key: "CURL_DISABLE_PROXY",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Disabling Features",
    description: "Disable proxy support altogether."
  },
  {
    key: "CURL_DISABLE_WEBSOCKETS",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Disabling Features",
    description: "Disable HTML5 WebSockets communication protocol engine."
  },
  {
    key: "HTTP_ONLY",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Disabling Features",
    description: "Force HTTPS/HTTP Only construction patterns. Disables all other protocols (FTP, SMTP, LDAP, IMAP, GOPHER, RTSP, SMB, SFTP)."
  },

  // --- Dependencies ---
  {
    key: "CURL_BROTLI",
    type: "choice",
    choices: ["AUTO", "ON", "OFF"],
    defaultValue: "AUTO",
    value: "AUTO",
    category: "Dependencies",
    description: "Configure how Curl links with Google Brotli data decompression libraries."
  },
  {
    key: "CURL_ZLIB",
    type: "choice",
    choices: ["AUTO", "ON", "OFF"],
    defaultValue: "AUTO",
    value: "AUTO",
    category: "Dependencies",
    description: "Configure linkage with standard Zlib package for traditional HTTP Gzip/deflate decoding."
  },
  {
    key: "CURL_ZSTD",
    type: "choice",
    choices: ["AUTO", "ON", "OFF"],
    defaultValue: "AUTO",
    value: "AUTO",
    category: "Dependencies",
    description: "Enable linking against Zstandard (Zstd) compression decompression algorithms."
  },
  {
    key: "CURL_USE_OPENSSL",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Dependencies",
    description: "Enable utilizing standard OpenSSL (or compatible forks) library for full-spectrum Cryptographic handles."
  },
  {
    key: "CURL_USE_SCHANNEL",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Dependencies",
    description: "Use Windows native Secure Channel (Schannel) security suite instead of independent OpenSSL."
  },
  {
    key: "CURL_USE_MBEDTLS",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Dependencies",
    description: "Enable linking against Arm MbedTLS cryptosystem for restricted, small microcontrollers."
  },
  {
    key: "CURL_USE_WOLFSSL",
    type: "boolean",
    defaultValue: "OFF",
    value: "OFF",
    category: "Dependencies",
    description: "Link against WolfSSL optimized cryptography systems for speed or portable architectures."
  },
  {
    key: "USE_LIBIDN2",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Dependencies",
    description: "Enable parsing Internationalized Domain Names (IDN) via Libidn2 library specifications."
  },
  {
    key: "CURL_USE_LIBPSL",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Dependencies",
    description: "Use the Public Suffix List (libpsl) to protect browser/cookie domain overlaps."
  },
  {
    key: "USE_NGHTTP2",
    type: "boolean",
    defaultValue: "ON",
    value: "ON",
    category: "Dependencies",
    description: "Use the nghttp2 library to support multiplexed, high-efficiency HTTP/2 protocol streams."
  },
  {
    key: "CURL_USE_LIBSSH2",
    type: "boolean",
    defaultValue: "ON",
    value: "OFF",
    category: "Dependencies",
    description: "Link with Libssh2 library to support interactive cryptographic SFTP / SSH connections."
  }
];

export const getPresetOptions = (presetName: string, original: CMakeOption[]): CMakeOption[] => {
  const result = original.map(opt => ({ ...opt }));

  const updateOption = (key: string, value: string) => {
    const found = result.find(o => o.key === key);
    if (found) {
      found.value = value;
    }
  };

  switch (presetName) {
    case "Standard/Full":
      result.forEach(opt => {
        opt.value = opt.defaultValue;
      });
      updateOption("CURL_ENABLE_SSL", "ON");
      updateOption("CURL_USE_OPENSSL", "ON");
      updateOption("CURL_BROTLI", "AUTO");
      updateOption("CURL_ZLIB", "AUTO");
      updateOption("CURL_ZSTD", "AUTO");
      updateOption("HTTP_ONLY", "OFF");
      updateOption("CURL_DISABLE_FTP", "OFF");
      break;

    case "HTTP Only":
      result.forEach(opt => {
        if (opt.category === "Disabling Features") {
          opt.value = "OFF"; // Keep them enabled initially
        }
      });
      updateOption("HTTP_ONLY", "ON");
      updateOption("CURL_DISABLE_FTP", "ON");
      updateOption("CURL_DISABLE_WEBSOCKETS", "OFF");
      // Turn off unneeded stuff
      updateOption("CURL_USE_LIBSSH2", "OFF");
      break;

    case "Windows Native":
      updateOption("CURL_WINDOWS_SSPI", "ON");
      updateOption("CURL_USE_SCHANNEL", "ON");
      updateOption("CURL_USE_OPENSSL", "OFF");
      updateOption("ENABLE_UNICODE", "ON");
      updateOption("CURL_CA_NATIVE", "ON");
      break;

    case "Secure OpenSSL":
      updateOption("CURL_ENABLE_SSL", "ON");
      updateOption("CURL_USE_OPENSSL", "ON");
      updateOption("CURL_USE_SCHANNEL", "OFF");
      updateOption("CURL_CA_FALLBACK", "ON");
      updateOption("CURL_CA_SEARCH_SAFE", "ON");
      updateOption("CURL_DISABLE_FTP", "ON"); // Disable older unsafe protocols
      break;

    default:
      break;
  }

  return result;
};
