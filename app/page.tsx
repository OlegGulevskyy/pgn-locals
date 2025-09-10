"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Copy, RotateCcw, Loader2, Check, X, FileText } from "lucide-react";

interface PGNData {
  english: string;
  russian: string;
  french: string;
}

interface LineNameData {
  english: string;
  russian: string;
  french: string;
}

interface LoadingState {
  english: boolean;
  russian: boolean;
  french: boolean;
  translateAll: boolean;
}

interface ToastState {
  show: boolean;
  message: string;
  type: "success" | "error";
}

export default function PGNTranslator() {
  const [openingId, setOpeningId] = useState("");
  const [lineNames, setLineNames] = useState<LineNameData>({
    english: "",
    russian: "",
    french: "",
  });
  const [pgns, setPgns] = useState<PGNData>({
    english: "",
    russian: "",
    french: "",
  });

  const [loading, setLoading] = useState<LoadingState>({
    english: false,
    russian: false,
    french: false,
    translateAll: false,
  });

  const [toast, setToast] = useState<ToastState>({
    show: false,
    message: "",
    type: "success",
  });

  const formatPGNForPreview = (pgn: string) => {
    if (!pgn.trim()) return "";

    // Split by move numbers and format nicely
    return pgn
      .split(/(\d+\.)/)
      .filter((part) => part.trim())
      .reduce((formatted, part, index) => {
        if (part.match(/^\d+\.$/)) {
          return formatted + "\n" + part + " ";
        }
        return formatted + part;
      }, "")
      .trim();
  };

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast((prev) => ({ ...prev, show: false })), 3000);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("PGN copied to clipboard!", "success");
    } catch (err) {
      console.error("Failed to copy text: ", err);
      showToast("Failed to copy text", "error");
    }
  };

  const translateLineName = async (
    sourceName: string,
    targetLanguage: string,
  ) => {
    const response = await fetch("/api/translate-line", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        lineName: sourceName,
        targetLanguage: targetLanguage,
      }),
    });

    if (!response.ok) {
      throw new Error("Translation failed");
    }

    const data = await response.json();
    return data.translatedLineName;
  };

  const translatePGN = async (sourcePgn: string, targetLanguage: string) => {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        pgn: sourcePgn,
        targetLanguage: targetLanguage,
      }),
    });

    if (!response.ok) {
      throw new Error("Translation failed");
    }

    const data = await response.json();
    return data.translatedPgn;
  };

  const handleRetranslateLineName = async (language: keyof LineNameData) => {
    // Find source line name (first non-empty one that's not the target)
    const sourceName =
      lineNames.english || lineNames.russian || lineNames.french;
    if (!sourceName) return;

    const languageMap = {
      english: "English",
      russian: "Russian",
      french: "French",
    };

    setLoading((prev) => ({ ...prev, [language]: true }));

    try {
      const translatedName = await translateLineName(
        sourceName,
        languageMap[language],
      );
      setLineNames((prev) => ({ ...prev, [language]: translatedName }));
      showToast(`${languageMap[language]} line name translated!`, "success");
    } catch (error) {
      console.error("Translation error:", error);
      showToast(
        `Failed to translate line name to ${languageMap[language]}`,
        "error",
      );
    } finally {
      setLoading((prev) => ({ ...prev, [language]: false }));
    }
  };

  const handleRetranslate = async (language: keyof PGNData) => {
    // Find source PGN (first non-empty one that's not the target)
    const sourcePgn = pgns.english || pgns.russian || pgns.french;
    if (!sourcePgn) return;

    const languageMap = {
      english: "English",
      russian: "Russian",
      french: "French",
    };

    setLoading((prev) => ({ ...prev, [language]: true }));

    try {
      const translatedPgn = await translatePGN(
        sourcePgn,
        languageMap[language],
      );
      setPgns((prev) => ({ ...prev, [language]: translatedPgn }));
      showToast(`${languageMap[language]} translation completed!`, "success");
    } catch (error) {
      console.error("Translation error:", error);
      showToast(`Failed to translate to ${languageMap[language]}`, "error");
    } finally {
      setLoading((prev) => ({ ...prev, [language]: false }));
    }
  };

  const handleTranslateAll = async () => {
    // Find which PGN and line name are filled
    const sourcePgn = pgns.english || pgns.russian || pgns.french;
    const sourceLineName =
      lineNames.english || lineNames.russian || lineNames.french;

    if (!sourcePgn && !sourceLineName) return;

    setLoading((prev) => ({ ...prev, translateAll: true }));

    try {
      const translations = [];

      // Translate PGNs
      if (sourcePgn) {
        if (!pgns.english && sourcePgn !== pgns.english) {
          translations.push(
            translatePGN(sourcePgn, "English").then((result) => ({
              type: "pgn",
              lang: "english",
              text: result,
            })),
          );
        }
        if (!pgns.russian && sourcePgn !== pgns.russian) {
          translations.push(
            translatePGN(sourcePgn, "Russian").then((result) => ({
              type: "pgn",
              lang: "russian",
              text: result,
            })),
          );
        }
        if (!pgns.french && sourcePgn !== pgns.french) {
          translations.push(
            translatePGN(sourcePgn, "French").then((result) => ({
              type: "pgn",
              lang: "french",
              text: result,
            })),
          );
        }
      }

      // Translate line names
      if (sourceLineName) {
        if (!lineNames.english && sourceLineName !== lineNames.english) {
          translations.push(
            translateLineName(sourceLineName, "English").then((result) => ({
              type: "lineName",
              lang: "english",
              text: result,
            })),
          );
        }
        if (!lineNames.russian && sourceLineName !== lineNames.russian) {
          translations.push(
            translateLineName(sourceLineName, "Russian").then((result) => ({
              type: "lineName",
              lang: "russian",
              text: result,
            })),
          );
        }
        if (!lineNames.french && sourceLineName !== lineNames.french) {
          translations.push(
            translateLineName(sourceLineName, "French").then((result) => ({
              type: "lineName",
              lang: "french",
              text: result,
            })),
          );
        }
      }

      const results = await Promise.all(translations);

      setPgns((prev) => {
        const newPgns = { ...prev };
        results.forEach((result) => {
          if (result.type === "pgn") {
            newPgns[result.lang as keyof PGNData] = result.text;
          }
        });
        return newPgns;
      });

      setLineNames((prev) => {
        const newLineNames = { ...prev };
        results.forEach((result) => {
          if (result.type === "lineName") {
            newLineNames[result.lang as keyof LineNameData] = result.text;
          }
        });
        return newLineNames;
      });

      showToast("All translations completed!", "success");
    } catch (error) {
      console.error("Translation error:", error);
      showToast("Failed to translate all content", "error");
    } finally {
      setLoading((prev) => ({ ...prev, translateAll: false }));
    }
  };

  const canTranslateAll = Boolean(
    pgns.english ||
      pgns.russian ||
      pgns.french ||
      lineNames.english ||
      lineNames.russian ||
      lineNames.french,
  );

  const copyJSON = () => {
    const jsonOutput = {
      openingId: openingId,
      name: lineNames.english,
      name_fr: lineNames.french,
      name_ru: lineNames.russian,
      pgn: pgns.english,
      pgn_ru: pgns.russian,
      pgn_fr: pgns.french,
    };

    const jsonString = JSON.stringify(jsonOutput, null, 2);
    copyToClipboard(jsonString);
    showToast("JSON copied to clipboard!", "success");
  };

  const canCopyJSON = Boolean(
    openingId &&
      (lineNames.english || lineNames.russian || lineNames.french) &&
      (pgns.english || pgns.russian || pgns.french),
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Toast Notification */}
      {toast.show && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-lg shadow-lg transition-all duration-300 ${
            toast.type === "success"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          {toast.type === "success" ? (
            <Check className="h-4 w-4" />
          ) : (
            <X className="h-4 w-4" />
          )}
          <span className="text-sm">{toast.message}</span>
        </div>
      )}

      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Chess PGN Translator</h1>
        <p className="text-gray-600 text-lg">
          Translate chess PGN commentary between English, Russian, and French
        </p>
      </div>

      {/* Input Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Opening ID</CardTitle>
          </CardHeader>
          <CardContent>
            <input
              type="text"
              placeholder="Enter opening ID..."
              value={openingId}
              onChange={(e) => setOpeningId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Line Name (English)</CardTitle>
          </CardHeader>
          <CardContent>
            <input
              type="text"
              placeholder="Enter line name in English..."
              value={lineNames.english}
              onChange={(e) =>
                setLineNames((prev) => ({ ...prev, english: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 mb-8">
        <Button
          onClick={handleTranslateAll}
          disabled={!canTranslateAll || loading.translateAll}
          size="lg"
          className="text-lg px-8 py-3"
        >
          {loading.translateAll ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Translating...
            </>
          ) : (
            "Translate All"
          )}
        </Button>

        <Button
          onClick={copyJSON}
          disabled={!canCopyJSON}
          variant="outline"
          size="lg"
          className="text-lg px-8 py-3"
        >
          <FileText className="mr-2 h-5 w-5" />
          Copy JSON
        </Button>
      </div>

      {/* Line Name Translations */}
      {(lineNames.english || lineNames.russian || lineNames.french) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-6">
          {/* English Line Name */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-600">
                🇺🇸 English Line Name
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRetranslateLineName("english")}
                disabled={loading.english}
              >
                {loading.english ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4" />
                )}
              </Button>
            </div>
            <input
              type="text"
              value={lineNames.english}
              onChange={(e) =>
                setLineNames((prev) => ({ ...prev, english: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="English line name..."
            />
          </div>

          {/* Russian Line Name */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-600">
                🇷🇺 Russian Line Name
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRetranslateLineName("russian")}
                disabled={loading.russian}
              >
                {loading.russian ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4" />
                )}
              </Button>
            </div>
            <input
              type="text"
              value={lineNames.russian}
              onChange={(e) =>
                setLineNames((prev) => ({ ...prev, russian: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="Russian line name..."
            />
          </div>

          {/* French Line Name */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-600">
                🇫🇷 French Line Name
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRetranslateLineName("french")}
                disabled={loading.french}
              >
                {loading.french ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4" />
                )}
              </Button>
            </div>
            <input
              type="text"
              value={lineNames.french}
              onChange={(e) =>
                setLineNames((prev) => ({ ...prev, french: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="French line name..."
            />
          </div>
        </div>
      )}

      {/* Translation Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* English */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-xl">
              🇺🇸 English
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRetranslate("english")}
                  disabled={loading.english}
                >
                  {loading.english ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RotateCcw className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  size="sm"
                  onClick={() => copyToClipboard(pgns.english)}
                  disabled={!pgns.english}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Enter English PGN..."
              value={pgns.english}
              onChange={(e) =>
                setPgns((prev) => ({ ...prev, english: e.target.value }))
              }
              className="min-h-[300px] font-mono text-sm resize-none"
            />
          </CardContent>
        </Card>

        {/* Russian */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-xl">
              🇷🇺 Russian
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRetranslate("russian")}
                  disabled={loading.russian}
                >
                  {loading.russian ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RotateCcw className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  size="sm"
                  onClick={() => copyToClipboard(pgns.russian)}
                  disabled={!pgns.russian}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Enter Russian PGN..."
              value={pgns.russian}
              onChange={(e) =>
                setPgns((prev) => ({ ...prev, russian: e.target.value }))
              }
              className="min-h-[300px] font-mono text-sm resize-none"
            />
          </CardContent>
        </Card>

        {/* French */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-xl">
              🇫🇷 French
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRetranslate("french")}
                  disabled={loading.french}
                >
                  {loading.french ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RotateCcw className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  size="sm"
                  onClick={() => copyToClipboard(pgns.french)}
                  disabled={!pgns.french}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              placeholder="Enter French PGN..."
              value={pgns.french}
              onChange={(e) =>
                setPgns((prev) => ({ ...prev, french: e.target.value }))
              }
              className="min-h-[300px] font-mono text-sm resize-none"
            />
          </CardContent>
        </Card>
      </div>

      {/* Preview Section */}
      {(pgns.english || pgns.russian || pgns.french) && (
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-xl">📖 Preview</CardTitle>
            <CardDescription>
              Formatted view of your PGN translations for easy comparison
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* English Column */}
              <div className="space-y-2">
                {pgns.english ? (
                  <>
                    <h4 className="font-semibold text-sm text-gray-600 uppercase tracking-wide">
                      🇺🇸 English
                    </h4>
                    <div className="bg-gray-50 border rounded-lg p-4 max-h-[400px] overflow-y-auto">
                      <pre className="text-sm whitespace-pre-wrap font-mono leading-relaxed">
                        {formatPGNForPreview(pgns.english)}
                      </pre>
                    </div>
                  </>
                ) : (
                  <div className="h-4"></div>
                )}
              </div>

              {/* Russian Column */}
              <div className="space-y-2">
                {pgns.russian ? (
                  <>
                    <h4 className="font-semibold text-sm text-gray-600 uppercase tracking-wide">
                      🇷🇺 Russian
                    </h4>
                    <div className="bg-gray-50 border rounded-lg p-4 max-h-[400px] overflow-y-auto">
                      <pre className="text-sm whitespace-pre-wrap font-mono leading-relaxed">
                        {formatPGNForPreview(pgns.russian)}
                      </pre>
                    </div>
                  </>
                ) : (
                  <div className="h-4"></div>
                )}
              </div>

              {/* French Column */}
              <div className="space-y-2">
                {pgns.french ? (
                  <>
                    <h4 className="font-semibold text-sm text-gray-600 uppercase tracking-wide">
                      🇫🇷 French
                    </h4>
                    <div className="bg-gray-50 border rounded-lg p-4 max-h-[400px] overflow-y-auto">
                      <pre className="text-sm whitespace-pre-wrap font-mono leading-relaxed">
                        {formatPGNForPreview(pgns.french)}
                      </pre>
                    </div>
                  </>
                ) : (
                  <div className="h-4"></div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
