"use client";

import { useState, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowRight,
  Copy,
  Check,
  Download,
  Upload,
  Trash2,
  Sparkles,
  FileText,
  Code2,
  Layers,
  Zap,
} from "lucide-react";
import { convertYamlToTxt, exampleYaml, OutputFormat } from "@/lib/yaml-utils";

const formatOptions: { value: OutputFormat; label: string; icon: React.ReactNode; description: string }[] = [
  { value: "flat", label: "Flat", icon: <Layers className="w-4 h-4" />, description: "Dot notation" },
  { value: "indented", label: "Indented", icon: <Code2 className="w-4 h-4" />, description: "Tree structure" },
  { value: "raw", label: "JSON", icon: <FileText className="w-4 h-4" />, description: "JSON format" },
];

export default function Home() {
  const [yamlInput, setYamlInput] = useState("");
  const [txtOutput, setTxtOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [format, setFormat] = useState<OutputFormat>("flat");
  const [isConverting, setIsConverting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleConvert = useCallback(() => {
    setIsConverting(true);
    setError("");
    
    // Small delay for visual feedback
    setTimeout(() => {
      const result = convertYamlToTxt(yamlInput, format);
      if (result.success) {
        setTxtOutput(result.output);
        setError("");
      } else {
        setError(result.error);
        setTxtOutput("");
      }
      setIsConverting(false);
    }, 150);
  }, [yamlInput, format]);

  const handleCopy = useCallback(async () => {
    if (!txtOutput) return;
    await navigator.clipboard.writeText(txtOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [txtOutput]);

  const handleDownload = useCallback(() => {
    if (!txtOutput) return;
    const blob = new Blob([txtOutput], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted.txt";
    a.click();
    URL.revokeObjectURL(url);
  }, [txtOutput]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setYamlInput(content);
      setError("");
    };
    reader.readAsText(file);
  }, []);

  const handleClear = useCallback(() => {
    setYamlInput("");
    setTxtOutput("");
    setError("");
  }, []);

  const loadExample = useCallback(() => {
    setYamlInput(exampleYaml);
    setError("");
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.13_0.03_280)] via-[oklch(0.11_0.02_260)] to-[oklch(0.14_0.03_200)]" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "-1.5s" }} />
        <div className="absolute top-1/3 right-1/3 w-64 h-64 bg-chart-3/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "-3s" }} />
        
        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 pt-12 pb-8 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
            <Zap className="w-4 h-4" />
            Instant Conversion
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-4 tracking-tight">
            <span className="bg-gradient-to-r from-primary via-emerald-400 to-primary bg-clip-text text-transparent animate-gradient">
              YAML
            </span>
            <span className="text-muted-foreground mx-4">→</span>
            <span className="bg-gradient-to-r from-accent via-pink-400 to-accent bg-clip-text text-transparent animate-gradient">
              TXT
            </span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Transform your YAML configurations into clean, readable plain text. 
            Fast, beautiful, and completely client-side.
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 px-6 pb-16">
        <div className="max-w-6xl mx-auto">
          {/* Format selector */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex bg-card/50 backdrop-blur-sm border border-border rounded-xl p-1.5 gap-1">
              {formatOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFormat(option.value)}
                  className={`
                    flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                    ${format === option.value 
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" 
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                    }
                  `}
                >
                  {option.icon}
                  <span>{option.label}</span>
                  <span className="hidden sm:inline text-xs opacity-70">({option.description})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Editor panels */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* YAML Input */}
            <Card className="bg-card/40 backdrop-blur-sm border-border/50 overflow-hidden group hover:border-primary/30 transition-colors duration-300">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border/50 bg-card/50">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-destructive/80" />
                    <div className="w-3 h-3 rounded-full bg-chart-3/80" />
                    <div className="w-3 h-3 rounded-full bg-primary/80" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">input.yaml</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".yaml,.yml"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={loadExample}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Example
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClear}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <Textarea
                value={yamlInput}
                onChange={(e) => {
                  setYamlInput(e.target.value);
                  setError("");
                }}
                placeholder="Paste your YAML here..."
                className="min-h-[400px] border-0 rounded-none bg-transparent resize-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm leading-relaxed p-5 font-mono placeholder:text-muted-foreground/50"
              />
              {error && (
                <div className="px-5 py-3 bg-destructive/10 border-t border-destructive/20 text-destructive text-sm flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                  {error}
                </div>
              )}
            </Card>

            {/* Convert button (mobile) */}
            <div className="lg:hidden flex justify-center">
              <Button
                onClick={handleConvert}
                disabled={!yamlInput.trim() || isConverting}
                size="lg"
                className="bg-gradient-to-r from-primary to-emerald-500 hover:from-primary/90 hover:to-emerald-500/90 text-primary-foreground font-semibold px-8 shadow-lg shadow-primary/25 disabled:opacity-50"
              >
                {isConverting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-2" />
                    Converting...
                  </>
                ) : (
                  <>
                    Convert
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>

            {/* TXT Output */}
            <Card className="bg-card/40 backdrop-blur-sm border-border/50 overflow-hidden group hover:border-accent/30 transition-colors duration-300">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border/50 bg-card/50">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-destructive/80" />
                    <div className="w-3 h-3 rounded-full bg-chart-3/80" />
                    <div className="w-3 h-3 rounded-full bg-primary/80" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">output.txt</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    disabled={!txtOutput}
                    className="text-muted-foreground hover:text-foreground disabled:opacity-50"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 mr-2 text-primary" />
                        <span className="text-primary">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDownload}
                    disabled={!txtOutput}
                    className="text-muted-foreground hover:text-foreground disabled:opacity-50"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
              <Textarea
                value={txtOutput}
                readOnly
                placeholder="Converted text will appear here..."
                className="min-h-[400px] border-0 rounded-none bg-transparent resize-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm leading-relaxed p-5 font-mono placeholder:text-muted-foreground/50"
              />
            </Card>
          </div>

          {/* Convert button (desktop) */}
          <div className="hidden lg:flex justify-center mt-8">
            <Button
              onClick={handleConvert}
              disabled={!yamlInput.trim() || isConverting}
              size="lg"
              className="bg-gradient-to-r from-primary to-emerald-500 hover:from-primary/90 hover:to-emerald-500/90 text-primary-foreground font-semibold px-12 py-6 text-lg shadow-xl shadow-primary/25 disabled:opacity-50 transition-all duration-300 hover:scale-105"
            >
              {isConverting ? (
                <>
                  <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-3" />
                  Converting...
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5 mr-3" />
                  Convert to Text
                  <ArrowRight className="w-5 h-5 ml-3" />
                </>
              )}
            </Button>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            {[
              {
                icon: <Zap className="w-6 h-6" />,
                title: "Lightning Fast",
                description: "Instant conversion powered by client-side processing. No server uploads needed.",
              },
              {
                icon: <Layers className="w-6 h-6" />,
                title: "Multiple Formats",
                description: "Choose from flat dot notation, indented tree structure, or JSON output.",
              },
              {
                icon: <FileText className="w-6 h-6" />,
                title: "File Support",
                description: "Upload .yaml or .yml files directly, or paste content from clipboard.",
              },
            ].map((feature, i) => (
              <div
                key={feature.title}
                className="group p-6 rounded-2xl bg-card/30 backdrop-blur-sm border border-border/30 hover:border-primary/30 transition-all duration-300"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-8 text-center text-sm text-muted-foreground border-t border-border/30">
        <p>Built with Next.js & Tailwind CSS • All processing happens in your browser</p>
      </footer>
    </div>
  );
}
