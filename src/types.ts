export interface CMakeOption {
  key: string;
  type: "boolean" | "string" | "choice";
  choices?: string[];
  defaultValue: string;
  value: string; // The configured value
  category: "Build Options" | "CA Bundle" | "Enabling Features" | "Disabling Features" | "Dependencies" | "Installation / Extra";
  description: string;
  isAdvanced?: boolean;
}

export type PresetName = "Standard/Full" | "HTTP Only" | "Windows Native" | "Secure OpenSSL" | "Custom";

export interface BuildEnvironment {
  buildDir: string; // e.g. "../curl-build" or "."
  generator: string; // e.g. "Default" or "Visual Studio 12 2013"
  architecture: string; // e.g. "x64" or "" (unspecified)
  buildType: "Release" | "Debug" | "RelWithDebInfo" | "MinSizeRel";
  installPrefix: string; // e.g., "/usr/local"
  useFallback313: boolean; // Pre 3.13 CMake support
  useFallback315: boolean; // Pre 3.15 CMake install support (make install)
}
