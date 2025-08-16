import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Download,
  Sparkles,
  Target,
} from "lucide-react";
import { Progress } from "./ui/progress";
import { ScrollArea } from "./ui/scroll-area";
import { analyzeResumeWithGemini, GeminiAPIError } from "../lib/geminiATS";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.js?url";
import mammoth from "mammoth";

GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface ATSAnalyzerProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysisComplete?: (result: any) => void;
}

export default function ATSAnalyzer({ isOpen, onClose, onAnalysisComplete }: ATSAnalyzerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [jobDesc, setJobDesc] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extractTextFromFile = async (file: File): Promise<string> => {
    if (file.type === "application/pdf") {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await getDocument({ data: arrayBuffer }).promise;
      let text = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map((item: any) => item.str);
        text += strings.join(" ") + "\n";
      }
      return text;
    } else if (file.name.endsWith(".docx")) {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      return result.value;
    }
    throw new Error("Unsupported file type");
  };

  const analyzeResume = async () => {
    if (!file) return setError("Upload a file");
    setIsAnalyzing(true);
    setError(null);
    try {
      const text = await extractTextFromFile(file);
      setResumeText(text);
      const title = jobDesc.split("\n")[0] || "Software Engineer";
      const result = await analyzeResumeWithGemini(text, title, jobDesc);
      setAnalysisResult(result);
      if (onAnalysisComplete) onAnalysisComplete(result);
    } catch (err: any) {
      if (err instanceof GeminiAPIError) {
        setError(err.message || "Gemini error");
      } else {
        setError(err.message || "Something went wrong");
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return { variant: "default" as const, text: "Excellent" };
    if (score >= 60) return { variant: "secondary" as const, text: "Good" };
    return { variant: "destructive" as const, text: "Needs Work" };
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            ATS Resume Analyzer
          </DialogTitle>
          <DialogDescription>
            Get an AI-powered analysis of your resume's ATS compatibility and suggestions
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[70vh] pr-2">
          {!analysisResult ? (
            <div className="space-y-4">
              <div>
                <Label>Upload Resume</Label>
                <Input type="file" accept=".pdf,.docx" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                {file && <p className="text-green-600 text-sm mt-1">{file.name}</p>}
              </div>
              <div>
                <Label>Job Description (Optional)</Label>
                <textarea
                  className="w-full border p-2 rounded"
                  rows={4}
                  placeholder="Paste job description for better results..."
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                />
              </div>
              {error && (
                <div className="text-red-600 text-sm flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}
              <Button onClick={analyzeResume} disabled={!file || isAnalyzing}>
                {isAnalyzing ? "Analyzing..." : <><Sparkles className="h-4 w-4 mr-1" /> Analyze Resume</>}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    ATS Compatibility Score
                    <Badge {...getScoreBadge(analysisResult.overallScore)}>
                      {getScoreBadge(analysisResult.overallScore).text}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <div className={`text-5xl font-bold ${getScoreColor(analysisResult.overallScore)} mb-2`}>
                    {analysisResult.overallScore}
                  </div>
                  <Progress value={analysisResult.overallScore} className="h-2 mb-2" />
                  <p className="text-gray-600">Out of 100</p>
                </CardContent>
              </Card>

              {/* Breakdown Scores */}
              <Card>
                <CardHeader>
                  <CardTitle>Detailed Analysis</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { label: "Keyword Match", value: analysisResult.keywordScore },
                    { label: "Content Quality", value: analysisResult.contentScore },
                    { label: "Format Score", value: analysisResult.formatScore }
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center">
                      <span>{label}</span>
                      <div className="flex items-center gap-2 w-40">
                        <Progress value={value} className="flex-1 h-2" />
                        <span className={`text-sm font-medium ${getScoreColor(value)}`}>{value}%</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Missing Keywords */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-600">
                    <AlertCircle className="h-5 w-5" /> Missing Keywords
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.missingKeywords.map((kw: string, i: number) => (
                      <Badge key={i} variant="outline" className="text-orange-600 border-orange-200">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Suggestions */}
              <Card>
                <CardHeader>
                  <CardTitle>Suggestions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {analysisResult.suggestions.map((s: string, i: number) => (
                    <div key={i} className="text-sm text-gray-700 flex gap-2">
                      <span className="font-bold text-blue-600">{i + 1}.</span> {s}
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setAnalysisResult(null)}>
                  Analyze Another Resume
                </Button>
                <Button
                  onClick={() => {
                    const data = `ATS Resume Report\n\nScore: ${analysisResult.overallScore}/100\n\nMissing Keywords:\n${analysisResult.missingKeywords.join("\n")}\n\nSuggestions:\n${analysisResult.suggestions.join("\n")}`;
                    const blob = new Blob([data], { type: "text/plain" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "ats_report.txt";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  <Download className="h-4 w-4 mr-2" /> Download Report
                </Button>
                <Button onClick={onClose}>Done</Button>
              </div>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
