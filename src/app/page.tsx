"use client"

import { useState, useRef } from "react"
import { Play, Pause, Download, Grid3X3, Settings, Key, Volume2, Eye, ArrowUpDown, ArrowDownUp, ArrowLeftRight, Sparkles, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { VideoGenerationService, VideoGenerationOptions } from "@/lib/video-api"

export default function Home() {
  const [prompt, setPrompt] = useState("Create a captivating video that seamlessly transitions between expressive frames, highlighting subtle movements and vibrant colors.")
  const [isPlaying, setIsPlaying] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [apiKey, setApiKey] = useState("")
  const [model, setModel] = useState("veo-3.0-generate-preview")
  const [negativePrompt, setNegativePrompt] = useState("")
  const [showMobileSettings, setShowMobileSettings] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const handleGenerate = async () => {
    if (!prompt.trim()) return
    if (!apiKey.trim()) {
      setError("Please enter your Gemini API key first")
      return
    }

    setIsGenerating(true)
    setError(null)
    setGeneratedVideoUrl(null)

    try {
      const videoService = new VideoGenerationService(apiKey)
      
      const options: VideoGenerationOptions = {
        prompt: prompt,
        model: model as any,
        negativePrompt: negativePrompt || undefined,
      }

      const result = await videoService.generateVideo(options)

      if (result.success && result.videoUrl) {
        setGeneratedVideoUrl(result.videoUrl)
        setIsPlaying(false)
      } else {
        setError(result.error || "Failed to generate video")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred")
    } finally {
      setIsGenerating(false)
    }
  }

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTAiIGN5PSIxMCIgcj0iMSIgZmlsbD0iIzg4ODg4OCIgZmlsbC1vcGFjaXR5PSIwLjA1Ii8+KPHN2Zz4K')] opacity-20"></div>
      
      {/* Top Navigation */}
      <div className="relative z-10 flex items-center justify-between p-4 md:p-6">
        <div className="flex items-center gap-4">
          {/* Mobile Settings Toggle */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="lg:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setShowMobileSettings(!showMobileSettings)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="hidden sm:flex items-center gap-3">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-4 md:px-6 py-2">
            Create
          </Button>
          <Button variant="outline" className="bg-background/50 hover:bg-background border-border text-foreground rounded-full px-4 md:px-6 py-2">
            Gallery
          </Button>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-3 md:px-4 py-2 flex items-center gap-2">
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Download</span>
          </Button>
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <div className="w-6 h-6 md:w-8 md:h-8 bg-muted rounded-full"></div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 relative z-10 flex-col lg:flex-row">
        {/* Left Side - Main Content */}
        <div className="flex-1 p-4 md:p-6">
          {/* Main Video/Character Area */}
          <div className="relative h-64 sm:h-80 lg:h-96 bg-card/50 rounded-2xl lg:rounded-3xl overflow-hidden backdrop-blur-sm border border-border mb-4 md:mb-6">
            {generatedVideoUrl ? (
              <video
                ref={videoRef}
                src={generatedVideoUrl}
                className="w-full h-full object-cover rounded-3xl"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                controls={false}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                {isGenerating ? (
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-500 border-t-transparent mb-4"></div>
                    <p className="text-foreground font-medium">Creating your video...</p>
                    <p className="text-muted-foreground text-sm mt-2">This may take 1-6 minutes</p>
                  </div>
                ) : error ? (
                  <div className="text-center text-destructive">
                    <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
                      <Sparkles className="h-8 w-8" />
                    </div>
                    <p className="mb-2 font-medium">Generation Failed</p>
                    <p className="text-sm text-destructive/80">{error}</p>
                  </div>
                ) : (
                  <div className="text-center">
                    {/* Cute Character Placeholder */}
                    <div className="relative">
                      <div className="w-32 h-32 bg-gradient-to-br from-primary/80 to-primary rounded-full flex items-center justify-center mb-4 mx-auto shadow-lg">
                        <div className="w-24 h-24 bg-background rounded-full flex items-center justify-center">
                          <Sparkles className="h-12 w-12 text-primary" />
                        </div>
                      </div>
                    </div>
                    <p className="text-foreground font-medium mb-2">Ready to create magic!</p>
                    <p className="text-muted-foreground text-sm">Enter your prompt below to generate a video</p>
                  </div>
                )}
              </div>
            )}

            {/* Floating Play Button */}
            {generatedVideoUrl && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Button
                  onClick={handlePlayPause}
                  size="lg"
                  className="bg-background/90 hover:bg-background text-primary rounded-full w-16 h-16 shadow-lg"
                >
                  {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                </Button>
              </div>
            )}
          </div>

          {/* Bottom Prompt Area */}
          <Card className="bg-card/50 backdrop-blur-sm border-border rounded-xl lg:rounded-2xl">
            <CardContent className="p-4 md:p-6">
              <div className="mb-4">
                <label className="text-sm font-medium text-foreground mb-2 block">Prompt</label>
                <div className="relative">
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Create a captivating video that seamlessly transitions between expressive frames, highlighting subtle movements and vibrant colors..."
                    className="bg-background/70 border-border text-foreground placeholder-muted-foreground rounded-xl min-h-[80px] md:min-h-[100px] resize-none pr-12"
                    disabled={isGenerating}
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
                  >
                    <Volume2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* API Key Input - Show on mobile, hide on desktop where it's in sidebar */}
              <div className="mb-4 lg:hidden">
                <label className="text-sm font-medium text-foreground mb-2 block flex items-center gap-2">
                  <Key className="h-4 w-4" />
                  API Key
                </label>
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your Gemini API key..."
                  className="bg-background/70 border-border text-foreground placeholder-muted-foreground rounded-xl"
                  disabled={isGenerating}
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!prompt.trim() || !apiKey.trim() || isGenerating}
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-6 md:px-8 py-3 flex items-center gap-2 w-full"
              >
                <Sparkles className="h-4 w-4" />
                {isGenerating ? "Generating..." : "Generate"}
              </Button>
            </CardContent>
          </Card>

          {/* Example Videos */}
          <div className="mt-4 md:mt-6 lg:block hidden">
            <h3 className="text-foreground font-medium mb-4">Recent Creations</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
              {[
                { text: "I'm walking confidently", subtitle: "sharing off my unique..." },
                { text: "I move with purpose", subtitle: "expressing stride and..." },
                { text: "Watch me embrace", subtitle: "feeling the rhythm..." },
                { text: "Generated video", subtitle: "Your creation..." }
              ].map((item, index) => (
                <Card key={index} className="bg-card/60 border-border rounded-xl overflow-hidden hover:bg-card/80 transition-colors cursor-pointer">
                  <div className="aspect-video bg-gradient-to-br from-muted to-muted/80 relative">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-8 h-8 bg-background/80 rounded-full flex items-center justify-center">
                        <Play className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-3">
                    <p className="text-xs text-foreground font-medium truncate">{item.text}</p>
                    <p className="text-xs text-muted-foreground truncate">{item.subtitle}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Volume2 className="h-3 w-3 text-primary" />
                      <div className="flex-1 h-1 bg-muted rounded-full">
                        <div className="h-full bg-primary rounded-full" style={{ width: `${Math.random() * 100}%` }}></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Settings Overlay */}
        {showMobileSettings && (
          <div className="fixed inset-0 bg-black/50 z-50 lg:hidden" onClick={() => setShowMobileSettings(false)}>
            <div 
              className="fixed right-0 top-0 h-full w-80 max-w-[85vw] bg-background border-l border-border p-4 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-foreground">Settings</h2>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setShowMobileSettings(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              
              {/* API Key Input for Mobile */}
              <div className="mb-4">
                <label className="text-sm font-medium text-foreground mb-2 block flex items-center gap-2">
                  <Key className="h-4 w-4" />
                  API Key
                </label>
                <Input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your Gemini API key..."
                  className="bg-background/70 border-border text-foreground placeholder-muted-foreground rounded-xl"
                  disabled={isGenerating}
                />
              </div>

              {/* Mobile Settings Content */}
              <div className="space-y-4">
                {/* Camera Angle - Mobile */}
                <Card className="bg-card/60 border-border rounded-xl backdrop-blur-sm">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-foreground font-medium text-sm">Camera angle</h3>
                    </div>
                    <p className="text-muted-foreground text-xs mb-3">Bottom to top</p>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        className="h-12 bg-muted/50 border-border text-foreground rounded-lg flex flex-col items-center justify-center gap-1 hover:bg-muted text-xs"
                      >
                        <ArrowUpDown className="h-4 w-4" />
                        <span>Top to bottom</span>
                      </Button>
                      <Button
                        variant="outline"
                        className="h-12 bg-primary/20 border-primary text-primary rounded-lg flex flex-col items-center justify-center gap-1 text-xs"
                      >
                        <ArrowDownUp className="h-4 w-4" />
                        <span>Bottom to top</span>
                      </Button>
                      <Button
                        variant="outline"
                        className="h-12 bg-muted/50 border-border text-foreground rounded-lg flex flex-col items-center justify-center gap-1 hover:bg-muted text-xs"
                      >
                        <ArrowLeftRight className="h-4 w-4" />
                        <span>Left to right</span>
                      </Button>
                      <Button
                        variant="outline"
                        className="h-12 bg-muted/50 border-border text-foreground rounded-lg flex flex-col items-center justify-center gap-1 hover:bg-muted text-xs"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Eye level</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Video Quality - Mobile */}
                <Card className="bg-card/60 border-border rounded-xl backdrop-blur-sm">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-foreground font-medium text-sm">Video quality</h3>
                    </div>
                    <p className="text-muted-foreground text-xs mb-3">720p60</p>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        className="bg-muted/50 border-border text-foreground rounded-lg px-3 py-2 hover:bg-muted text-xs"
                      >
                        1080p60
                      </Button>
                      <Button
                        variant="outline"
                        className="bg-primary/20 border-primary text-primary rounded-lg px-3 py-2 text-xs"
                      >
                        720p60
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Model Selection - Mobile */}
                <Card className="bg-card/60 border-border rounded-xl backdrop-blur-sm">
                  <CardContent className="p-3">
                    <div className="mb-3">
                      <label className="text-sm font-medium text-foreground mb-2 block">AI Model</label>
                      <select 
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="w-full bg-background/70 border border-border text-foreground rounded-lg px-3 py-2 text-sm"
                        disabled={isGenerating}
                      >
                        <option value="veo-3.0-generate-preview">Veo 3 (High Quality)</option>
                        <option value="veo-3.0-fast-generate-preview">Veo 3 Fast</option>
                        <option value="veo-2.0-generate-001">Veo 2</option>
                      </select>
                    </div>
                    
                    <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg">
                      <p className="font-medium text-foreground mb-1">Veo 3 Features:</p>
                      <ul className="space-y-1">
                        <li>• 8-second videos</li>
                        <li>• Native audio</li>
                        <li>• 720p quality</li>
                        <li>• Cinematic realism</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                {/* Negative Prompt - Mobile */}
                <Card className="bg-card/60 border-border rounded-xl backdrop-blur-sm">
                  <CardContent className="p-3">
                    <div className="mb-3">
                      <label className="text-sm font-medium text-foreground mb-2 block">Negative Prompt</label>
                      <Textarea
                        value={negativePrompt}
                        onChange={(e) => setNegativePrompt(e.target.value)}
                        placeholder="What to avoid..."
                        className="bg-background/70 border-border text-foreground placeholder-muted-foreground rounded-lg min-h-[60px] resize-none text-sm"
                        disabled={isGenerating}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* Right Sidebar - Settings (Desktop) */}
        <div className="hidden lg:block w-80 p-6 space-y-4">
          {/* General Settings */}
          <Card className="bg-card/60 border-border rounded-2xl backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-foreground font-medium flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  General settings
                </h3>
                <Button size="sm" variant="ghost" className="w-6 h-6 rounded-full bg-muted text-primary">
                  •
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Camera Angle */}
          <Card className="bg-card/60 border-border rounded-2xl backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-foreground font-medium">Camera angle</h3>
                <Button size="sm" variant="ghost" className="w-6 h-6 rounded-full bg-muted text-primary">
                  •
                </Button>
              </div>
              <p className="text-muted-foreground text-sm mb-4">Bottom to top</p>
              
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="h-16 bg-muted/50 border-border text-foreground rounded-xl flex flex-col items-center justify-center gap-1 hover:bg-muted"
                >
                  <ArrowUpDown className="h-5 w-5" />
                  <span className="text-xs">Top to bottom</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-16 bg-primary/20 border-primary text-primary rounded-xl flex flex-col items-center justify-center gap-1"
                >
                  <ArrowDownUp className="h-5 w-5" />
                  <span className="text-xs">Bottom to top</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-16 bg-muted/50 border-border text-foreground rounded-xl flex flex-col items-center justify-center gap-1 hover:bg-muted"
                >
                  <ArrowLeftRight className="h-5 w-5" />
                  <span className="text-xs">From left to right</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-16 bg-muted/50 border-border text-foreground rounded-xl flex flex-col items-center justify-center gap-1 hover:bg-muted"
                >
                  <Eye className="h-5 w-5" />
                  <span className="text-xs">At eye level</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Video Quality */}
          <Card className="bg-card/60 border-border rounded-2xl backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-foreground font-medium">Video quality</h3>
                <Button size="sm" variant="ghost" className="w-6 h-6 rounded-full bg-muted text-primary">
                  •
                </Button>
              </div>
              <p className="text-muted-foreground text-sm mb-4">720p60</p>
              
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="bg-muted/50 border-border text-foreground rounded-xl px-4 py-2 hover:bg-muted"
                >
                  1080p60
                </Button>
                <Button
                  variant="outline"
                  className="bg-primary/20 border-primary text-primary rounded-xl px-4 py-2"
                >
                  720p60
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Model Selection */}
          <Card className="bg-card/60 border-border rounded-2xl backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="mb-3">
                <label className="text-sm font-medium text-foreground mb-2 block">AI Model</label>
                <select 
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-background/70 border border-border text-foreground rounded-xl px-3 py-2 text-sm"
                  disabled={isGenerating}
                >
                  <option value="veo-3.0-generate-preview">Veo 3 (High Quality)</option>
                  <option value="veo-3.0-fast-generate-preview">Veo 3 Fast</option>
                  <option value="veo-2.0-generate-001">Veo 2</option>
                </select>
              </div>
              
              <div className="text-xs text-muted-foreground bg-muted/50 p-3 rounded-xl">
                <p className="font-medium text-foreground mb-1">Veo 3 Features:</p>
                <ul className="space-y-1">
                  <li>• 8-second videos</li>
                  <li>• Native audio</li>
                  <li>• 720p quality</li>
                  <li>• Cinematic realism</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Negative Prompt */}
          <Card className="bg-card/60 border-border rounded-2xl backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="mb-3">
                <label className="text-sm font-medium text-foreground mb-2 block">Negative Prompt</label>
                <Textarea
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  placeholder="What to avoid..."
                  className="bg-background/70 border-border text-foreground placeholder-muted-foreground rounded-xl min-h-[80px] resize-none text-sm"
                  disabled={isGenerating}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
