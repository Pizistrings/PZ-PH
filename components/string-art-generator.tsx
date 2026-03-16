"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import * as d3 from "d3"

interface StringArtConfig {
  numPoints: number
  numLines: number
  radiusScale: number
  theta: number
  lineWidth: number
  lineOpacity: number
  colorScheme: string
}

const colorSchemes: Record<string, string[]> = {
  rainbow: ["#FF0000", "#FF7F00", "#FFFF00", "#00FF00", "#0000FF", "#4B0082", "#8B00FF"],
  blues: ["#03045e", "#023e8a", "#0077b6", "#0096c7", "#00b4d8", "#48cae4", "#90e0ef"],
  sunset: ["#ff7b00", "#ff8800", "#ff9500", "#ffa200", "#ffaa00", "#ffb700", "#ffc300"],
  forest: ["#004b23", "#006400", "#007200", "#008000", "#38b000", "#70e000", "#9ef01a"],
  ocean: ["#0d3b66", "#1d4e89", "#3a7ca5", "#81b4cc", "#d5e5eb", "#bcd4e6", "#99c1de"],
  fire: ["#370617", "#6a040f", "#9d0208", "#d00000", "#dc2f02", "#e85d04", "#f48c06"],
  monochrome: ["#000000", "#333333", "#666666", "#999999", "#cccccc", "#e6e6e6", "#ffffff"],
  neon: ["#ff00ff", "#00ffff", "#ff0080", "#80ff00", "#0080ff", "#ff8000", "#00ff80"],
}

export default function StringArtGenerator() {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [dimensions, setDimensions] = useState({ width: 600, height: 600 })
  const [isAnimating, setIsAnimating] = useState(false)
  const animationRef = useRef<number | null>(null)

  const [config, setConfig] = useState<StringArtConfig>({
    numPoints: 100,
    numLines: 200,
    radiusScale: 0.45,
    theta: 2,
    lineWidth: 0.5,
    lineOpacity: 0.6,
    colorScheme: "rainbow",
  })

  const generateStringArt = useCallback(() => {
    if (!svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const { width, height } = dimensions
    const centerX = width / 2
    const centerY = height / 2
    const radius = Math.min(width, height) * config.radiusScale

    // Generate points on the circle
    const points: [number, number][] = []
    for (let i = 0; i < config.numPoints; i++) {
      const angle = (2 * Math.PI * i) / config.numPoints
      const x = centerX + radius * Math.cos(angle)
      const y = centerY + radius * Math.sin(angle)
      points.push([x, y])
    }

    // Draw the circle outline
    svg
      .append("circle")
      .attr("cx", centerX)
      .attr("cy", centerY)
      .attr("r", radius)
      .attr("fill", "none")
      .attr("stroke", "rgba(255,255,255,0.1)")
      .attr("stroke-width", 1)

    // Generate and draw lines
    const colors = colorSchemes[config.colorScheme]
    const lines: { x1: number; y1: number; x2: number; y2: number; color: string }[] = []

    for (let i = 0; i < config.numLines; i++) {
      const startIndex = i % config.numPoints
      const endIndex = Math.floor(startIndex * config.theta) % config.numPoints
      const colorIndex = Math.floor((i / config.numLines) * colors.length)

      lines.push({
        x1: points[startIndex][0],
        y1: points[startIndex][1],
        x2: points[endIndex][0],
        y2: points[endIndex][1],
        color: colors[colorIndex],
      })
    }

    svg
      .selectAll("line")
      .data(lines)
      .enter()
      .append("line")
      .attr("x1", (d) => d.x1)
      .attr("y1", (d) => d.y1)
      .attr("x2", (d) => d.x2)
      .attr("y2", (d) => d.y2)
      .attr("stroke", (d) => d.color)
      .attr("stroke-width", config.lineWidth)
      .attr("stroke-opacity", config.lineOpacity)
  }, [config, dimensions])

  const animate = useCallback(() => {
    if (!isAnimating) return

    setConfig((prev) => ({
      ...prev,
      theta: prev.theta + 0.01,
    }))

    animationRef.current = requestAnimationFrame(animate)
  }, [isAnimating])

  useEffect(() => {
    if (isAnimating) {
      animationRef.current = requestAnimationFrame(animate)
    } else if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isAnimating, animate])

  useEffect(() => {
    generateStringArt()
  }, [generateStringArt])

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const size = Math.min(containerRef.current.clientWidth - 32, 600)
        setDimensions({ width: size, height: size })
      }
    }

    updateDimensions()
    window.addEventListener("resize", updateDimensions)
    return () => window.removeEventListener("resize", updateDimensions)
  }, [])

  const handleDownload = () => {
    if (!svgRef.current) return

    const svgData = new XMLSerializer().serializeToString(svgRef.current)
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    const img = new Image()
    img.crossOrigin = "anonymous"

    canvas.width = dimensions.width * 2
    canvas.height = dimensions.height * 2

    img.onload = () => {
      if (ctx) {
        ctx.fillStyle = "#0a0a0a"
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

        const link = document.createElement("a")
        link.download = "string-art.png"
        link.href = canvas.toDataURL("image/png")
        link.click()
      }
    }

    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)))
  }

  const randomize = () => {
    const schemes = Object.keys(colorSchemes)
    setConfig({
      numPoints: Math.floor(Math.random() * 150) + 50,
      numLines: Math.floor(Math.random() * 400) + 100,
      radiusScale: Math.random() * 0.2 + 0.35,
      theta: Math.random() * 5 + 1,
      lineWidth: Math.random() * 1.5 + 0.2,
      lineOpacity: Math.random() * 0.5 + 0.3,
      colorScheme: schemes[Math.floor(Math.random() * schemes.length)],
    })
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 text-balance">String Art Generator</h1>
          <p className="text-muted-foreground">Create beautiful mathematical string art patterns</p>
        </header>

        <div className="flex flex-col lg:flex-row gap-8 items-start justify-center">
          {/* Canvas */}
          <div
            ref={containerRef}
            className="flex-1 flex items-center justify-center bg-card rounded-xl p-4 border border-border"
          >
            <svg
              ref={svgRef}
              width={dimensions.width}
              height={dimensions.height}
              className="bg-[#0a0a0a] rounded-lg"
            />
          </div>

          {/* Controls */}
          <div className="w-full lg:w-80 bg-card rounded-xl p-6 border border-border space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Points: {config.numPoints}
              </label>
              <input
                type="range"
                min="10"
                max="200"
                value={config.numPoints}
                onChange={(e) => setConfig({ ...config, numPoints: parseInt(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Lines: {config.numLines}
              </label>
              <input
                type="range"
                min="10"
                max="500"
                value={config.numLines}
                onChange={(e) => setConfig({ ...config, numLines: parseInt(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Theta: {config.theta.toFixed(2)}
              </label>
              <input
                type="range"
                min="1"
                max="10"
                step="0.1"
                value={config.theta}
                onChange={(e) => setConfig({ ...config, theta: parseFloat(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Line Width: {config.lineWidth.toFixed(1)}
              </label>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={config.lineWidth}
                onChange={(e) => setConfig({ ...config, lineWidth: parseFloat(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Opacity: {config.lineOpacity.toFixed(2)}
              </label>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={config.lineOpacity}
                onChange={(e) => setConfig({ ...config, lineOpacity: parseFloat(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Color Scheme</label>
              <select
                value={config.colorScheme}
                onChange={(e) => setConfig({ ...config, colorScheme: e.target.value })}
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-foreground"
              >
                {Object.keys(colorSchemes).map((scheme) => (
                  <option key={scheme} value={scheme}>
                    {scheme.charAt(0).toUpperCase() + scheme.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-3 pt-4">
              <button
                onClick={() => setIsAnimating(!isAnimating)}
                className="w-full py-2 px-4 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
              >
                {isAnimating ? "Stop Animation" : "Animate"}
              </button>

              <button
                onClick={randomize}
                className="w-full py-2 px-4 rounded-lg bg-secondary text-secondary-foreground font-medium hover:bg-secondary/80 transition-colors"
              >
                Randomize
              </button>

              <button
                onClick={handleDownload}
                className="w-full py-2 px-4 rounded-lg border border-border text-foreground font-medium hover:bg-accent transition-colors"
              >
                Download PNG
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
